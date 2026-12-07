import {
    DialogStateContext,
    MenuRadioGroupContext,
    MenuStateContext,
    PopoverStateContext,
    SelectAdapterContext,
    TooltipDelayContext,
    TooltipStateContext,
} from '@/vdb/components/ui/overlay-context.js';
import * as React from 'react';

/**
 * OrsunTech fork: readers for the overlay adapter contexts (see `components/ui/overlay-context.ts`).
 */

export function useDialogState() {
    return React.useContext(DialogStateContext);
}

export function usePopoverState() {
    return React.useContext(PopoverStateContext);
}

export function useTooltipState() {
    return React.useContext(TooltipStateContext);
}

export function useTooltipDelays() {
    return React.useContext(TooltipDelayContext);
}

export function useMenuState() {
    return React.useContext(MenuStateContext);
}

export function useSelectAdapter() {
    return React.useContext(SelectAdapterContext);
}

export function useMenuRadioGroup() {
    return React.useContext(MenuRadioGroupContext);
}
