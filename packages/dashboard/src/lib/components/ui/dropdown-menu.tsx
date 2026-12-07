import { MenuRadioGroupContext, MenuStateContext } from '@/vdb/components/ui/overlay-context.js';
import {
    isOutsideOverlayTarget,
    mergeRefs,
    renderSlot,
    SlotRender,
    toPlacement,
    useControllableOpen,
    useTriggerElement,
} from '@/vdb/components/ui/overlay-slot.js';
import { useMenuRadioGroup, useMenuState } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { Dropdown, Separator } from '@heroui/react';
import { CheckIcon, ChevronRightIcon, CircleIcon } from 'lucide-react';
import * as React from 'react';

/**
 * OrsunTech fork: the dashboard `DropdownMenu` opens in a HeroUI `Dropdown.Popover` (React Aria popover, in the same
 * overlay stack as dialogs and selects) and draws its rows with HeroUI's menu and menu-item styles.
 *
 * The rows are not React Aria `MenuItem`s on purpose: a React Aria menu only accepts collection items, while dashboard
 * menus (and extensions) also put free content in them: the column picker with drag-and-drop, the entity info block,
 * bulk-action components that open alert dialogs. The adapter keeps that working and adds the menu keyboard model
 * (arrow keys, Home / End, Enter / Space, Escape) and roles itself.
 */

const ITEM_SELECTOR = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';

interface MenuRootProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, details: any) => void;
    modal?: boolean;
    children?: React.ReactNode;
    [key: string]: any;
}

function DropdownMenu({ open, defaultOpen, onOpenChange, children }: MenuRootProps) {
    const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
    const { triggerRef, remember } = useTriggerElement();
    const value = React.useMemo(
        () => ({ open: isOpen, setOpen, triggerRef, rememberTrigger: remember }),
        [isOpen, setOpen, triggerRef, remember],
    );
    return <MenuStateContext.Provider value={value}>{children}</MenuStateContext.Provider>;
}

function DropdownMenuPortal({ children }: { children?: React.ReactNode; [key: string]: any }) {
    return <>{children}</>;
}

function DropdownMenuTrigger({
    render,
    nativeButton: _nativeButton,
    openOnHover: _openOnHover,
    children,
    onClick,
    onKeyDown,
    ref,
    ...props
}: {
    render?: SlotRender;
    nativeButton?: boolean;
    openOnHover?: boolean;
    children?: React.ReactNode;
    onClick?: (event: React.MouseEvent<any>) => void;
    onKeyDown?: (event: React.KeyboardEvent<any>) => void;
    ref?: React.Ref<any>;
    [key: string]: any;
}) {
    const menu = useMenuState();
    return renderSlot(
        render,
        {
            'data-slot': 'dropdown-menu-trigger',
            'aria-haspopup': 'menu',
            'aria-expanded': menu?.open ?? false,
            'data-popup-open': menu?.open ? '' : undefined,
            ...props,
            ref: mergeRefs(ref, menu?.triggerRef),
            onClick: (event: React.MouseEvent<any>) => {
                onClick?.(event);
                if (event?.defaultPrevented || !menu) {
                    return;
                }
                menu.rememberTrigger(event);
                menu.setOpen(!menu.open, 'trigger-press');
            },
            onKeyDown: (event: React.KeyboardEvent<any>) => {
                onKeyDown?.(event);
                if (!menu || event.defaultPrevented) {
                    return;
                }
                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    event.preventDefault();
                    menu.rememberTrigger(event);
                    menu.setOpen(true, 'trigger-press');
                }
            },
        },
        children,
        { open: menu?.open },
    );
}

function focusItem(container: HTMLElement | null, which: 'first' | 'last' | 'next' | 'prev') {
    if (!container) {
        return;
    }
    const items = Array.from(container.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).filter(
        el =>
            el.getAttribute('aria-disabled') !== 'true' &&
            el.closest('[data-slot="dropdown-menu-content"]') === container,
    );
    if (!items.length) {
        return;
    }
    const index = items.indexOf(document.activeElement as HTMLElement);
    const target =
        which === 'first'
            ? items[0]
            : which === 'last'
              ? items[items.length - 1]
              : which === 'next'
                ? items[(index + 1) % items.length]
                : items[(index - 1 + items.length) % items.length];
    target.focus();
}

interface MenuContentProps extends Omit<React.ComponentProps<'div'>, 'children'> {
    children?: React.ReactNode;
    side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
    alignOffset?: number;
    [key: string]: any;
}

