import * as React from 'react';

/**
 * OrsunTech fork: state shared between the parts of the HeroUI overlay adapters (root → trigger → content). The
 * contexts live here and are read through `@/vdb/hooks/use-overlay-context.js`, so an extension that imports the parts
 * from `@vendure/dashboard` resolves the same context objects as the app.
 */

export interface OverlayState {
    open: boolean;
    setOpen: (open: boolean, reason?: string) => void;
    triggerRef: React.RefObject<HTMLElement | null>;
    rememberTrigger: (event: { currentTarget?: EventTarget | null }) => void;
    /** Dialogs only: whether pressing outside closes the dialog. */
    dismissable?: boolean;
}

export const DialogStateContext = React.createContext<OverlayState | null>(null);
export const PopoverStateContext = React.createContext<OverlayState | null>(null);
export const TooltipStateContext = React.createContext<
    (OverlayState & { delay: number; closeDelay: number; disabled?: boolean }) | null
>(null);
export const MenuStateContext = React.createContext<OverlayState | null>(null);

export interface SelectAdapterState {
    /** Base UI `items`: value → label, used as each option's text and as the trigger's label. */
    items?: Record<string, React.ReactNode>;
    /** The selected option's key (string form of its value), or null. */
    selectedKey?: string | null;
    /** Option key → the value the caller gave the option, so `onValueChange` gets back the original type. */
    valuesByKey?: Map<string, unknown>;
}

export const SelectAdapterContext = React.createContext<SelectAdapterState>({});

/** Default delays of a `TooltipProvider` (Base UI: open delay 0 inside the dashboard's provider). */
export const TooltipDelayContext = React.createContext<{ delay?: number; closeDelay?: number }>({});

export const MenuRadioGroupContext = React.createContext<{
    value?: unknown;
    onValueChange?: (value: any, details: any) => void;
}>({});
