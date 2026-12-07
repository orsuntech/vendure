import { Avatar, Button, Kbd, RouterProvider } from '@heroui/react';
import { AppLayout as ProAppLayout, Navbar, Sidebar } from '@heroui-pro/react';
import { AppSidebar } from '@/vdb/components/layout/app-sidebar.js';
import { DevModeIndicator } from '@/vdb/components/layout/dev-mode-indicator.js';
import { GeneratedBreadcrumbs } from '@/vdb/components/layout/generated-breadcrumbs.js';
import { PermissionGuard } from '@/vdb/components/shared/permission-guard.js';
import {
    DashboardToolbarItemDefinition,
    ToolbarItemPosition,
} from '@/vdb/framework/extension-api/types/toolbar.js';
import { CustomProviders } from '@/vdb/framework/extension-api/custom-providers.js';
import { getToolbarItemRegistry } from '@/vdb/framework/toolbar/toolbar-extensions.js';
import { useUserSettings } from '@/vdb/hooks/use-user-settings.js';
import { useDashboardExtensions } from '@/vdb/framework/extension-api/use-dashboard-extensions.js';
import { useDisplayLocale } from '@/vdb/hooks/use-display-locale.js';
import { Trans, useLingui } from '@lingui/react/macro';
import { Outlet, useRouter } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import React from 'react';
import { Alerts } from '../shared/alerts.js';
import { CommandPalette } from './command-palette.js';
import { useUserInitials } from './nav-user.js';
import { DevModeToolbarItemWrapper } from './toolbar-item-wrapper.js';

interface BuiltInToolbarItem {
    id: string;
    component: React.FunctionComponent;
    shouldRender?: boolean;
}

type MergedToolbarItem =
    | { type: 'builtin'; item: BuiltInToolbarItem }
    | { type: 'extension'; item: DashboardToolbarItemDefinition };

/**
 * Merges built-in toolbar items with extension items, applying position-based ordering.
 * Uses the same priority sorting as action bar items: before=1, replace=2, after=3.
 */
function mergeToolbarItems(
    builtinItems: BuiltInToolbarItem[],
    extensionItems: DashboardToolbarItemDefinition[],
): MergedToolbarItem[] {
    const result: MergedToolbarItem[] = [];

    // First, add extension items WITHOUT a position (they go first)
    const unpositionedExtensions = extensionItems.filter(ext => !ext.position);
    for (const ext of unpositionedExtensions) {
        result.push({ type: 'extension', item: ext });
    }

    // Process each built-in item and find extension items targeting it
    for (const builtinItem of builtinItems) {
        const matchingExtensions = extensionItems.filter(ext => ext.position?.itemId === builtinItem.id);

        // Sort by order priority: before=1, replace=2, after=3
        const orderPriority: Record<ToolbarItemPosition['order'], number> = {
            before: 1,
            replace: 2,
            after: 3,
        };
        const sortedExtensions = [...matchingExtensions].sort(
            (a, b) => orderPriority[a.position!.order] - orderPriority[b.position!.order],
        );

        const hasReplacement = sortedExtensions.some(ext => ext.position?.order === 'replace');

        let builtinInserted = false;
        for (const ext of sortedExtensions) {
            // Insert built-in item before the first non-"before" extension (if not replaced)
            if (!builtinInserted && !hasReplacement && ext.position?.order !== 'before') {
                result.push({ type: 'builtin', item: builtinItem });
                builtinInserted = true;
            }
            result.push({ type: 'extension', item: ext });
        }

        // If all extensions were "before" or there were no extensions, add built-in at the end
        if (!builtinInserted && !hasReplacement) {
            result.push({ type: 'builtin', item: builtinItem });
        }
    }

    return result;
}