function MenuSurface({
    menu,
    className,
    children,
    side,
    align,
    sideOffset,
    alignOffset,
    slot,
    onKeyDown,
    ...props
}: MenuContentProps & { menu: NonNullable<ReturnType<typeof useMenuState>>; slot: string }) {
    const containerRef = React.useRef<HTMLDivElement | null>(null);

    // Focus the menu when it opens so the arrow keys work at once; an item gets focus on the first arrow key.
    React.useEffect(() => {
        if (!menu.open) {
            return;
        }
        const frame = requestAnimationFrame(() => containerRef.current?.focus({ preventScroll: true }));
        return () => cancelAnimationFrame(frame);
    }, [menu.open]);

    return (
        // The HeroUI slot classes come from the `Dropdown` root, which the adapter does not render: set them here.
        <Dropdown.Popover
            className="dropdown__popover"
            triggerRef={menu.triggerRef}
            isOpen={menu.open}
            onOpenChange={(open: boolean) => menu.setOpen(open, 'outside-press')}
            placement={toPlacement(side, align)}
            offset={sideOffset}
            crossOffset={alignOffset}
            shouldCloseOnInteractOutside={isOutsideOverlayTarget}
        >
            <div
                ref={containerRef}
                role="menu"
                tabIndex={-1}
                data-slot={slot}
                className={cn(
                    'menu max-h-[min(70vh,var(--available-height,70vh))] min-w-32 overflow-y-auto p-1.5 outline-none',
                    className,
                )}
                onKeyDown={event => {
                    onKeyDown?.(event);
                    // Keys from a nested overlay (submenu, alert dialog) bubble here through React portals.
                    if (event.defaultPrevented || !event.currentTarget.contains(event.target as Node)) {
                        return;
                    }
                    if (
                        event.target instanceof HTMLInputElement ||
                        event.target instanceof HTMLTextAreaElement
                    ) {
                        return;
                    }
                    const keys: Record<string, 'first' | 'last' | 'next' | 'prev'> = {
                        ArrowDown: 'next',
                        ArrowUp: 'prev',
                        Home: 'first',
                        End: 'last',
                    };
                    const move = keys[event.key];
                    if (move) {
                        event.preventDefault();
                        const container = event.currentTarget;
                        const insideItem =
                            container.contains(document.activeElement) &&
                            document.activeElement !== container;
                        focusItem(
                            container,
                            insideItem ? move : move === 'prev' ? 'last' : move === 'next' ? 'first' : move,
                        );
                    } else if (event.key === 'Escape') {
                        event.preventDefault();
                        event.stopPropagation();
                        menu.setOpen(false, 'escape-key');
                        menu.triggerRef.current?.focus();
                    } else if (event.key === 'Tab') {
                        menu.setOpen(false, 'focus-out');
                    }
                }}
                {...props}
            >
                {children}
            </div>
        </Dropdown.Popover>
    );
}

function DropdownMenuContent({
    align = 'start',
    side = 'bottom',
    sideOffset = 4,
    alignOffset = 0,
    ...props
}: MenuContentProps) {
    const menu = useMenuState();
    if (!menu) {
        return null;
    }
    return (
        <MenuSurface
            menu={menu}
            slot="dropdown-menu-content"
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            {...props}
        />
    );
}

function DropdownMenuGroup({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div
            role="group"
            data-slot="dropdown-menu-group"
            className={cn('flex flex-col gap-1', className)}
            {...props}
        />
    );
}

function DropdownMenuLabel({
    className,
    inset,
    ...props
}: React.ComponentProps<'div'> & { inset?: boolean }) {
    return (
        <div
            data-slot="dropdown-menu-label"
            data-inset={inset ? '' : undefined}
            className={cn('text-muted-foreground px-2 py-1.5 text-xs font-medium data-inset:pl-8', className)}
            {...props}
        />
    );
}

interface ItemProps extends Omit<React.ComponentProps<'div'>, 'children'> {
    children?: React.ReactNode;
    disabled?: boolean;
    inset?: boolean;
    variant?: 'default' | 'destructive';
    closeOnClick?: boolean;
    render?: SlotRender;
    label?: string;
    [key: string]: any;
}

function useItemProps({
    className,
    disabled,
    inset,
    variant = 'default',
    closeOnClick = true,
    onClick,
    onKeyDown,
    onPointerMove,
    label: _label,
    ...props
}: Omit<ItemProps, 'render' | 'children'>) {
    const menu = useMenuState();
    return {
        role: 'menuitem',
        tabIndex: -1,
        'data-slot': 'dropdown-menu-item',
        'data-variant': variant,
        'data-inset': inset ? '' : undefined,
        'aria-disabled': disabled || undefined,
        'data-disabled': disabled ? '' : undefined,
        className: cn(
            'menu-item',
            variant === 'destructive' ? 'menu-item--danger text-danger' : 'menu-item--default',
            'text-sm select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-inset:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4',
            className,
        ),
        ...props,
        onPointerMove: (event: React.PointerEvent<any>) => {
            onPointerMove?.(event);
            // Hover moves focus, as in Base UI, so the keyboard continues from the hovered row.
            if (
                !disabled &&
                event.pointerType !== 'touch' &&
                document.activeElement !== event.currentTarget
            ) {
                (event.currentTarget as HTMLElement).focus({ preventScroll: true });
            }
        },
        onClick: (event: React.MouseEvent<any>) => {
            if (disabled) {
                event.preventDefault();
                return;
            }
            onClick?.(event);
            if (!event.defaultPrevented && closeOnClick) {
                menu?.setOpen(false, 'item-press');
            }
        },
        onKeyDown: (event: React.KeyboardEvent<any>) => {
            onKeyDown?.(event);
            if (!event.defaultPrevented && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                (event.currentTarget as HTMLElement).click();
            }
        },
    };
}

