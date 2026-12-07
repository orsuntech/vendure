import { TooltipDelayContext, TooltipStateContext } from '@/vdb/components/ui/overlay-context.js';
import {
    mergeRefs,
    renderSlot,
    SlotRender,
    toPlacement,
    useControllableOpen,
    useTriggerElement,
} from '@/vdb/components/ui/overlay-slot.js';
import { useTooltipDelays, useTooltipState } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { Tooltip as HeroTooltip } from '@heroui/react';
import * as React from 'react';
import { TooltipTriggerStateContext } from 'react-aria-components';

/**
 * OrsunTech fork: the dashboard `Tooltip` is a HeroUI `Tooltip` (React Aria `Tooltip`, positioned against the
 * trigger). Hover and focus open it after the provider's delay, as in Base UI; the trigger keeps `render`, so a
 * tooltip can wrap a menu trigger that wraps a button.
 */

function TooltipProvider({
    delay = 0,
    closeDelay = 0,
    children,
}: {
    delay?: number;
    closeDelay?: number;
    timeout?: number;
    children?: React.ReactNode;
}) {
    const value = React.useMemo(() => ({ delay, closeDelay }), [delay, closeDelay]);
    return <TooltipDelayContext.Provider value={value}>{children}</TooltipDelayContext.Provider>;
}

interface TooltipProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, details: any) => void;
    disabled?: boolean;
    delay?: number;
    closeDelay?: number;
    children?: React.ReactNode;
    [key: string]: any;
}

function Tooltip({ open, defaultOpen, onOpenChange, disabled, delay, closeDelay, children }: TooltipProps) {
    const delays = useTooltipDelays();
    const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
    const { triggerRef, remember } = useTriggerElement();
    const value = React.useMemo(
        () => ({
            open: isOpen && !disabled,
            setOpen,
            triggerRef,
            rememberTrigger: remember,
            delay: delay ?? delays.delay ?? 600,
            closeDelay: closeDelay ?? delays.closeDelay ?? 0,
            disabled,
        }),
        [isOpen, setOpen, triggerRef, remember, delay, closeDelay, delays.delay, delays.closeDelay, disabled],
    );
    return <TooltipStateContext.Provider value={value}>{children}</TooltipStateContext.Provider>;
}

function TooltipTrigger({
    render,
    children,
    delay: triggerDelay,
    closeDelay: triggerCloseDelay,
    ref,
    ...props
}: {
    render?: SlotRender;
    children?: React.ReactNode;
    delay?: number;
    closeDelay?: number;
    ref?: React.Ref<any>;
    [key: string]: any;
}) {
    const state = useTooltipState();
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    React.useEffect(() => () => clearTimeout(timer.current), []);

    const schedule = (next: boolean, wait: number, event?: { currentTarget?: EventTarget | null }) => {
        if (!state || state.disabled) {
            return;
        }
        if (event) {
            state.rememberTrigger(event);
        }
        clearTimeout(timer.current);
        if (wait <= 0) {
            state.setOpen(next, next ? 'trigger-hover' : 'trigger-leave');
        } else {
            timer.current = setTimeout(
                () => state.setOpen(next, next ? 'trigger-hover' : 'trigger-leave'),
                wait,
            );
        }
    };
    const openDelay = triggerDelay ?? state?.delay ?? 600;
    const closeDelay = triggerCloseDelay ?? state?.closeDelay ?? 0;

    return renderSlot(
        render,
        {
            'data-slot': 'tooltip-trigger',
            ...props,
            ref: mergeRefs(ref, state?.triggerRef),
            onPointerEnter: (event: React.PointerEvent) => {
                if (event.pointerType !== 'touch') {
                    schedule(true, openDelay, event);
                }
            },
            onPointerLeave: () => schedule(false, closeDelay),
            onPointerDown: () => schedule(false, 0),
            onFocus: (event: React.FocusEvent) => {
                // Keyboard focus only: a click also focuses the trigger and must not leave a tooltip behind.
                if ((event.target as HTMLElement).matches?.(':focus-visible')) {
                    schedule(true, 0, event);
                }
            },
            onBlur: () => schedule(false, 0),
            onKeyDown: (event: React.KeyboardEvent) => {
                if (event.key === 'Escape' && state?.open) {
                    schedule(false, 0);
                }
            },
        },
        children,
        { open: state?.open },
    );
}

function TooltipContent({
    className,
    side = 'top',
    sideOffset = 4,
    align = 'center',
    alignOffset = 0,
    children,
    ...props
}: Omit<React.ComponentProps<'div'>, 'children'> & {
    side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
    sideOffset?: number;
    align?: 'start' | 'center' | 'end';
    alignOffset?: number;
    children?: React.ReactNode;
    [key: string]: any;
}) {
    const state = useTooltipState();
    // React Aria's tooltip reads its open state from the trigger-state context (its own `TooltipTrigger` would
    // provide it); the adapter owns hover and focus, so it provides that state itself.
    const triggerState = React.useMemo(
        () =>
            state
                ? {
                      isOpen: state.open,
                      open: () => state.setOpen(true, 'none'),
                      close: () => state.setOpen(false, 'none'),
                      shouldSkipAnimation: false,
                  }
                : null,
        [state],
    );
    if (!state || !triggerState) {
        return null;
    }
    return (
        <TooltipTriggerStateContext.Provider value={triggerState as any}>
            <HeroTooltip.Content
                triggerRef={state.triggerRef}
                placement={toPlacement(side, align)}
                offset={sideOffset}
                crossOffset={alignOffset}
                data-slot="tooltip-content"
                className={cn('tooltip max-w-xs text-xs', className)}
                {...props}
            >
                {children}
            </HeroTooltip.Content>
        </TooltipTriggerStateContext.Provider>
    );
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
