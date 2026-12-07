import { Dropdown, Header } from '@heroui/react';
import { ChannelCodeLabel } from '@/vdb/components/shared/channel-code-label.js';
import { usePermissions } from '@/vdb/hooks/use-permissions.js';
import { useChannel } from '@/vdb/hooks/use-channel.js';
import { useLocalFormat } from '@/vdb/hooks/use-local-format.js';
import { useSortedLanguages } from '@/vdb/hooks/use-sorted-languages.js';
import { useUserSettings } from '@/vdb/hooks/use-user-settings.js';
import { cn } from '@/vdb/lib/utils.js';
import { Trans, useLingui } from '@lingui/react/macro';
import { useNavigate } from '@tanstack/react-router';
import { Check, ChevronsUpDown, Languages, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ManageLanguagesDialog } from './manage-languages-dialog.js';

/**
 * Convert the channel code to initials.
 * Splits by punctuation like '-' and '_' and takes the first letter of each part
 * up to 3 parts.
 *
 * If no splits, takes the first 3 letters.
 */
function getChannelInitialsFromCode(code: string) {
    const parts = code.split(/[-_]/);
    if (parts.length > 1) {
        return parts
            .filter(part => part.length > 0)
            .slice(0, 3)
            .map(part => part[0])
            .join('');
    } else {
        return code.slice(0, 3);
    }
}

function ChannelBadge({ code, current }: Readonly<{ code: string; current?: boolean }>) {
    return (
        <span
            className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold uppercase',
                current ? 'bg-accent text-accent-foreground' : 'border border-border bg-surface',
            )}
            aria-hidden
        >
            {getChannelInitialsFromCode(code)}
        </span>
    );
}

const ADD_CHANNEL_KEY = '__add-channel';
const MANAGE_LANGUAGES_KEY = '__manage-languages';
const LANGUAGE_KEY_PREFIX = '__lang:';

/**
 * OrsunTech fork: the channel (store) switcher as the OrsunPay organization switcher — a HeroUI `Dropdown`
 * in the sidebar header (Figma C-3). One channel = one store; the content language is a submenu of the
 * current store.
 */
