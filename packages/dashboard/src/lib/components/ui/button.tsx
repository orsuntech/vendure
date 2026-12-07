import { Button as HeroButton } from '@heroui/react';
import { Button as BaseButton } from '@vendure-io/ui/components/ui/button';
import { type ComponentProps } from 'react';

type BaseButtonProps = ComponentProps<typeof BaseButton>;
type Variant = NonNullable<BaseButtonProps['variant']>;
type Size = NonNullable<BaseButtonProps['size']>;

/** Dashboard variant → HeroUI variant (OrsunPay: primary is the yellow accent). */
const HERO_VARIANT: Partial<Record<Variant, string>> = {
    default: 'primary',
    outline: 'outline',
    secondary: 'secondary',
    ghost: 'ghost',
    destructive: 'danger-soft',
};

/** Dashboard size → HeroUI size, plus whether it is an icon-only button. */
const HERO_SIZE: Record<Size, { size: 'sm' | 'md' | 'lg'; iconOnly?: boolean; className?: string }> = {
    default: { size: 'md' },
    xs: { size: 'sm', className: 'h-6 min-w-6 px-2 text-xs' },
    sm: { size: 'sm' },
    lg: { size: 'lg' },
    icon: { size: 'md', iconOnly: true },
    'icon-xs': { size: 'sm', iconOnly: true, className: 'size-6 min-w-6 [&_svg]:size-3' },
    'icon-sm': { size: 'sm', iconOnly: true },
    'icon-lg': { size: 'lg', iconOnly: true },
};

/**
 * OrsunTech fork: the dashboard `Button` renders a HeroUI `Button` (React Aria) and keeps the dashboard API
 * (`variant`, `size`, `disabled`, `onClick`, `type`), so every call site gets the HeroUI button unchanged.
 *
 * Kept on the Base UI button: `render` (polymorphic links like `render={<Link />}`) and the `link` variant, which
 * HeroUI has no button form for. As a trigger (`render={<Button />}` on a Base UI menu or popover) the HeroUI button
 * receives the trigger's props: React Aria passes global DOM props and events through.
 */
function Button({
    render,
    nativeButton,
    variant = 'default',
    size = 'default',
    disabled,
    className,
    focusableWhenDisabled,
    ...props
}: BaseButtonProps) {
    const heroVariant = HERO_VARIANT[variant ?? 'default'];
    if (render || !heroVariant) {
        return (
            <BaseButton
                render={render}
                nativeButton={render ? (nativeButton ?? false) : nativeButton}
                variant={variant}
                size={size}
                disabled={disabled}
                className={className}
                focusableWhenDisabled={focusableWhenDisabled}
                {...props}
            />
        );
    }
    const s = HERO_SIZE[size ?? 'default'] ?? HERO_SIZE.default;
    return (
        <HeroButton
            data-slot="button"
            variant={heroVariant}
            size={s.size}
            isIconOnly={s.iconOnly}
            isDisabled={disabled}
            className={[s.className, typeof className === 'string' ? className : undefined]
                .filter(Boolean)
                .join(' ')}
            {...(props as Record<string, unknown>)}
        />
    );
}

export { Button };
export { buttonVariants } from '@vendure-io/ui/components/ui/button';