function ToolbarItems() {
    const { settings } = useUserSettings();
    const extensionItems = Array.from(getToolbarItemRegistry().values());

    const builtinItems: BuiltInToolbarItem[] = [
        {
            id: 'dev-mode-indicator',
            component: DevModeIndicator,
            shouldRender: settings.devMode,
        },
        {
            id: 'alerts',
            component: Alerts,
        },
    ];

    const mergedItems = mergeToolbarItems(builtinItems, extensionItems);

    return (
        <>
            {mergedItems.map(merged => {
                if (merged.type === 'builtin') {
                    const { item } = merged;
                    if (item.shouldRender === false) {
                        return null;
                    }
                    const content = <item.component />;
                    if (settings.devMode) {
                        return (
                            <DevModeToolbarItemWrapper key={item.id} itemId={item.id}>
                                {content}
                            </DevModeToolbarItemWrapper>
                        );
                    }
                    return <React.Fragment key={item.id}>{content}</React.Fragment>;
                }

                const { item } = merged;
                const content = (
                    <PermissionGuard requires={item.requiresPermission ?? []}>
                        <item.component />
                    </PermissionGuard>
                );
                if (settings.devMode) {
                    return (
                        <DevModeToolbarItemWrapper key={item.id} itemId={item.id}>
                            {content}
                        </DevModeToolbarItemWrapper>
                    );
                }
                return <React.Fragment key={item.id}>{content}</React.Fragment>;
            })}
        </>
    );
}

function NavbarAvatar() {
    const initials = useUserInitials();
    return initials ? (
        <Avatar className="size-8" variant="soft">
            <Avatar.Fallback>{initials}</Avatar.Fallback>
        </Avatar>
    ) : null;
}

/**
 * OrsunTech fork: the dashboard shell on HeroUI Pro `AppLayout` + `Sidebar` + `Navbar` + `Command`, ported from
 * the OrsunPay console (ConsoleShell) and its Figma frames (C-0 default, C-2 collapsed, C-4 command palette).
 * React Aria links (sidebar items, breadcrumbs) route through TanStack Router via `RouterProvider`.
 */
export function AppLayout() {
    const router = useRouter();
    const { t } = useLingui();
    const { isRTL } = useDisplayLocale();
    const { extensionsLoaded } = useDashboardExtensions();
    const [commandOpen, setCommandOpen] = React.useState(false);
    const basePath = (router.basepath || '').replace(/\/$/, '');

    const navigate = React.useCallback(
        (href: string) => {
            const to = basePath && href.startsWith(basePath) ? href.slice(basePath.length) || '/' : href;
            void router.navigate({ to });
        },
        [router, basePath],
    );

    const navbar = (
        <Navbar maxWidth="full" className="orsun-shell__navbar">
            <Navbar.Header>
                <ProAppLayout.MenuToggle aria-label={t`Open navigation`} />
                <Sidebar.Trigger aria-label={t`Toggle sidebar`} />
                <GeneratedBreadcrumbs />
                <Navbar.Spacer />
                <Button
                    size="sm"
                    variant="outline"
                    className="orsun-shell__search"
                    onPress={() => setCommandOpen(true)}
                    aria-label={t`Search (Command K)`}
                >
                    <Search className="size-4 text-muted" aria-hidden />
                    <span className="hidden text-muted sm:inline">
                        <Trans>Search…</Trans>
                    </span>
                    <Kbd className="ms-auto hidden sm:inline-flex">
                        <Kbd.Abbr keyValue="command" />
                        <Kbd.Content>K</Kbd.Content>
                    </Kbd>
                </Button>
                <span className="orsun-shell__navbar-actions">
                    <ToolbarItems />
                </span>
                <NavbarAvatar />
            </Navbar.Header>
        </Navbar>
    );

    return (
        <RouterProvider navigate={navigate}>
            <div className="orsun-shell">
                <ProAppLayout
                    navigate={navigate}
                    scrollMode="content"
                    sidebarSide={isRTL ? 'right' : 'left'}
                    sidebar={extensionsLoaded ? <AppSidebar /> : undefined}
                    navbar={navbar}
                >
                    <div className="orsun-shell__main container mx-auto">
                        <CustomProviders location={'layout'}>
                            <Outlet />
                        </CustomProviders>
                    </div>
                </ProAppLayout>
                <CommandPalette isOpen={commandOpen} onOpenChange={setCommandOpen} />
            </div>
        </RouterProvider>
    );
}
