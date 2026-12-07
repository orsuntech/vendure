import { Button } from '@/vdb/components/ui/button.js';
import { Dialog, DialogTrigger } from '@/vdb/components/ui/dialog.js';
import { renderSlot, SlotRender } from '@/vdb/components/ui/overlay-slot.js';
import { useDialogState } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { AlertDialog as HeroAlertDialog } from '@heroui/react';
import * as React from 'react';

/**
 * OrsunTech fork: the dashboard `AlertDialog` is a HeroUI `AlertDialog` (React Aria `ModalOverlay` + `Dialog` with
 * `role="alertdialog"`, not dismissed by pressing outside or Escape). The Base UI API stays as it was.
 */

type DivProps = React.ComponentProps<'div'>;

function AlertDialog(props: React.ComponentProps<typeof Dialog>) {
    // Like Base UI's alert dialog, pressing outside never closes it.
    return <Dialog {...props} disablePointerDismissal />;
}

function AlertDialogTrigger(props: React.ComponentProps<typeof DialogTrigger>) {
    return <DialogTrigger data-slot="alert-dialog-trigger" {...props} />;
}

function AlertDialogPortal({ children }: { children?: React.ReactNode; [key: string]: any }) {
    return <>{children}</>;
}

function AlertDialogOverlay(_props: { className?: string; [key: string]: any }) {
    return null;
}

function AlertDialogContent({
    className,
    size = 'default',
    children,
    ...props
}: Omit<DivProps, 'children'> & { size?: 'default' | 'sm'; children?: React.ReactNode; [key: string]: any }) {
    const state = useDialogState();
    if (!state) {
        return null;
    }
    return (
        <HeroAlertDialog.Backdrop
            isOpen={state.open}
            onOpenChange={(open: boolean) => state.setOpen(open, 'escape-key')}
        >
            <HeroAlertDialog.Container size={size === 'sm' ? 'sm' : 'lg'} className="sm:w-full">
                <HeroAlertDialog.Dialog
                    data-slot="alert-dialog-content"
                    data-size={size}
                    className={cn('group/alert-dialog-content gap-6', className)}
                    {...props}
                >
                    {children}
                </HeroAlertDialog.Dialog>
            </HeroAlertDialog.Container>
        </HeroAlertDialog.Backdrop>
    );
}

function AlertDialogHeader({ className, ...props }: DivProps) {
    return (
        <HeroAlertDialog.Header
            data-slot="alert-dialog-header"
            className={cn('flex flex-col gap-1.5 text-left', className)}
            {...props}
        />
    );
}

function AlertDialogFooter({ className, ...props }: DivProps) {
    return (
        <HeroAlertDialog.Footer
            data-slot="alert-dialog-footer"
            className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)}
            {...props}
        />
    );
}

function AlertDialogMedia({ className, ...props }: DivProps) {
    return <HeroAlertDialog.Icon data-slot="alert-dialog-media" className={className} {...props} />;
}

function AlertDialogTitle({ className, ...props }: React.ComponentProps<'h2'>) {
    return (
        <HeroAlertDialog.Heading
            data-slot="alert-dialog-title"
            className={cn('font-heading', className)}
            {...props}
        />
    );
}

function AlertDialogDescription({ className, ...props }: React.ComponentProps<'p'>) {
    return (
        <p
            data-slot="alert-dialog-description"
            className={cn(
                'text-muted-foreground *:[a]:hover:text-foreground text-sm text-balance md:text-pretty *:[a]:underline *:[a]:underline-offset-3',
                className,
            )}
            {...props}
        />
    );
}

/** As in Base UI, the action is a plain button: the caller closes the dialog when its work is done. */
function AlertDialogAction({ className, ...props }: React.ComponentProps<typeof Button>) {
    return <Button data-slot="alert-dialog-action" className={className} {...props} />;
}

function AlertDialogCancel({
    className,
    variant = 'outline',
    size = 'default',
    render,
    children,
    onClick,
    ...props
}: Omit<React.ComponentProps<typeof Button>, 'render'> & { render?: SlotRender; [key: string]: any }) {
    const state = useDialogState();
    return renderSlot(
        render ?? <Button variant={variant} size={size} />,
        {
            'data-slot': 'alert-dialog-cancel',
            className,
            ...props,
            onClick: (event: React.MouseEvent<any>) => {
                (onClick as ((event: React.MouseEvent<any>) => void) | undefined)?.(event);
                if (!event?.defaultPrevented) {
                    state?.setOpen(false, 'close-press');
                }
            },
        },
        children,
    );
}

export {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogOverlay,
    AlertDialogPortal,
    AlertDialogTitle,
    AlertDialogTrigger,
};
