import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Loader2 } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Editar Posts',
        href: '/posts/',
    },
];

interface PostDataType{
    id: number;
    titulo: string;
    contenido: string;
    categoria: string;
    status: string;
    image: string;
}

export default function Dashboard({postData}: {postData: PostDataType}) {

    const {data, setData, processing } = useForm<{
        titulo: string;
        categoria: string;
        status: string;
        contenido: string;
        image: File | null;
    }>({
        titulo: postData.titulo,
        categoria: postData.categoria,
        status: postData.status,
        contenido: postData.contenido,
        image: null,

    });

    const { errors } = usePage().props;

    function handleFormSubmit(e: React.FormEvent<HTMLFormElement>){
        e.preventDefault();
        router.post(`/posts/${postData.id}`, {
            _method: 'put',
            ...data,
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Crear Posts" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className='rounded border p-6 shadow-xl'>
                    <div className='flex items-center justify-between mb-5'>
                        <div className="text-xl text-slate-600">Editar Posts</div>

                        <Button>
                            <Link href="/posts" prefetch>
                                Volver
                            </Link>
                        </Button>
                    </div>

                    <Card>
                        <CardContent>
                            <form onSubmit={handleFormSubmit}>
                                <div className='grid grid-cols-2 gap-4'>
                                    <div className='col-span-2'>
                                        <Label htmlFor='titulo'>Titulo</Label>
                                        <Input type='text' id='titulo' placeholder='Titulo' value={data.titulo} onChange={(e) => setData('titulo', e.target.value)} aria-invalid={!!errors.titulo} />
                                        <InputError message={errors.titulo}/>
                                    </div>
                                    <div className='col-span-2 md:col-span-1'>
                                        <Label htmlFor='categoria'>Categoria</Label>
                                        <Select value={data.categoria} onValueChange={(e) => setData('categoria', e)} >
                                            <SelectTrigger id='categoria' aria-invalid={!!errors.categoria}>
                                                <SelectValue placeholder="Selecciona Categoria" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Categoria</SelectLabel>
                                                    <SelectItem value="Marvel">Marvel</SelectItem>
                                                    <SelectItem value="DC">DC</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                     <div className='col-span-2 md:col-span-1'>
                                        <Label htmlFor='status'>Estatus</Label>
                                        <Select value={data.status == '1' ?  '1': '0'} onValueChange={(e) => setData('status', e)} >
                                            <SelectTrigger id='status' aria-invalid={!!errors.status}>
                                                <SelectValue>{data.status == '1' ?  'Activo': 'Inactivo'}</SelectValue>
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectGroup>
                                                    <SelectLabel>Estatus</SelectLabel>
                                                    <SelectItem value="1">Activado</SelectItem>
                                                    <SelectItem value="0">Inactivo</SelectItem>
                                                </SelectGroup>
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.status}/>
                                    </div>
                                </div>
                                <div className='mt-4'>
                                    <Label htmlFor='contenido'>Contenido</Label>
                                    <Textarea rows={6} id='contenido' placeholder='Escribe el contenido' value={data.contenido} onChange={(e) => setData('contenido', e.target.value)} aria-invalid={!!errors.contenido}/>
                                    <InputError message={errors.contenido}/>
                                </div>

                                <div className='mt-4'>
                                    <Label htmlFor='image'>Selccionar Imagen</Label>
                                    <input type="file" id='image' onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if(file){
                                            setData('image', file);
                                        }
                                    }}
                                    aria-invalid={!!errors.image}
                                     />
                                     <InputError message={errors.image}/>
                                     {/* {data.image && <img src={URL.createObjectURL(data.image)}
                                     alt="Preview" className='mt-2 w-32 object-cover rounded-lg' />} */}

                                     {postData.image && (
                                        <img src={`/storage/${postData.image}`} alt='Preview' className='mt-2 w-32 rounded-lg object-cover' />
                                     )}
                                </div>

                                <div className='mt-4 text-end'>
                                    <Button size={'lg'} type='submit' disabled={processing}>
                                        {processing && <Loader2 className="animate-spin" />}
                                        <span>Actualizar Posts</span>
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
