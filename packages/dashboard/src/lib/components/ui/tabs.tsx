import { Tabs as HeroTabs } from '@heroui/react';
import { cn } from '@/vdb/lib/utils.js';
import * as React from 'react';

/**
 * OrsunTech fork: dashboard tabs render HeroUI `Tabs` (React Aria) behind the Base UI API: `value` /
 * `defaultValue` / `onValueChange` on the root, `value` on each trigger and panel (used as the React Aria key).
 */
function Tabs({
    value,
    defaultValue,
    onValueChange,
    className,
    children,
    ...props
}: Omit<React.ComponentProps<'div'>, 'defaultValue' | 'onChange'> & {
    value?: string | number | null;
    defaultValue?: string | number | null;
    onValueChange?: (value: any, eventDetails?: any) => void;
}) {
    return (
        <HeroTabs
            data-slot="tabs"
            selectedKey={value === undefined ? undefined : (value ?? null)}
            defaultSelectedKey={defaultValue ?? undefined}
            onSelectionChange={(key: React.Key) => onValueChange?.(key)}
            className={cn('flex flex-col gap-2', className)}
            {...props}
        >
            {children}
        </HeroTabs>
    );
}

function TabsList({ className, children, ...props }: React.ComponentProps<'div'> & { variant?: string }) {
    const { variant: _variant, ...rest } = props as typeof props & { variant?: string };
    return (
        <HeroTabs.ListContainer data-slot="tabs-list-container">
            <HeroTabs.List data-slot="tabs-list" className={className} {...rest}>
                {children}
            </HeroTabs.List>
        </HeroTabs.ListContainer>
    );
}

function TabsTrigger({
    value,
    disabled,
    className,
    children,
    ...props
}: Omit<React.ComponentProps<'button'>, 'value'> & { value: string | number }) {
    return (
        <HeroTabs.Tab
            data-slot="tabs-trigger"
            id={value}
            isDisabled={disabled}
            className={cn('gap-1.5 whitespace-nowrap [&_svg]:size-4', typeof className === 'string' ? className : undefined)}
            {...(props as Record<string, unknown>)}
        >
            {children}
            <HeroTabs.Indicator />
        </HeroTabs.Tab>
    );
}

function TabsContent({
    value,
    className,
    keepMounted,
    ...props
}: Omit<React.ComponentProps<'div'>, 'value'> & { value: string | number; keepMounted?: boolean }) {
    return (
        <HeroTabs.Panel
            data-slot="tabs-content"
            id={value}
            shouldForceMount={keepMounted}
            className={cn('flex-1 outline-none', typeof className === 'string' ? className : undefined)}
            {...(props as Record<string, unknown>)}
        />
    );
}

export { Tabs, TabsContent, TabsList, TabsTrigger };
export { tabsListVariants } from '@vendure-io/ui/components/ui/tabs';