export function ChannelSwitcher() {
    const { t } = useLingui();
    const navigate = useNavigate();
    const { hasPermissions } = usePermissions();
    const { channels, activeChannel, setActiveChannel } = useChannel();
    const { formatLanguageName } = useLocalFormat();
    const {
        settings: { contentLanguage },
        setContentLanguage,
    } = useUserSettings();
    const [showManageLanguagesDialog, setShowManageLanguagesDialog] = useState(false);

    const sortedLanguages = useSortedLanguages(activeChannel?.availableLanguageCodes);
    const otherChannels = activeChannel ? channels.filter(ch => ch.id !== activeChannel.id) : channels;
    const canCreateChannel = hasPermissions(['CreateChannel']);

    useEffect(() => {
        if (activeChannel?.availableLanguageCodes) {
            // Ensure the current content language is a valid one for the active channel
            if (!activeChannel.availableLanguageCodes.includes(contentLanguage as any)) {
                setContentLanguage(activeChannel.defaultLanguageCode);
            }
        }
    }, [activeChannel, contentLanguage]);

    const onAction = (key: React.Key) => {
        const k = String(key);
        if (k === ADD_CHANNEL_KEY) {
            void navigate({ to: '/channels/new' });
        } else if (k === MANAGE_LANGUAGES_KEY) {
            setShowManageLanguagesDialog(true);
        } else if (k.startsWith(LANGUAGE_KEY_PREFIX)) {
            setContentLanguage(k.slice(LANGUAGE_KEY_PREFIX.length));
        } else if (k !== activeChannel?.id) {
            setActiveChannel(k);
        }
    };

    const currentCode = activeChannel?.code ?? '';

    return (
        <>
            <Dropdown>
                {/* Dropdown.Trigger is the button itself (React Aria): never nest a <Button> inside. */}
                <Dropdown.Trigger
                    className="orsun-shell__org"
                    aria-label={t`Switch channel (current: ${currentCode})`}
                >
                    <ChannelBadge code={currentCode} current />
                    <span className="min-w-0 flex-1 text-start leading-tight" data-sidebar="label">
                        <span className="block truncate text-sm font-semibold">
                            <ChannelCodeLabel code={activeChannel?.code} />
                        </span>
                        <span className="block truncate text-xs text-muted">
                            <Trans>Language: {formatLanguageName(contentLanguage)}</Trans>
                        </span>
                    </span>
                    <ChevronsUpDown className="size-4 shrink-0 text-muted" aria-hidden data-sidebar="label" />
                </Dropdown.Trigger>
                <Dropdown.Popover placement="bottom start" className="min-w-72">
                    <Dropdown.Menu aria-label={t`Channels`} onAction={onAction}>
                        <Dropdown.Section>
                            <Header>
                                <Trans>Channels</Trans>
                            </Header>
                            {activeChannel ? (
                                <Dropdown.Item id={activeChannel.id} textValue={activeChannel.code}>
                                    <ChannelBadge code={activeChannel.code} current />
                                    <span className="min-w-0 flex-1 truncate">
                                        <ChannelCodeLabel code={activeChannel.code} />
                                    </span>
                                    <Check className="size-4" aria-label={t`Current`} />
                                </Dropdown.Item>
                            ) : null}
                            {activeChannel && sortedLanguages?.length ? (
                                <Dropdown.SubmenuTrigger>
                                    <Dropdown.Item
                                        id="__content-language"
                                        textValue={t`Content language`}
                                        className="ps-4"
                                    >
                                        <Languages className="size-4 shrink-0 text-muted" aria-hidden />
                                        <span className="min-w-0 flex-1 truncate">
                                            <span className="text-muted">
                                                <Trans>Content:</Trans>
                                            </span>{' '}
                                            {formatLanguageName(contentLanguage)}
                                        </span>
                                        <Dropdown.SubmenuIndicator />
                                    </Dropdown.Item>
                                    <Dropdown.Popover className="min-w-56">
                                        <Dropdown.Menu aria-label={t`Content language`} onAction={onAction}>
                                            <Dropdown.Section>
                                                {sortedLanguages.map(({ code, label }) => (
                                                    <Dropdown.Item
                                                        key={code}
                                                        id={`${LANGUAGE_KEY_PREFIX}${code}`}
                                                        textValue={label}
                                                    >
                                                        <span className="flex h-5 min-w-9 items-center justify-center rounded border border-border px-1.5 text-xs font-medium">
                                                            {code.toUpperCase()}
                                                        </span>
                                                        <span className="min-w-0 flex-1 truncate">{label}</span>
                                                        {contentLanguage === code ? (
                                                            <Check className="size-4" aria-label={t`Active`} />
                                                        ) : null}
                                                    </Dropdown.Item>
                                                ))}
                                            </Dropdown.Section>
                                            <Dropdown.Section>
                                                <Dropdown.Item
                                                    id={MANAGE_LANGUAGES_KEY}
                                                    textValue={t`Manage Languages`}
                                                >
                                                    <Languages className="size-4" aria-hidden />
                                                    <Trans>Manage Languages</Trans>
                                                </Dropdown.Item>
                                            </Dropdown.Section>
                                        </Dropdown.Menu>
                                    </Dropdown.Popover>
                                </Dropdown.SubmenuTrigger>
                            ) : null}
                        </Dropdown.Section>
                        {otherChannels.length ? (
                            <Dropdown.Section>
                                {otherChannels.map(channel => (
                                    <Dropdown.Item key={channel.id} id={channel.id} textValue={channel.code}>
                                        <ChannelBadge code={channel.code} />
                                        <span className="min-w-0 flex-1 truncate">
                                            <ChannelCodeLabel code={channel.code} />
                                        </span>
                                    </Dropdown.Item>
                                ))}
                            </Dropdown.Section>
                        ) : null}
                        {canCreateChannel ? (
                            <Dropdown.Section>
                                <Dropdown.Item id={ADD_CHANNEL_KEY} textValue={t`Add channel`}>
                                    <Plus className="size-4" aria-hidden />
                                    <Trans>Add channel</Trans>
                                </Dropdown.Item>
                            </Dropdown.Section>
                        ) : null}
                    </Dropdown.Menu>
                </Dropdown.Popover>
            </Dropdown>
            <ManageLanguagesDialog
                open={showManageLanguagesDialog}
                onClose={() => setShowManageLanguagesDialog(false)}
            />
        </>
    );
}
