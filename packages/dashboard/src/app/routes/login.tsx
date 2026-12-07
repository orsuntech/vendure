import { LoginForm } from '@/vdb/components/login/login-form.js';
import { LoginBranding } from '@/vdb/components/shared/powered-by-vendure.js';
import { useAuth } from '@/vdb/hooks/use-auth.js';
import { createFileRoute, Navigate, redirect, useRouterState } from '@tanstack/react-router';
import { z } from '@/vdb/lib/zod.js';

const fallback = '/' as const;

export const Route = createFileRoute('/login')({
    validateSearch: z.object({
        redirect: z.string().optional().catch(''),
    }),
    beforeLoad: ({ context, search }) => {
        if (context.auth.isAuthenticated) {
            throw redirect({ to: search.redirect || fallback });
        }
    },
    component: LoginPage,
});

function LoginPage() {
    const auth = useAuth();
    const isLoading = useRouterState({ select: s => s.isLoading });
    const navigate = Route.useNavigate();
    const search = Route.useSearch();

    const onFormSubmit = (username: string, password: string) => {
        auth.login(username, password, () => {
            navigate({ to: search.redirect || fallback });
        });
    };

    if (auth.isAuthenticated) {
        return <Navigate to={search.redirect || fallback} />;
    }

    const isVerifying = isLoading || auth.status === 'verifying';

    return (
        <main className="orsun-auth">
            <LoginForm
                onFormSubmit={onFormSubmit}
                isVerifying={isVerifying}
                loginError={auth.authenticationError}
            />
            <LoginBranding />
        </main>
    );
}
