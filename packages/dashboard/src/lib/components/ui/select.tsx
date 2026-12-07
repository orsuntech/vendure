import { SelectAdapterContext } from '@/vdb/components/ui/overlay-context.js';
import { changeDetails, isOutsideOverlayTarget, toPlacement } from '@/vdb/components/ui/overlay-slot.js';
import { useSelectAdapter } from '@/vdb/hooks/use-overlay-context.js';
import { cn } from '@/vdb/lib/utils.js';
import { Header, Select as HeroSelect, ListBox, Separator } from '@heroui/react';
import * as React from 'react';

/**
 * OrsunTech fork: the dashboard `Select` is a HeroUI `Select` (React Aria `Select` + `ListBox`): keyboard selection,
 * typeahead, and the option list in the shared overlay stack. The Base UI API stays: `value` / `defaultValue` /
 * `onValueChange` / `items` on the root, `SelectTrigger` > `SelectValue`, `SelectContent` > `SelectItem value`, groups
 * and labels. Values keep their original type: the list uses string keys, and the adapter maps them back.
 */

type ItemsProp = Record<string, React.ReactNode> | Array<{ value: unknown; label: React.ReactNode }>;

function normalizeItems(items: ItemsProp | undefined): Record<string, React.ReactNode> | undefined {
    if (!items) {
        return undefined;
    }
    if (Array.isArray(items)) {
        return Object.fromEntries(items.map(item => [String(item.value), item.label]));
    }
    return items;
}

function toKey(value: unknown): string | null {
    return value === null || value === undefined || value === '' ? null : String(value);
}

/** Text of a node for typeahead and accessibility: strings, numbers and Lingui `<Trans>` messages. */
function textOf(node: React.ReactNode): string {
    if (node === null || node === undefined || typeof node === 'boolean') {
        return '';
    }
    if (typeof node === 'string' || typeof node === 'number') {
        return String(node);
    }
    if (Array.isArray(node)) {
        return node.map(textOf).join('');
    }
    if (React.isValidElement(node)) {
        const props = node.props as Record<string, any>;
        if (typeof props.message === 'string') {
            return props.message;
        }
        return textOf(props.children);
    }
    return '';
}

interface SelectProps {
    value?: unknown;
    defaultValue?: unknown;
    onValueChange?: (value: any, details: any) => void;
    items?: ItemsProp;
    disabled?: boolean;
    readOnly?: boolean;
    required?: boolean;
    name?: string;
    id?: string;
    open?: boolean;
    onOpenChange?: (open: boolean, details: any) => void;
    children?: React.ReactNode;
    [key: string]: any;
}

function Select({
    value,
    defaultValue,
    onValueChange,
    items,
    disabled,
    readOnly,
    required,
    name,
    id,
    open,
    onOpenChange,
    children,
}: SelectProps) {
    const isControlled = value !== undefined;
    const [uncontrolledKey, setUncontrolledKey] = React.useState<string | null>(toKey(defaultValue));
    const selectedKey = isControlled ? toKey(value) : uncontrolledKey;
    // String key → the value the caller gave the item (number, boolean, id…), filled in as items render.
    const valuesByKey = React.useRef(new Map<string, unknown>());
    const normalized = React.useMemo(() => normalizeItems(items), [items]);

    const context = React.useMemo(
        () => ({ items: normalized, selectedKey, valuesByKey: valuesByKey.current }),
        [normalized, selectedKey],
    );

    return (
        <SelectAdapterContext.Provider value={context}>
            <HeroSelect
                // `contents` keeps the trigger in the caller's layout, as the Base UI select had no wrapper element.
                className="contents"
                id={id}
                name={name}
                selectedKey={selectedKey}
                onSelectionChange={(key: React.Key | null) => {
                    const stringKey = key === null ? null : String(key);
                    if (!isControlled) {
                        setUncontrolledKey(stringKey);
                    }
                    const next =
                        stringKey === null
                            ? null
                            : valuesByKey.current.has(stringKey)
                              ? valuesByKey.current.get(stringKey)
                              : stringKey;
                    onValueChange?.(next, changeDetails('item-press'));
                }}
                isDisabled={disabled || readOnly}
                isRequired={required}
                {...(open !== undefined ? { isOpen: open } : {})}
                onOpenChange={(isOpen: boolean) => onOpenChange?.(isOpen, changeDetails())}
            >
                {children}
            </HeroSelect>
        </SelectAdapterContext.Provider>
    );
}

