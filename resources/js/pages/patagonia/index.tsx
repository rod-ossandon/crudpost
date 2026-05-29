import AppLayout from '@/layouts/app-layout';
import { Head, useForm, router } from '@inertiajs/react';
import {
    Popsicle,
    Box,
    DollarSign,
    Plus,
    Archive,
    History,
    TrendingUp
} from 'lucide-react';


import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface Sale {
    id: number;
    type: 'helado' | 'cassata';
    quantity: number;
    total_price: number;
    created_at: string;
}

interface Withdrawal {
    id: number;
    total_amount: number;
    total_items: number;
    created_at: string;
}

interface Props {
    stats: {
        helados: { count: number; revenue: number };
        cassatas: { count: number; revenue: number };
        total_revenue: number;
    };
    recentSales: Sale[];
    withdrawals: Withdrawal[];
    prices: { helado: number; cassata: number };
}

export default function PatagoniaIndex({ stats, recentSales, withdrawals, prices }: Props) {

    const { data, setData, post, processing, reset, errors } = useForm({
        type: 'helado',
        quantity: 1,
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('es-CL', {
            style: 'currency',
            currency: 'CLP'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('es-CL', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/patagonia', {
            onSuccess: () => reset('quantity'),
            preserveScroll: true,
        });
    };


    const handleWithdraw = () => {
        if (confirm(`¿Estás seguro de hacer un corte de caja por ${formatCurrency(stats.total_revenue)}? Esto reiniciará los contadores actuales a 0.`)) {
            router.post('/patagonia/withdraw', {}, {
                preserveScroll: true,
            });
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Patagonia', href: '/patagonia' }]}>
            <Head title="Ventas Patagonia" />

            <div className="flex flex-1 flex-col gap-6 p-4 pt-0">

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight">Control de Caja</h2>
                        <p className="text-sm text-muted-foreground">Gestiona las ventas activas y retiros de dinero.</p>
                    </div>
                    {stats.total_revenue > 0 && (
                        <Button
                            variant="destructive"
                            onClick={handleWithdraw}
                            className="shadow-sm"
                        >
                            <Archive className="mr-2 h-4 w-4" />
                            Cerrar Caja y Retirar {formatCurrency(stats.total_revenue)}
                        </Button>
                    )}
                </div>

                <div className="grid gap-4 md:grid-cols-3">

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Helados (En Caja)</CardTitle>
                            <Popsicle className="h-4 w-4 text-orange-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.helados.count}</div>
                            <p className="text-xs text-muted-foreground">
                                Recaudado: {formatCurrency(stats.helados.revenue)}
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Cassatas (En Caja)</CardTitle>
                            <Box className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.cassatas.count}</div>
                            <p className="text-xs text-muted-foreground">
                                Recaudado: {formatCurrency(stats.cassatas.revenue)}
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="bg-muted/50 border-primary/20">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Acumulado</CardTitle>
                            <DollarSign className="h-4 w-4 text-green-600" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-700">
                                {formatCurrency(stats.total_revenue)}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Disponible para retirar
                            </p>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">

                    <Card className="col-span-4 lg:col-span-3 h-fit">
                        <CardHeader>
                            <CardTitle>Nueva Venta</CardTitle>
                            <CardDescription>Registra los productos que salen.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="type">Tipo de Producto</Label>
                                    <Select
                                        onValueChange={(val) => setData('type', val)}
                                        defaultValue={data.type}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Selecciona producto" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="helado">
                                                Helado ({formatCurrency(prices.helado)})
                                            </SelectItem>
                                            <SelectItem value="cassata">
                                                Cassata ({formatCurrency(prices.cassata)})
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="quantity">Cantidad</Label>
                                    <Input
                                        id="quantity"
                                        type="number"
                                        min="1"
                                        value={data.quantity}
                                        onChange={(e) => setData('quantity', parseInt(e.target.value) || 0)}
                                    />
                                    {errors.quantity && <div className="text-red-500 text-sm">{errors.quantity}</div>}
                                </div>

                                <div className="pt-2">
                                    <div className="text-sm text-right mb-2 text-muted-foreground">
                                        Total estimado: <span className="font-bold text-foreground">
                                            {formatCurrency((data.type === 'helado' ? prices.helado : prices.cassata) * data.quantity)}
                                        </span>
                                    </div>
                                    <Button type="submit" className="w-full" disabled={processing}>
                                        <Plus className="mr-2 h-4 w-4" /> Registrar Venta
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    <Card className="col-span-4">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4" /> Actividad Reciente
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {recentSales.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                                        <p>No hay ventas registradas recientemente.</p>
                                    </div>
                                ) : (
                                    recentSales.map((sale) => (
                                        <div key={sale.id} className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
                                            <div className="flex items-center gap-3">
                                                <div className={`p-2 rounded-full ${sale.type === 'helado' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                                                    {sale.type === 'helado' ? <Popsicle size={18} /> : <Box size={18} />}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium capitalize text-foreground">
                                                        {sale.type}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {formatDate(sale.created_at)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-green-600">
                                                    +{formatCurrency(sale.total_price)}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {sale.quantity} unid.
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <Card className="mt-2">
                    <CardHeader className="flex flex-row items-center space-x-2">
                        <History className="h-5 w-5 text-muted-foreground" />
                        <CardTitle>Historial de Retiros de Dinero</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Fecha del Retiro</TableHead>
                                    <TableHead>Total Items</TableHead>
                                    <TableHead className="text-right">Monto Retirado</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {withdrawals.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="text-center py-6 text-muted-foreground">
                                            Aún no se han realizado retiros de dinero.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    withdrawals.map((withdrawal) => (
                                        <TableRow key={withdrawal.id}>
                                            <TableCell className="font-medium">
                                                {formatDate(withdrawal.created_at)}
                                            </TableCell>
                                            <TableCell>
                                                {withdrawal.total_items} productos vendidos
                                            </TableCell>
                                            <TableCell className="text-right font-bold text-foreground">
                                                {formatCurrency(withdrawal.total_amount)}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

            </div>
        </AppLayout>
    );
}