function DropdownMenuItem({ render, children, ...props }: ItemProps) {
    const itemProps = useItemProps(props);
    return renderSlot(render ?? <div />, itemProps, children);
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<'span'>) {
    return (
        <span
            data-slot="dropdown-menu-shortcut"
            className={cn('text-muted-foreground ml-auto text-xs tracking-widest', className)}
            {...props}
        />
    );
}

function DropdownMenuCheckboxItem({
    checked,
    onCheckedChange,
    children,
    closeOnClick = false,
    onClick,
    ...props
}: ItemProps & { checked?: boolean; onCheckedChange?: (checked: boolean, details: any) => void }) {
    const itemProps = useItemProps({
        ...props,
        closeOnClick,
        onClick: (event: React.MouseEvent<any>) => {
            onClick?.(event);
            if (!event.defaultPrevented) {
                onCheckedChange?.(!checked, { reason: 'item-press', event: event.nativeEvent });
            }
        },
    });
    return (
        <div
            {...itemProps}
            role="menuitemcheckbox"
            aria-checked={!!checked}
            data-slot="dropdown-menu-checkbox-item"
        >
            <span className="menu-item__indicator" data-slot="menu-item-indicator">
                {checked ? <CheckIcon className="size-4" /> : null}
            </span>
            {children}
        </div>
    );
}

function DropdownMenuRadioGroup({
    value,
    onValueChange,
    className,
    ...props
}: Omit<React.ComponentProps<'div'>, 'onChange'> & {
    value?: unknown;
    onValueChange?: (value: any, details: any) => void;
}) {
    const ctx = React.useMemo(() => ({ value, onValueChange }), [value, onValueChange]);
    return (
        <MenuRadioGroupContext.Provider value={ctx}>
            <div
                role="group"
                data-slot="dropdown-menu-radio-group"
                className={cn('flex flex-col gap-1', className)}
                {...props}
            />
        </MenuRadioGroupContext.Provider>
    );
}

function DropdownMenuRadioItem({
    value,
    children,
    closeOnClick = false,
    onClick,
    ...props
}: ItemProps & { value: unknown }) {
    const group = useMenuRadioGroup();
    const checked = group.value === value;
    const itemProps = useItemProps({
        ...props,
        closeOnClick,
        onClick: (event: React.MouseEvent<any>) => {
            onClick?.(event);
            if (!event.defaultPrevented) {
                group.onValueChange?.(value, { reason: 'item-press', event: event.nativeEvent });
            }
        },
    });
    return (
        <div {...itemProps} role="menuitemradio" aria-checked={checked} data-slot="dropdown-menu-radio-item">
            <span className="menu-item__indicator" data-slot="menu-item-indicator">
                {checked ? <CircleIcon className="size-2 fill-current" /> : null}
            </span>
            {children}
        </div>
    );
}

function DropdownMenuSeparator({ className, ...props }: { className?: string; [key: string]: any }) {
    return <Separator data-slot="dropdown-menu-separator" className={cn('my-1', className)} {...props} />;
}

function DropdownMenuSub({ open, defaultOpen, onOpenChange, children }: MenuRootProps) {
    return (
        <DropdownMenu open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
            {children}
        </DropdownMenu>
    );
}

function DropdownMenuSubTrigger({ className, inset, children, ...props }: ItemProps) {
    const sub = useMenuState();
    const itemProps = useItemProps({ ...props, inset, closeOnClick: false });
    return (
        <div
            {...itemProps}
            ref={sub?.triggerRef as React.Ref<HTMLDivElement>}
            aria-haspopup="menu"
            aria-expanded={sub?.open ?? false}
            data-has-submenu="true"
            data-slot="dropdown-menu-sub-trigger"
            className={cn(itemProps.className, sub?.open && 'bg-default', className)}
            onClick={() => sub?.setOpen(!sub.open, 'trigger-press')}
            onPointerEnter={() => sub?.setOpen(true, 'trigger-hover')}
            onKeyDown={event => {
                if (event.key === 'ArrowRight' || event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    sub?.setOpen(true, 'trigger-press');
                }
            }}
        >
            {children}
            <span
                className="menu-item__indicator menu-item__indicator--submenu"
                data-slot="submenu-indicator"
            >
                <ChevronRightIcon />
            </span>
        </div>
    );
}

function DropdownMenuSubContent({
    align = 'start',
    side = 'right',
    sideOffset = 0,
    alignOffset = -3,
    ...props
}: MenuContentProps) {
    const sub = useMenuState();
    if (!sub) {
        return null;
    }
    return (
        <MenuSurface
            menu={sub}
            slot="dropdown-menu-content"
            side={side}
            align={align}
            sideOffset={sideOffset}
            alignOffset={alignOffset}
            onKeyDown={(event: React.KeyboardEvent) => {
                if (event.key === 'ArrowLeft') {
                    event.preventDefault();
                    sub.setOpen(false, 'escape-key');
                    sub.triggerRef.current?.focus();
                }
            }}
            {...props}
        />
    );
}

export {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
};
