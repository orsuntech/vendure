import { Button } from '@/vdb/components/ui/button.js';
import { DialogStateContext } from '@/vdb/components/ui/overlay-context.js';
import {
    isOutsideOverlayTarget,
    mergeRefs,
    renderSlot,
    SlotRender,
    useControllableOpen,
    useTriggerElement,
} from '@/vdb/components/ui/overlay-slot.js';
import { useDialogState } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { Modal } from '@heroui/react';
import { Trans, useLingui } from '@lingui/react/macro';
import * as React from 'react';

/**
 * OrsunTech fork: the dashboard `Dialog` is a HeroUI `Modal` (React Aria `ModalOverlay` + `Dialog`). The Base UI API
 * stays: `open` / `onOpenChange` / `defaultOpen` on the root, `render={<Button />}` on the trigger and close parts,
 * `showCloseButton` on the content and footer. Every call site, extensions included, gets the HeroUI modal.
 */

type DivProps = React.ComponentProps<'div'>;

interface DialogProps {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean, details: any) => void;
    /** Base UI: when true, pressing outside does not close the dialog. */
    disablePointerDismissal?: boolean;
    modal?: boolean | 'trap-focus';
    children?: React.ReactNode;
    [key: string]: any;
}

function Dialog({ open, defaultOpen, onOpenChange, disablePointerDismissal, children }: DialogProps) {
    const [isOpen, setOpen] = useControllableOpen({ open, defaultOpen, onOpenChange });
    const { triggerRef, remember } = useTriggerElement();
    const value = React.useMemo(
        () => ({
            open: isOpen,
            setOpen,
            triggerRef,
            rememberTrigger: remember,
            dismissable: !disablePointerDismissal,
        }),
        [isOpen, setOpen, triggerRef, remember, disablePointerDismissal],
    );
    return <DialogStateContext.Provider value={value}>{children}</DialogStateContext.Provider>;
}

interface TriggerProps {
    render?: SlotRender;
    nativeButton?: boolean;
    children?: React.ReactNode;
    onClick?: (event: React.MouseEvent<any>) => void;
    ref?: React.Ref<any>;
    [key: string]: any;
}

function DialogTrigger({
    render,
    nativeButton: _nativeButton,
    children,
    onClick,
    ref,
    ...props
}: TriggerProps) {
    const state = useDialogState();
    return renderSlot(
        render,
        {
            'data-slot': 'dialog-trigger',
            'aria-haspopup': 'dialog',
            'aria-expanded': state?.open ?? false,
            ...props,
            ref: mergeRefs(ref, state?.triggerRef),
            onClick: (event: React.MouseEvent<any>) => {
                onClick?.(event);
                if (event?.defaultPrevented) {
                    return;
                }
                state?.rememberTrigger(event);
                state?.setOpen(true, 'trigger-press');
            },
        },
        children,
        { open: state?.open },
    );
}

function DialogClose({ render, nativeButton: _nativeButton, children, onClick, ...props }: TriggerProps) {
    const state = useDialogState();
    return renderSlot(
        render,
        {
            'data-slot': 'dialog-close',
            ...props,
            onClick: (event: React.MouseEvent<any>) => {
                onClick?.(event);
                if (!event?.defaultPrevented) {
                    state?.setOpen(false, 'close-press');
                }
            },
        },
        children,
    );
}

/** Kept for API compatibility: the HeroUI modal portals and draws its own backdrop. */
function DialogPortal({ children }: { children?: React.ReactNode; [key: string]: any }) {
    return <>{children}</>;
}

function DialogOverlay(_props: { className?: string; [key: string]: any }) {
    return null;
}

interface DialogContentProps extends Omit<DivProps, 'children'> {
    children?: React.ReactNode;
    showCloseButton?: boolean;
    initialFocus?: unknown;
    finalFocus?: unknown;
    [key: string]: any;
}

function DialogContent({
    className,
    children,
    showCloseButton = true,
    initialFocus: _initialFocus,
    finalFocus: _finalFocus,
    ...props
}: DialogContentProps) {
    const state = useDialogState();
    const { t } = useLingui();
    if (!state) {
        return null;
    }
    return (
        <Modal.Backdrop
            isOpen={state.open}
            onOpenChange={(open: boolean) => state.setOpen(open, 'outside-press')}
            isDismissable={state.dismissable !== false}
            shouldCloseOnInteractOutside={isOutsideOverlayTarget}
        >
            {/* Full-width container so the dialog keeps its max width (not its content's width); the backdrop
                scrolls for tall dialogs, as the Base UI popup let the page grow. */}
            <Modal.Container size="md" scroll="outside" className="sm:w-full">
                <Modal.Dialog
                    data-slot="dialog-content"
                    className={cn('gap-6 text-sm', className)}
                    {...props}
                >
                    {children}
                    {showCloseButton ? (
                        <Modal.CloseTrigger
                            data-slot="dialog-close"
                            className="absolute top-4 right-4"
                            aria-label={t`Close`}
                        />
                    ) : null}
                </Modal.Dialog>
            </Modal.Container>
        </Modal.Backdrop>
    );
}

function DialogHeader({ className, ...props }: DivProps) {
    return (
        <Modal.Header data-slot="dialog-header" className={cn('flex flex-col gap-2', className)} {...props} />
    );
}

function DialogFooter({
    className,
    showCloseButton = false,
    children,
    ...props
}: DivProps & { showCloseButton?: boolean }) {
    return (
        <Modal.Footer
            data-slot="dialog-footer"
            className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
            {...props}
        >
            {children}
            {showCloseButton ? <DialogFooterClose /> : null}
        </Modal.Footer>
    );
}

function DialogFooterClose() {
    const state = useDialogState();
    return (
        <Button variant="outline" onClick={() => state?.setOpen(false, 'close-press')}>
            <Trans>Close</Trans>
        </Button>
    );
}

function DialogTitle({ className, ...props }: React.ComponentProps<'h2'>) {
    // `Modal.Heading` is the React Aria heading in the dialog's title slot: it names the dialog for screen readers.
    return <Modal.Heading data-slot="dialog-title" className={cn('font-heading', className)} {...props} />;
}

function DialogDescription({ className, ...props }: React.ComponentProps<'p'>) {
    return (
        <p
            data-slot="dialog-description"
            className={cn(
                'text-muted-foreground *:[a]:hover:text-foreground text-sm *:[a]:underline *:[a]:underline-offset-3',
                className,
            )}
            {...props}
        />
    );
}

export {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
    DialogTrigger,
};
