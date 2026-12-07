import { Card as HeroCard } from '@heroui/react';
import { cn } from '@/vdb/lib/utils.js';
import * as React from 'react';

/**
 * OrsunTech fork: dashboard cards render HeroUI `Card` (surface, radius, shadow from the HeroUI theme) with the
 * dashboard's own spacing, so existing layouts (`CardHeader` + `CardAction` grid, `px-6` content) keep their rhythm.
 * HeroUI's own card padding is reset; the dashboard classes below set it, as the shadcn card did.
 */
function Card({
    className,
    size = 'default',
    ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) {
    return (
        <HeroCard
            data-slot="card"
            data-size={size}
            className={cn(
                'group/card gap-6 overflow-hidden p-0 py-6 text-sm has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 data-[size=sm]:py-4',
                className,
            )}
            {...props}
        />
    );
}

function CardHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <HeroCard.Header
            data-slot="card-header"
            className={cn(
                'group/card-header @container/card-header grid auto-rows-min items-start gap-1 px-6 group-data-[size=sm]/card:px-4 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4',
                className,
            )}
            {...props}
        />
    );
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <HeroCard.Title
            data-slot="card-title"
            className={cn('text-base leading-normal font-semibold group-data-[size=sm]/card:text-sm', className)}
            {...props}
        />
    );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <HeroCard.Description
            data-slot="card-description"
            className={cn('text-sm text-muted', className)}
            {...props}
        />
    );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            data-slot="card-action"
            className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
            {...props}
        />
    );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <HeroCard.Content
            data-slot="card-content"
            className={cn('px-6 group-data-[size=sm]/card:px-4', className)}
            {...props}
        />
    );
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <HeroCard.Footer
            data-slot="card-footer"
            className={cn(
                'flex items-center px-6 group-data-[size=sm]/card:px-4 [.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4',
                className,
            )}
            {...props}
        />
    );
}

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
