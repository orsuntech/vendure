import { Dialog, DialogClose, DialogTrigger } from '@/vdb/components/ui/dialog.js';
import { isOutsideOverlayTarget } from '@/vdb/components/ui/overlay-slot.js';
import { useDialogState } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { Drawer } from '@heroui/react';
import { useLingui } from '@lingui/react/macro';
import * as React from 'react';

/**
 * OrsunTech fork: the dashboard `Sheet` is a HeroUI `Drawer` (React Aria `ModalOverlay` + `Modal` + `Dialog`) sliding
 * in from `side`. Root, trigger and close parts share the dialog adapter, so the Base UI API stays as it was. Panels
 * keep the wider `sm:max-w-lg` the dashboard used for tables and badges.
 */

type DivProps = React.ComponentProps<'div'>;
type Side = 'top' | 'right' | 'bottom' | 'left';

function Sheet(props: React.ComponentProps<typeof Dialog>) {
    return <Dialog {...props} />;
}

function SheetTrigger(props: React.ComponentProps<typeof DialogTrigger>) {
    return <DialogTrigger data-slot="sheet-trigger" {...props} />;
}

function SheetClose(props: React.ComponentProps<typeof DialogClose>) {
    return <DialogClose data-slot="sheet-close" {...props} />;
}

const SIDE_CLASSES: Record<Side, string> = {
    right: 'h-full w-3/4 sm:max-w-lg rounded-none',
    left: 'h-full w-3/4 sm:max-w-lg rounded-none',
    top: 'h-auto w-full',
    bottom: 'h-auto w-full',
};

function SheetContent({
    className,
    children,
    side = 'right',
    showCloseButton = true,
    ...props
}: Omit<DivProps, 'children'> & {
    side?: Side;
    showCloseButton?: boolean;
    children?: React.ReactNode;
    [key: string]: any;
}) {
    const state = useDialogState();
    const { t } = useLingui();
    if (!state) {
        return null;
    }
    return (
        <Drawer.Backdrop
            isOpen={state.open}
            onOpenChange={(open: boolean) => state.setOpen(open, 'outside-press')}
            isDismissable={state.dismissable !== false}
            shouldCloseOnInteractOutside={isOutsideOverlayTarget}
        >
            <Drawer.Content placement={side}>
                <Drawer.Dialog
                    data-slot="sheet-content"
                    data-side={side}
                    className={cn('gap-0 p-0 text-sm', SIDE_CLASSES[side], className)}
                    {...props}
                >
                    {/* `drawer-body` keeps HeroUI's drag-to-dismiss off the content, so text selection, sliders and
                        drag-and-drop inside a sheet behave normally; the panel still closes from outside or Escape. */}
                    <div
                        data-slot="drawer-body"
                        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
                    >
                        {children}
                    </div>
                    {showCloseButton ? (
                        <Drawer.CloseTrigger
                            data-slot="sheet-close"
                            className="absolute top-4 right-4"
                            aria-label={t`Close`}
                        />
                    ) : null}
                </Drawer.Dialog>
            </Drawer.Content>
        </Drawer.Backdrop>
    );
}

function SheetHeader({ className, ...props }: DivProps) {
    return (
        <Drawer.Header
            data-slot="sheet-header"
            className={cn('flex flex-col gap-1.5 p-4', className)}
            {...props}
        />
    );
}

function SheetFooter({ className, ...props }: DivProps) {
    return (
        <Drawer.Footer
            data-slot="sheet-footer"
            className={cn('mt-auto flex flex-col gap-2 p-4', className)}
            {...props}
        />
    );
}

function SheetTitle({ className, ...props }: React.ComponentProps<'h2'>) {
    return (
        <Drawer.Heading
            data-slot="sheet-title"
            className={cn('text-foreground font-medium', className)}
            {...props}
        />
    );
}

function SheetDescription({ className, ...props }: React.ComponentProps<'p'>) {
    return (
        <p
            data-slot="sheet-description"
            className={cn('text-muted-foreground text-sm', className)}
            {...props}
        />
    );
}

export {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
};
