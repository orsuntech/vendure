import { Button, Card, FieldError, Input, Label, Separator, TextField } from '@heroui/react';
import { toast } from '@/vdb/components/ui/sonner.js';
import { cn } from '@/vdb/lib/utils.js';
import { z, zodResolver } from '@/vdb/lib/zod.js';
import { Trans, useLingui } from '@lingui/react/macro';
import { Eye, EyeOff } from 'lucide-react';
import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useLoginExtensions } from '../../framework/extension-api/use-login-extensions.js';
import { OrsunWordmark } from '../shared/orsun-wordmark.js';

export type LoginFormProps = Readonly<
    {
        loginError?: string;
        isVerifying?: boolean;
        onFormSubmit?: (username: string, password: string) => void;
    } & React.ComponentProps<'div'>
>;

const formSchema = z.object({
    username: z.string().min(1),
    password: z.string().min(1),
});

/**
 * OrsunTech fork: the sign-in screen as the OrsunPay auth card (orsunpay `packages/ui` AuthKit / Figma "A Auth"):
 * HeroUI `Card`, `TextField` + `Label` + `Input`, primary `Button` with a pending state. Login extensions (logo,
 * beforeForm, afterForm) keep working; the server error still goes to a toast and is also shown inline.
 */
export function LoginForm({ className, onFormSubmit, isVerifying, loginError, ...props }: LoginFormProps) {
    const loginExtensions = useLoginExtensions();
    const { t } = useLingui();
    const [passwordShown, setPasswordShown] = React.useState(false);

    React.useEffect(() => {
        if (loginError && !isVerifying) {
            toast.error(loginError);
        }
    }, [loginError, isVerifying]);

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            username: '',
            password: '',
        },
    });

    return (
        <div className={cn('orsun-auth__main', className)} {...props}>
            {loginExtensions.logo ? (
                <loginExtensions.logo.component />
            ) : (
                <OrsunWordmark className="orsun-auth__logo" />
            )}
            <Card className="orsun-auth__card">
                {loginExtensions.beforeForm ? (
                    <loginExtensions.beforeForm.component />
                ) : (
                    <Card.Header className="gap-1 p-0">
                        <Card.Title className="orsun-auth__title">
                            <Trans>Sign in</Trans>
                        </Card.Title>
                        <Card.Description className="orsun-auth__desc">
                            <Trans>One admin for every OrsunTech store</Trans>
                        </Card.Description>
                    </Card.Header>
                )}
                <Card.Content className="p-0">
                    <form
                        className="orsun-auth__form"
                        noValidate
                        // Phone keyboards add a trailing space after an email suggestion; identifiers never carry one.
                        onSubmit={form.handleSubmit(data => onFormSubmit?.(data.username.trim(), data.password))}
                    >
                        <Controller
                            control={form.control}
                            name="username"
                            render={({ field, fieldState }) => (
                                <TextField
                                    className="orsun-auth__field"
                                    name={field.name}
                                    value={field.value}
                                    onChange={field.onChange}
                                    onBlur={field.onBlur}
                                    isInvalid={fieldState.invalid}
                                    isDisabled={isVerifying}
                                    autoComplete="username"
                                >
                                    <Label>
                                        <Trans>Username or email</Trans>
                                    </Label>
                                    <Input
                                        id="field-username"
                                        ref={field.ref}
                                        autoCapitalize="none"
                                        autoCorrect="off"
                                        inputMode="email"
                                        spellCheck={false}
                                        className="w-full"
                                    />
                                    <FieldError>
                                        <Trans>Enter your username or email</Trans>
                                    </FieldError>
                                </TextField>
                            )}
                        />
                        <Controller
                            control={form.control}
                            name="password"
                            render={({ field, fieldState }) => (
                                <TextField
                                    className="orsun-auth__field"
                                    name={field.name}
                                    type={passwordShown ? 'text' : 'password'}
                                    value={field.value}
                                    onChange={field.onChange}
                                    onBlur={field.onBlur}
                                    isInvalid={fieldState.invalid}
                                    isDisabled={isVerifying}
                                    autoComplete="current-password"
                                >
                                    <Label>
                                        <Trans>Password</Trans>
                                    </Label>
                                    <div className="orsun-auth__password">
                                        <Input
                                            id="field-password"
                                            ref={field.ref}
                                            autoCapitalize="none"
                                            autoCorrect="off"
                                            spellCheck={false}
                                            className="w-full"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            isIconOnly
                                            aria-label={passwordShown ? t`Hide password` : t`Show password`}
                                            aria-pressed={passwordShown}
                                            onPress={() => setPasswordShown(s => !s)}
                                        >
                                            {passwordShown ? (
                                                <EyeOff className="size-4" aria-hidden />
                                            ) : (
                                                <Eye className="size-4" aria-hidden />
                                            )}
                                        </Button>
                                    </div>
                                    <FieldError>
                                        <Trans>Enter your password</Trans>
                                    </FieldError>
                                </TextField>
                            )}
                        />
                        {loginError && !isVerifying ? (
                            <p className="orsun-auth__error" role="alert">
                                {loginError}
                            </p>
                        ) : null}
                        <Button type="submit" variant="primary" fullWidth isPending={isVerifying}>
                            {isVerifying ? <Trans>Signing in…</Trans> : <Trans>Sign in</Trans>}
                        </Button>
                    </form>
                </Card.Content>
                {loginExtensions.afterForm ? (
                    <>
                        <Separator />
                        <loginExtensions.afterForm.component />
                    </>
                ) : null}
            </Card>
        </div>
    );
}
