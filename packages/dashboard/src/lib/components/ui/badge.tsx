import { Chip } from '@heroui/react';
import { Badge as BaseBadge } from '@vendure-io/ui/components/ui/badge';
import * as React from 'react';

type BaseBadgeProps = React.ComponentProps<typeof BaseBadge>;

export type BadgeProps = Omit<BaseBadgeProps, 'variant'> & {
    variant?: BaseBadgeProps['variant'] | 'success' | 'warning';
};

type ChipLook = { color: 'default' | 'accent' | 'success' | 'warning' | 'danger'; variant: 'primary' | 'secondary' | 'tertiary' | 'soft' };

const CHIP: Record<string, ChipLook> = {
    default: { color: 'accent', variant: 'primary' },
    secondary: { color: 'default', variant: 'secondary' },
    outline: { color: 'default', variant: 'tertiary' },
    destructive: { color: 'danger', variant: 'soft' },
    success: { color: 'success', variant: 'soft' },
    warning: { color: 'warning', variant: 'soft' },
};

/**
 * OrsunTech fork: dashboard badges render a HeroUI `Chip`. Variants map onto Chip colours (`success` and
 * `warning` included). `render` and the `ghost`/`link` variants stay on the Base UI badge.
 */
function Badge({ className, variant = 'default', render, ...props }: BadgeProps) {
    const look = CHIP[variant ?? 'default'];
    if (render || !look) {
        return (
            <BaseBadge
                className={className}
                variant={variant as BaseBadgeProps['variant']}
                render={render}
                {...props}
            />
        );
    }
    return (
        <Chip
            data-slot="badge"
            size="sm"
            color={look.color}
            variant={look.variant}
            className={typeof className === 'string' ? className : undefined}
            {...(props as Record<string, unknown>)}
        />
    );
}

export { Badge };
export { badgeVariants } from '@vendure-io/ui/components/ui/badge';