function SelectTrigger({
    className,
    size = 'default',
    children,
    ...props
}: Omit<React.ComponentProps<'button'>, 'children'> & {
    size?: 'sm' | 'default';
    children?: React.ReactNode;
    [key: string]: any;
}) {
    return (
        <HeroSelect.Trigger
            data-slot="select-trigger"
            data-size={size}
            className={cn(
                'flex w-fit items-center justify-between gap-1.5 whitespace-nowrap data-[size=default]:h-9 data-[size=sm]:h-8 [&_svg]:shrink-0',
                className,
            )}
            {...props}
        >
            {children}
            <HeroSelect.Indicator />
        </HeroSelect.Trigger>
    );
}

function SelectValue({
    className,
    placeholder,
    children,
    ...props
}: {
    className?: string;
    placeholder?: React.ReactNode;
    children?: React.ReactNode | ((value: any) => React.ReactNode);
    [key: string]: any;
}) {
    const { items, selectedKey, valuesByKey } = useSelectAdapter();
    return (
        <HeroSelect.Value data-slot="select-value" className={cn('line-clamp-1', className)} {...props}>
            {({
                isPlaceholder,
                defaultChildren,
            }: {
                isPlaceholder: boolean;
                defaultChildren: React.ReactNode;
            }) => {
                if (isPlaceholder || selectedKey == null) {
                    return placeholder ?? null;
                }
                if (typeof children === 'function') {
                    return children(
                        valuesByKey?.has(selectedKey) ? valuesByKey.get(selectedKey) : selectedKey,
                    );
                }
                if (children !== undefined) {
                    return children;
                }
                return items?.[selectedKey] ?? defaultChildren;
            }}
        </HeroSelect.Value>
    );
}

function SelectContent({
    className,
    children,
    side = 'bottom',
    align = 'start',
    sideOffset = 4,
    alignOffset: _alignOffset,
    alignItemWithTrigger: _alignItemWithTrigger,
    ...props
}: {
    className?: string;
    children?: React.ReactNode;
    side?: 'top' | 'bottom' | 'left' | 'right';
    align?: 'start' | 'center' | 'end';
    sideOffset?: number;
    alignOffset?: number;
    alignItemWithTrigger?: boolean;
    [key: string]: any;
}) {
    return (
        <HeroSelect.Popover
            placement={toPlacement(side, align)}
            offset={sideOffset}
            shouldCloseOnInteractOutside={isOutsideOverlayTarget}
            className={cn('min-w-(--trigger-width)', className)}
        >
            <ListBox data-slot="select-content" {...props}>
                {children}
            </ListBox>
        </HeroSelect.Popover>
    );
}

function SelectItem({
    value,
    children,
    disabled,
    label,
    className,
    ...props
}: {
    value: unknown;
    children?: React.ReactNode;
    disabled?: boolean;
    label?: string;
    className?: string;
    [key: string]: any;
}) {
    const { items, valuesByKey } = useSelectAdapter();
    const key = String(value);
    valuesByKey?.set(key, value);
    const textValue = label ?? (textOf(children) || textOf(items?.[key]) || key);
    return (
        <ListBox.Item
            id={key}
            textValue={textValue}
            isDisabled={disabled}
            data-slot="select-item"
            className={className}
            {...props}
        >
            {children}
            <ListBox.ItemIndicator />
        </ListBox.Item>
    );
}

function SelectGroup({ children, className, ...props }: { children?: React.ReactNode; className?: string }) {
    return (
        <ListBox.Section data-slot="select-group" className={className} {...props}>
            {children}
        </ListBox.Section>
    );
}

function SelectLabel({ className, ...props }: React.ComponentProps<'header'>) {
    return (
        <Header
            data-slot="select-label"
            className={cn('text-muted-foreground px-2 py-1.5 text-xs', className)}
            {...props}
        />
    );
}

function SelectSeparator({ className, ...props }: { className?: string; [key: string]: any }) {
    return <Separator data-slot="select-separator" className={cn('my-1', className)} {...props} />;
}

/** React Aria scrolls the list itself; kept for API compatibility. */
function SelectScrollUpButton(_props: { className?: string; [key: string]: any }) {
    return null;
}

function SelectScrollDownButton(_props: { className?: string; [key: string]: any }) {
    return null;
}

export {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectScrollDownButton,
    SelectScrollUpButton,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
};
