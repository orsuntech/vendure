import * as React from 'react';

/**
 * OrsunTech fork: shared plumbing for the overlay adapters (dialog, alert-dialog, sheet, popover, tooltip, select,
 * dropdown-menu). The dashboard keeps its Base UI style API (`open` / `onOpenChange`, `render={<Button />}` triggers,
 * `side` / `align`), while the overlays themselves are HeroUI (React Aria) components. All of them live in one React
 * Aria overlay stack, so a select or a menu opened inside a modal works, and dismissing closes only the topmost one.
 */

type AnyProps = Record<string, any>;

/** A Base UI style `render` prop: an element to render as, or a function of the merged props. */
export type SlotRender =
    React.ReactElement | ((props: AnyProps, state: AnyProps) => React.ReactElement) | undefined;

export function mergeRefs<T>(...refs: Array<React.Ref<T> | undefined | null>): React.RefCallback<T> {
    return (node: T | null) => {
        for (const ref of refs) {
            if (typeof ref === 'function') {
                ref(node);
            } else if (ref && typeof ref === 'object') {
                (ref as React.RefObject<T | null>).current = node;
            }
        }
    };
}

/** Merges props the way Base UI does for `render`: handlers are chained, class names joined, refs combined. */
export function mergeSlotProps(base: AnyProps, overrides: AnyProps): AnyProps {
    const result: AnyProps = { ...base };
    for (const [key, value] of Object.entries(overrides)) {
        const existing = result[key];
        if (key === 'className') {
            result[key] = [existing, value].filter(v => typeof v === 'string' && v).join(' ') || undefined;
        } else if (key === 'style') {
            result[key] = { ...(existing ?? {}), ...(value ?? {}) };
        } else if (key === 'ref') {
            result[key] = existing ? mergeRefs(existing, value) : value;
        } else if (/^on[A-Z]/.test(key) && typeof existing === 'function' && typeof value === 'function') {
            result[key] = (...args: unknown[]) => {
                existing(...args);
                value(...args);
            };
        } else if (value !== undefined) {
            result[key] = value;
        }
    }
    return result;
}

/**
 * Renders a trigger (or close) part. With `render`, the given element receives the part's props, like Base UI's
 * `render` prop; without it, a plain `<button>` is rendered.
 */
export function renderSlot(
    render: SlotRender,
    props: AnyProps,
    children: React.ReactNode,
    state: AnyProps = {},
): React.ReactElement {
    if (typeof render === 'function') {
        return render({ ...props, children }, state);
    }
    if (React.isValidElement(render)) {
        const own = render.props as AnyProps;
        const merged = mergeSlotProps(own, props);
        return React.cloneElement(render, merged, children ?? own.children);
    }
    return (
        <button type="button" {...props}>
            {children}
        </button>
    );
}

/** Second argument of Base UI's `onOpenChange` / `onValueChange`, for callers that read it. */
export function changeDetails(reason = 'none', event?: Event) {
    return {
        reason,
        event: event ?? new Event('change'),
        cancel: () => undefined,
        allowPropagation: () => undefined,
        isCanceled: false,
        isPropagationAllowed: false,
    };
}

export function useControllableOpen(params: {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, details: any) => void;
}): [boolean, (open: boolean, reason?: string) => void] {
    const { open, defaultOpen, onOpenChange } = params;
    const [uncontrolled, setUncontrolled] = React.useState(!!defaultOpen);
    const isControlled = open !== undefined;
    const value = isControlled ? !!open : uncontrolled;
    const onOpenChangeRef = React.useRef(onOpenChange);
    onOpenChangeRef.current = onOpenChange;
    const setOpen = React.useCallback(
        (next: boolean, reason?: string) => {
            if (!isControlled) {
                setUncontrolled(next);
            }
            onOpenChangeRef.current?.(next, changeDetails(reason));
        },
        [isControlled],
    );
    return [value, setOpen];
}

type Side = 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
type Align = 'start' | 'center' | 'end';

/** Base UI `side` + `align` → React Aria `placement`. */
export function toPlacement(side: Side = 'bottom', align: Align = 'center'): any {
    const axis = side === 'inline-start' ? 'start' : side === 'inline-end' ? 'end' : side;
    if (align === 'center') {
        return axis;
    }
    if (axis === 'top' || axis === 'bottom') {
        return `${axis} ${align}`;
    }
    return `${axis} ${align === 'start' ? 'top' : 'bottom'}`;
}

/** Toasts sit outside every overlay: pressing one must not dismiss the open dialog or popover. */
export function isOutsideOverlayTarget(element: Element): boolean {
    return !element.closest('[data-sonner-toaster], [data-sonner-toast]');
}

/**
 * Records the trigger element for positioning. A ref is not enough for components that do not forward it, so the
 * element is also taken from the event that opens the overlay.
 */
export function useTriggerElement() {
    const triggerRef = React.useRef<HTMLElement | null>(null);
    const remember = React.useCallback((event: { currentTarget?: EventTarget | null }) => {
        if (event?.currentTarget instanceof HTMLElement) {
            triggerRef.current = event.currentTarget;
        }
    }, []);
    return { triggerRef, remember };
}
