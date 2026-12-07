import { Sidebar } from '@heroui-pro/react';
import {
    NavMenuItem,
    NavMenuSection,
    NavMenuSectionPlacement,
} from '@/vdb/framework/nav-menu/nav-menu-extensions.js';
import { usePermissions } from '@/vdb/hooks/use-permissions.js';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { useRouter, useRouterState } from '@tanstack/react-router';
import * as React from 'react';

// Utility to sort items & sections by the optional `order` prop (ascending) and then alphabetically by title
function sortByOrder<T extends { order?: number; title: string }>(a: T, b: T) {
    const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
    if (orderA === orderB) {
        return a.title.localeCompare(b.title);
    }
    return orderA - orderB;
}

/**
 * Escapes special regex characters in a string to be used as a literal pattern
 */
function escapeRegexChars(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Returns a predicate telling whether a nav url is the current route (exact or prefix match).
 */
export function useIsPathActive() {
    const router = useRouter();
    const currentPath = useRouterState({ select: s => s.location.pathname });
    const basePath = router.basepath || '';
    return React.useCallback(
        (itemUrl: string) => {
            const normalizedCurrentPath = basePath
                ? currentPath.replace(new RegExp(`^${escapeRegexChars(basePath)}`), '')
                : currentPath;
            const cleanPath = normalizedCurrentPath.startsWith('/')
                ? normalizedCurrentPath
                : `/${normalizedCurrentPath}`;
            if (itemUrl === '/') {
                return cleanPath === '/' || cleanPath === '';
            }
            return cleanPath === itemUrl || cleanPath.startsWith(`${itemUrl}/`);
        },
        [currentPath, basePath],
    );
}

/**
 * Nav sections of one placement, sorted, with items the user may not see removed and empty sections dropped.
 */
export function useVisibleNavSections(
    items: Array<NavMenuSection | NavMenuItem>,
    placement: NavMenuSectionPlacement,
) {
    const { hasPermissions } = usePermissions();
    return React.useMemo(() => {
        const isItemAllowed = (item: NavMenuItem) => {
            if (!item.requiresPermission) {
                return true;
            }
            const permissions = Array.isArray(item.requiresPermission)
                ? item.requiresPermission
                : [item.requiresPermission];
            return hasPermissions(permissions);
        };
        return items
            .filter(item => item.placement === placement)
            .slice()
            .sort(sortByOrder)
            .map(section =>
                'items' in section
                    ? { ...section, items: (section.items ?? []).filter(isItemAllowed).sort(sortByOrder) }
                    : section,
            )
            .filter(section =>
                'items' in section
                    ? !!section.items && section.items.length > 0
                    : isItemAllowed(section as NavMenuItem),
            );
    }, [items, placement, hasPermissions]);
}

/**
 * Section icon; extension sections without one get their first letter, so the collapsed (icon-only) sidebar
 * never shows an empty row.
 */
function SectionIcon({ section, title }: Readonly<{ section: NavMenuSection | NavMenuItem; title: string }>) {
    return (
        <Sidebar.MenuIcon>
            {section.icon ? (
                <section.icon />
            ) : (
                <span className="orsun-shell__letter-icon" aria-hidden>
                    {title.charAt(0).toUpperCase()}
                </span>
            )}
        </Sidebar.MenuIcon>
    );
}

/**
 * OrsunTech fork: the main navigation as a HeroUI Pro `Sidebar.Menu` (a React Aria tree). Sections expand in
 * place; with the sidebar collapsed to icons, Pro shows the section as a flyout. The current item uses
 * `isCurrent` (styled solid accent in `orsun-heroui.css`, per the OrsunPay Figma).
 *
 * `idSuffix` keeps keys unique when the same menu renders twice (desktop sidebar + mobile sheet).
 */
export function NavMain({
    items,
    idSuffix = '',
}: Readonly<{ items: Array<NavMenuSection | NavMenuItem>; idSuffix?: string }>) {
    const router = useRouter();
    const { i18n } = useLingui();
    const isPathActive = useIsPathActive();
    const basePath = (router.basepath || '').replace(/\/$/, '');
    const topSections = useVisibleNavSections(items, 'top');
    const bottomSections = useVisibleNavSections(items, 'bottom');
    const href = (url: string) => `${basePath}${url}`;

    const activeSectionIds = React.useMemo(
        () =>
            [...topSections, ...bottomSections]
                .filter(s => 'items' in s && s.items?.some(i => isPathActive(i.url)))
                .map(s => `section:${s.id}${idSuffix}`),
        [topSections, bottomSections, isPathActive, idSuffix],
    );
    const [expandedKeys, setExpandedKeys] = React.useState<Set<React.Key>>(() => new Set(activeSectionIds));

    // Open the section of the current route after client-side navigation.
    React.useEffect(() => {
        setExpandedKeys(prev => {
            const missing = activeSectionIds.filter(id => !prev.has(id));
            return missing.length ? new Set([...prev, ...missing]) : prev;
        });
    }, [activeSectionIds]);

    // Pressing a section row (not only its chevron) opens or closes it, like the shadcn sidebar did.
    const toggleExpanded = (key: string) =>
        setExpandedKeys(prev => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });

    const renderSection = (section: NavMenuSection | NavMenuItem) => {
        const title = i18n.t(section.title);
        if ('url' in section) {
            return (
                <Sidebar.MenuItem
                    key={section.id}
                    id={`item:${section.id}${idSuffix}`}
                    href={href(section.url)}
                    isCurrent={isPathActive(section.url)}
                    textValue={title}
                >
                    <SectionIcon section={section} title={title} />
                    <Sidebar.MenuLabel>{title}</Sidebar.MenuLabel>
                </Sidebar.MenuItem>
            );
        }
        return (
            <Sidebar.MenuItem
                key={section.id}
                id={`section:${section.id}${idSuffix}`}
                textValue={title}
                onAction={() => toggleExpanded(`section:${section.id}${idSuffix}`)}
            >
                <SectionIcon section={section} title={title} />
                <Sidebar.MenuLabel>
                    {title}
                    <Sidebar.MenuTrigger aria-label={title}>
                        <Sidebar.MenuIndicator />
                    </Sidebar.MenuTrigger>
                </Sidebar.MenuLabel>
                <Sidebar.Submenu>
                    {section.items?.map(item => {
                        const itemTitle = i18n.t(item.title);
                        return (
                            <Sidebar.MenuItem
                                key={item.id}
                                id={`item:${section.id}/${item.id}${idSuffix}`}
                                href={href(item.url)}
                                isCurrent={isPathActive(item.url)}
                                textValue={itemTitle}
                            >
                                <SectionIcon section={item} title={itemTitle} />
                                <Sidebar.MenuLabel>{itemTitle}</Sidebar.MenuLabel>
                            </Sidebar.MenuItem>
                        );
                    })}
                </Sidebar.Submenu>
            </Sidebar.MenuItem>
        );
    };

    return (
        <>
            <Sidebar.Group>
                <Sidebar.Menu
                    aria-label={i18n.t('Navigation')}
                    expandedKeys={expandedKeys}
                    onExpandedChange={(keys: Iterable<React.Key>) => setExpandedKeys(new Set(keys))}
                    showGuideLines={false}
                >
                    {topSections.map(renderSection)}
                </Sidebar.Menu>
            </Sidebar.Group>
            {bottomSections.length ? (
                <Sidebar.Group className="mt-auto">
                    <Sidebar.GroupLabel>
                        <Trans>Administration</Trans>
                    </Sidebar.GroupLabel>
                    <Sidebar.Menu
                        aria-label={i18n.t('Administration')}
                        expandedKeys={expandedKeys}
                        onExpandedChange={(keys: Iterable<React.Key>) => setExpandedKeys(new Set(keys))}
                        showGuideLines={false}
                    >
                        {bottomSections.map(renderSection)}
                    </Sidebar.Menu>
                </Sidebar.Group>
            ) : null}
        </>
    );
}
