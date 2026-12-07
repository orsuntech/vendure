import { Avatar, Dropdown, Header } from '@heroui/react';
import { useAuth } from '@/vdb/hooks/use-auth.js';
import { useDisplayLocale } from '@/vdb/hooks/use-display-locale.js';
import { useUserSettings } from '@/vdb/hooks/use-user-settings.js';
import { Theme } from '@/vdb/providers/theme-provider.js';
import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { Check, ChevronsUpDown, Code, Globe, LogOut, Monitor, Moon, Sun, User } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Dialog } from '../ui/dialog.js';
import { LanguageDialog } from './language-dialog.js';

const THEME_PREFIX = '__theme:';
const DEV_MODE_PREFIX = '__dev:';

/**
 * Initials of the active administrator, for the avatar.
 */
export function useUserInitials() {
    const { user } = useAuth();
    return useMemo(
        () => ((user?.firstName?.charAt(0) ?? '') + (user?.lastName?.charAt(0) ?? '')).toUpperCase(),
        [user],
    );
}

/**
 * OrsunTech fork: the account block at the bottom of the sidebar (OrsunPay Figma C-0): HeroUI `Avatar` and a
 * `Dropdown` with profile, interface language, theme, dev mode and sign out.
 */
export function NavUser() {
    const { t } = useLingui();
    const router = useRouter();
    const navigate = useNavigate();
    const { humanReadableLanguage } = useDisplayLocale();
    const { user, ...auth } = useAuth();
    const { settings, setTheme, setDevMode } = useUserSettings();
    const [languageOpen, setLanguageOpen] = useState(false);
    const initials = useUserInitials();

    if (!user) {
        return null;
    }
    const isDevMode = (import.meta as any).env?.MODE === 'development';

    const handleLogout = () => {
        auth.logout().then(() => {
            router.invalidate().finally(() => {
                void navigate({ to: '/login' });
            });
        });
    };

    const onAction = (key: React.Key) => {
        const k = String(key);
        if (k === 'profile') void navigate({ to: '/profile' });
        else if (k === 'language') setLanguageOpen(true);
        else if (k === 'logout') handleLogout();
        else if (k.startsWith(THEME_PREFIX)) setTheme(k.slice(THEME_PREFIX.length) as Theme);
        else if (k.startsWith(DEV_MODE_PREFIX)) setDevMode(k.slice(DEV_MODE_PREFIX.length) === 'true');
    };

    const themes: Array<{ id: Theme; label: string; icon: typeof Sun }> = [
        { id: 'light', label: t({ message: 'Light', context: 'theme' }), icon: Sun },
        { id: 'dark', label: t({ message: 'Dark', context: 'theme' }), icon: Moon },
        { id: 'system', label: t({ message: 'System', context: 'theme' }), icon: Monitor },
    ];

    return (
        <>
            <Dropdown>
                <Dropdown.Trigger
                    className="orsun-shell__user"
                    aria-label={t`Account menu for ${user.firstName} ${user.lastName}`}
                >
                    <Avatar className="size-8 shrink-0" variant="soft">
                        <Avatar.Fallback>{initials}</Avatar.Fallback>
                    </Avatar>
                    <span className="min-w-0 flex-1 text-start leading-tight" data-sidebar="label">
                        <span className="block truncate text-sm font-medium">
                            {user.firstName} {user.lastName}
                        </span>
                        <span className="block truncate text-xs text-muted">{user.emailAddress}</span>
                    </span>
                    <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden data-sidebar="label" />
                </Dropdown.Trigger>
                <Dropdown.Popover placement="top start" className="min-w-60">
                    <Dropdown.Menu aria-label={t`Account`} onAction={onAction}>
                        <Dropdown.Section>
                            <Header>
                                <span className="block truncate text-sm font-medium text-foreground">
                                    {user.firstName} {user.lastName}
                                </span>
                                <span className="block truncate text-xs font-normal">{user.emailAddress}</span>
                            </Header>
                            <Dropdown.Item id="profile" textValue={t`Profile`}>
                                <User className="size-4" aria-hidden />
                                <Trans>Profile</Trans>
                            </Dropdown.Item>
                            <Dropdown.Item id="language" textValue={t`Language`}>
                                <Globe className="size-4" aria-hidden />
                                <span className="flex-1">
                                    <Trans>Language</Trans>
                                </span>
                                <span className="text-xs text-muted">{humanReadableLanguage}</span>
                            </Dropdown.Item>
                            <Dropdown.SubmenuTrigger>
                                <Dropdown.Item id="theme" textValue={t`Theme`}>
                                    <Sun className="size-4" aria-hidden />
                                    <span className="flex-1">
                                        <Trans>Theme</Trans>
                                    </span>
                                    <Dropdown.SubmenuIndicator />
                                </Dropdown.Item>
                                <Dropdown.Popover className="min-w-44">
                                    <Dropdown.Menu aria-label={t`Theme`} onAction={onAction}>
                                        {themes.map(theme => (
                                            <Dropdown.Item
                                                key={theme.id}
                                                id={`${THEME_PREFIX}${theme.id}`}
                                                textValue={theme.label}
                                            >
                                                <theme.icon className="size-4" aria-hidden />
                                                <span className="flex-1">{theme.label}</span>
                                                {settings.theme === theme.id ? (
                                                    <Check className="size-4" aria-hidden />
                                                ) : null}
                                            </Dropdown.Item>
                                        ))}
                                    </Dropdown.Menu>
                                </Dropdown.Popover>
                            </Dropdown.SubmenuTrigger>
                            {isDevMode ? (
                                <Dropdown.SubmenuTrigger>
                                    <Dropdown.Item id="dev-mode" textValue={t`Dev Mode`}>
                                        <Code className="size-4" aria-hidden />
                                        <span className="flex-1">
                                            <Trans>Dev Mode</Trans>
                                        </span>
                                        <Dropdown.SubmenuIndicator />
                                    </Dropdown.Item>
                                    <Dropdown.Popover className="min-w-44">
                                        <Dropdown.Menu aria-label={t`Dev Mode`} onAction={onAction}>
                                            <Dropdown.Item id={`${DEV_MODE_PREFIX}true`} textValue={t`Enabled`}>
                                                <span className="flex-1">
                                                    <Trans>Enabled</Trans>
                                                </span>
                                                {settings.devMode ? <Check className="size-4" aria-hidden /> : null}
                                            </Dropdown.Item>
                                            <Dropdown.Item
                                                id={`${DEV_MODE_PREFIX}false`}
                                                textValue={t`Disabled`}
                                            >
                                                <span className="flex-1">
                                                    <Trans>Disabled</Trans>
                                                </span>
                                                {settings.devMode ? null : <Check className="size-4" aria-hidden />}
                                            </Dropdown.Item>
                                        </Dropdown.Menu>
                                    </Dropdown.Popover>
                                </Dropdown.SubmenuTrigger>
                            ) : null}
                        </Dropdown.Section>
                        <Dropdown.Section>
                            <Dropdown.Item id="logout" textValue={t`Log out`} variant="danger">
                                <LogOut className="size-4" aria-hidden />
                                <Trans>Log out</Trans>
                            </Dropdown.Item>
                        </Dropdown.Section>
                    </Dropdown.Menu>
                </Dropdown.Popover>
            </Dropdown>
            <Dialog open={languageOpen} onOpenChange={setLanguageOpen}>
                <LanguageDialog />
            </Dialog>
        </>
    );
}
