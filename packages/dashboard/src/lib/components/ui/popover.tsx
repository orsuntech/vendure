import { PopoverStateContext } from '@/vdb/components/ui/overlay-context.js';
import {
    isOutsideOverlayTarget,
    mergeRefs,
    renderSlot,
    SlotRender,
    toPlacement,
    useControllableOpen,
    useTriggerElement,
} from '@/vdb/components/ui/overlay-slot.js';
import { usePopoverState } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { Popover as HeroPopover } from '@heroui/react';
import * as React from 'react';

/**
 * OrsunTech fork: the dashboard `Popover` is a HeroUI `Popover` (React Aria `Popover` + `Dialog`), positioned against
 * the trigger. The Base UI API stays: `open` / `onOpenChange`, `render={<Button />}` on the trigger, `side` / `align` /
 * `sideOffset` / `alignOffset` on the content.
 */

interface PopoverProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, details: any) => void;
    children?: React.ReactNode;
    [key: string]: any;
}

function Popover({ open, defaultOpen, onOpenChange, children }: PopoverProps) {
    const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
    const { triggerRef, remember } = useTriggerElement();
    const value = React.useMemo(
        () => ({ open: isOpen, setOpen, triggerRef, rememberTrigger: remember }),
        [isOpen, setOpen, triggerRef, remember],
    );
    return <PopoverStateContext.Provider value={value}>{children}</PopoverStateContext.Provider>;
}

function PopoverTrigger({
    render,
    nativeButton: _nativeButton,
    openOnHover: _openOnHover,
    children,
    onClick,
    ref,
    ...props
}: {
    render?: SlotRender;
    nativeButton?: boolean;
    openOnHover?: boolean;
    children?: React.ReactNode;
    onClick?: (event: React.MouseEvent<any>) => void;
    ref?: React.Ref<any>;
    [key: string]: any;
}) {
    const state = usePopoverState();
    return renderSlot(
        render,
        {
            'data-slot': 'popover-trigger',
            'aria-haspopup': 'dialog',
            'aria-expanded': state?.open ?? false,
            'data-popup-open': state?.open ? '' : undefined,
            ...props,
            ref: mergeRefs(ref, state?.triggerRef),
            onClick: (event: React.MouseEvent<any>) => {
                onClick?.(event);
                if (event?.defaultPrevented || !state) {
                    return;
                }
                state.rememberTrigger(event);
                state.setOpen(!state.open, 'trigger-press');
            },
        },
        children,
        { open: state?.open },
    );
}

interface PopoverContentProps extends Omit<React.ComponentProps<'div'>, 'children'> {
    children?: React.ReactNode;
    side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
    alignOffset?: number;
    initialFocus?: unknown;
    finalFocus?: unknown;
    [key: string]: any;
}

function PopoverContent({
    className,
    children,
    side = 'bottom',
    align = 'center',
    sideOffset = 4,
    alignOffset = 0,
    initialFocus: _initialFocus,
    finalFocus: _finalFocus,
    ...props
}: PopoverContentProps) {
    const state = usePopoverState();
    const dialogRef = React.useRef<HTMLElement | null>(null);

    // Base UI focused the first field of a popover (search boxes, comboboxes); React Aria focuses the dialog itself.
    React.useEffect(() => {
        if (!state?.open) {
            return;
        }
        const frame = requestAnimationFrame(() => {
            const field = dialogRef.current?.querySelector<HTMLElement>(
                'input:not([type=hidden]):not([disabled]), textarea:not([disabled])',
            );
            field?.focus({ preventScroll: true });
        });
        return () => cancelAnimationFrame(frame);
    }, [state?.open]);

    if (!state) {
        return null;
    }
    return (
        <HeroPopover.Content
            triggerRef={state.triggerRef}
            isOpen={state.open}
            onOpenChange={(open: boolean) => state.setOpen(open, 'outside-press')}
            placement={toPlacement(side, align)}
            offset={sideOffset}
            crossOffset={alignOffset}
            shouldCloseOnInteractOutside={isOutsideOverlayTarget}
            // The HeroUI slot classes come from the `Popover` root, which the adapter does not render: set them here.
            className="popover"
        >
            <HeroPopover.Dialog
                ref={dialogRef}
                data-slot="popover-content"
                className={cn(
                    'popover__dialog flex w-72 flex-col gap-4 p-4 text-sm outline-hidden',
                    className,
                )}
                {...props}
                onKeyDown={(event: React.KeyboardEvent<HTMLDivElement>) => {
                    props.onKeyDown?.(event);
                    if (event.key === 'Escape' && !event.defaultPrevented) {
                        event.preventDefault();
                        event.stopPropagation();
                        state.setOpen(false, 'escape-key');
                        state.triggerRef.current?.focus();
                    }
                }}
            >
                {children}
            </HeroPopover.Dialog>
        </HeroPopover.Content>
    );
}

function PopoverHeader({ className, ...props }: React.ComponentProps<'div'>) {
    return (
        <div data-slot="popover-header" className={cn('flex flex-col gap-1 text-sm', className)} {...props} />
    );
}

function PopoverTitle({ className, ...props }: React.ComponentProps<'h2'>) {
    return (
        <HeroPopover.Heading
            data-slot="popover-title"
            className={cn('popover__heading font-medium', className)}
            {...props}
        />
    );
}

function PopoverDescription({ className, ...props }: React.ComponentProps<'p'>) {
    return (
        <p data-slot="popover-description" className={cn('text-muted-foreground', className)} {...props} />
    );
}

export { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger };
