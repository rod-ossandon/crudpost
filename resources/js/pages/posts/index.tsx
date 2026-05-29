import InertiaPagination from '@/components/inertia.pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { debounce } from 'lodash';
import { Search } from 'lucide-react';
import React, { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Posts',
        href: '/posts',
    },
];

interface LinksType {
    url: string;
    label: string;
    active: boolean;
}

interface PostType {
    id: number;
    titulo: string;
    contenido: string;
    categoria: string;
    status: string;
    image: string;
}

interface PostsType {
    data: PostType[];
    links: LinksType[];
    from: number;
    to: number;
    total: number;
}

export default function Dashboard({ posts }: { posts: PostsType[] }) {


    const { flash } = usePage<{ flash: { message?: string } }>().props;

    const hasFlashed = useRef(false);

    useEffect(() => {

        if (flash.message && !hasFlashed.current) {
            toast.success(flash.message);
            hasFlashed.current = true;
        }

        if (!flash.message) {
            hasFlashed.current = false;
        }
    }, [flash.message]);

    //Funcion buscar

    const handleSearch = useRef(
        debounce((query: string) => {
            router.get('/posts', { search: query }, { preserveState: true, replace: true });
        }, 500),
    ).current;

    //Buscador

    function onSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
        const query = e.target.value;
        handleSearch(query);
    }

    // borrar post

    function deletePost(id: number) {
            router.delete(`/posts/${id}`);
            toast.success('Post Borrado Correctamente');

    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Posts" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className='rounded border p-6 shadow-xl'>
                    <div className='flex items-center justify-between mb-5'>
                        <div className="relative w-full sm:w-1/3">
                            <Input className="peer ps-9" id={'search'} placeholder="Buscar..." type="search" onChange={onSearchChange} />
                            <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center justify-center ps-3 text-muted-foreground/80 peer-disabled:opacity-50">
                                <Search aria-hidden="true" size={16} />
                            </div>
                        </div>

                        <Button>
                            <Link href="/posts/create" prefetch>
                                Crear Posts
                            </Link>
                        </Button>
                    </div>
                    <Card>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>#</TableHead>
                                        <TableHead>Image</TableHead>
                                        <TableHead>Titulo</TableHead>
                                        <TableHead>Contenido</TableHead>
                                        <TableHead>Categoria</TableHead>
                                        <TableHead>Estatus</TableHead>
                                        <TableHead>Acciones</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {posts.data?.map((post, index) => (
                                        <TableRow>
                                            <TableCell>{index + 1}</TableCell>
                                            <TableCell><img src={`/storage/${post.image}`} alt={post.titulo} className='w-10 rounded' /></TableCell>
                                            <TableCell>{post.titulo}</TableCell>
                                            <TableCell>{post.contenido.substring(0, 50)}</TableCell>
                                            <TableCell>{post.categoria}</TableCell>

                                            <TableCell>{post.status == '0' ? (<Badge className='bg-red-500'>Inactivo</Badge>) : <Badge className='bg-green-500'>Activo</Badge>}</TableCell>
                                            <TableCell className='space-x-1'>
                                                <Button asChild size={'sm'}>
                                                    <Link href={`/posts/${post.id}/edit`} prefetch>
                                                        Editar
                                                    </Link>
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button size={'sm'} variant={'destructive'}>
                                                            Borrar
                                                        </Button>
                                                    </AlertDialogTrigger>

                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>¿Estás absolutamente seguro?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                Esta acción no se puede deshacer. Esto eliminará permanentemente el post y removerá sus datos de nuestros servidores.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                            <AlertDialogAction
                                                                className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
                                                                onClick={() => deletePost(post.id)}
                                                            >
                                                                Continuar
                                                            </AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                    <InertiaPagination posts={posts} />
                </div>
            </div>
        </AppLayout>
    );
}
