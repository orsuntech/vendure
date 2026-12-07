import { Kbd } from '@heroui/react';
import { Command } from '@heroui-pro/react';
import { getNavMenuConfig, NavMenuItem } from '@/vdb/framework/nav-menu/nav-menu-extensions.js';
import { useLingui as useLinguiRuntime } from '@lingui/react';
import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { ChevronRight, Search } from 'lucide-react';
import * as React from 'react';
import { useVisibleNavSections } from './nav-main.js';

interface PaletteEntry {
    id: string;
    label: string;
    url: string;
    icon?: React.ComponentType<{ className?: string }>;
}

/**
 * OrsunTech fork: ⌘K / Ctrl+K command palette (HeroUI Pro `Command`, OrsunPay Figma C-4). "Go to" lists every
 * navigation destination the administrator may open, grouped by nav section.
 */
export function CommandPalette({
    isOpen,
    onOpenChange,
}: Readonly<{ isOpen: boolean; onOpenChange: (open: boolean) => void }>) {
    const { t } = useLingui();
    const { i18n } = useLinguiRuntime();
    const navigate = useNavigate();
    const { sections } = getNavMenuConfig();
    const top = useVisibleNavSections(sections, 'top');
    const bottom = useVisibleNavSections(sections, 'bottom');

    const groups = React.useMemo(
        () =>
            [...top, ...bottom].map(section => {
                const entries: PaletteEntry[] =
                    'items' in section
                        ? (section.items ?? []).map((item: NavMenuItem) => ({
                              id: `${section.id}/${item.id}`,
                              label: i18n.t(item.title),
                              url: item.url,
                              icon: section.icon,
                          }))
                        : [
                              {
                                  id: section.id,
                                  label: i18n.t(section.title),
                                  url: (section as NavMenuItem).url,
                                  icon: section.icon,
                              },
                          ];
                return { id: section.id, heading: i18n.t(section.title), entries };
            }),
        [top, bottom, i18n],
    );
    const index = React.useMemo(
        () => new Map(groups.flatMap(g => g.entries.map(e => [e.id, e] as const))),
        [groups],
    );

    React.useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                onOpenChange(!isOpen);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [isOpen, onOpenChange]);

    return (
        <Command>
            <Command.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} variant="blur">
                <Command.Container size="md">
                    <Command.Dialog className="orsun-shell__command">
                        <Command.InputGroup>
                            <Command.InputGroup.Prefix>
                                <Search className="size-4" aria-hidden />
                            </Command.InputGroup.Prefix>
                            <Command.InputGroup.Input placeholder={t`Search pages…`} />
                            <Command.InputGroup.ClearButton />
                            <Command.InputGroup.Suffix>
                                <Kbd className="text-xs">
                                    <Kbd.Content>Esc</Kbd.Content>
                                </Kbd>
                            </Command.InputGroup.Suffix>
                        </Command.InputGroup>
                        <Command.List
                            renderEmptyState={() => (
                                <div className="p-4 text-sm text-muted">
                                    <Trans>Nothing matches.</Trans>
                                </div>
                            )}
                            onAction={(key: React.Key) => {
                                const entry = index.get(String(key));
                                onOpenChange(false);
                                if (entry) void navigate({ to: entry.url });
                            }}
                        >
                            {groups.map(group => (
                                <Command.Group key={group.id} heading={group.heading}>
                                    {group.entries.map(entry => (
                                        <Command.Item key={entry.id} id={entry.id} textValue={entry.label}>
                                            {entry.icon ? (
                                                <entry.icon className="size-4 text-muted" />
                                            ) : (
                                                <ChevronRight className="size-4 text-muted" aria-hidden />
                                            )}
                                            <span className="flex-1 truncate">{entry.label}</span>
                                        </Command.Item>
                                    ))}
                                </Command.Group>
                            ))}
                        </Command.List>
                        <Command.Footer className="justify-between [&_kbd]:h-5 [&_kbd]:text-xs">
                            <span className="flex items-center gap-2">
                                <Kbd>
                                    <Kbd.Abbr keyValue="up" />
                                </Kbd>
                                <Kbd>
                                    <Kbd.Abbr keyValue="down" />
                                </Kbd>
                                <span>
                                    <Trans>Navigate</Trans>
                                </span>
                            </span>
                            <span className="flex items-center gap-2">
                                <Kbd>
                                    <Kbd.Abbr keyValue="enter" />
                                </Kbd>
                                <span>
                                    <Trans>Open</Trans>
                                </span>
                            </span>
                        </Command.Footer>
                    </Command.Dialog>
                </Command.Container>
            </Command.Backdrop>
        </Command>
    );
}
