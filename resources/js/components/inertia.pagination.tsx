import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';


interface LinkItem {
    url: string ;
    label: string;
    active: boolean;
}

interface PostTypes {
    from: number;
    to: number;
    total: number;
    links: LinkItem[];
}

export default function InertiaPagination({ posts }: { posts: PostTypes }) {
    return (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 px-10 sm:justify-between">
            <div className="text-sm text-gray-500">
                {posts.from} - {posts.to} de {posts.total}
            </div>

            {/* Botones de Paginación */}
            <div className="flex flex-wrap items-center justify-center gap-2">
                {posts.links.map((link, index) => {
                    const isDisabled = !link.url;

                    const cleanLabel = link.label
                        .replace('&laquo; Previous', '« Anterior')
                        .replace('Next &raquo;', 'Siguiente »')
                        .replace('&laquo;', '«')
                        .replace('&raquo;', '»');

                    if (isDisabled) {
                        return (
                            <Button
                                key={index}
                                variant="outline"
                                disabled
                                className="pointer-events-none opacity-50"
                            >

                                {cleanLabel}
                            </Button>
                        );
                    }

                    return (
                        <Button
                            key={index}
                            asChild
                            variant={link.active ? 'default' : 'outline'}
                        >
                            <Link href={link.url!}>
                                {cleanLabel}
                            </Link>
                        </Button>
                    );
                })}
            </div>
        </div>
    );
}
