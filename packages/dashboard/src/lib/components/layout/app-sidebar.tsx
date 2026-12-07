import { Sidebar } from '@heroui-pro/react';
import { NavMain } from '@/vdb/components/layout/nav-main.js';
import { NavUser } from '@/vdb/components/layout/nav-user.js';
import { getNavMenuConfig } from '@/vdb/framework/nav-menu/nav-menu-extensions.js';
import * as React from 'react';
import { ChannelSwitcher } from './channel-switcher.js';
import { OrsunWordmark } from '../shared/orsun-wordmark.js';

/**
 * OrsunTech fork: admin wordmark in the sidebar header. One admin for every store, so it carries the group
 * name, not a store brand; the store is the channel switcher right below it.
 */
export function ShellWordmark() {
    return <OrsunWordmark data-sidebar="label" />;
}

function SidebarParts({ idSuffix }: Readonly<{ idSuffix: string }>) {
    const { sections } = getNavMenuConfig();
    return (
        <>
            <Sidebar.Header className="gap-3">
                <div className="flex items-center gap-2 px-2 pt-1">
                    <ShellWordmark />
                </div>
                <ChannelSwitcher />
            </Sidebar.Header>
            <Sidebar.Content className="flex flex-col">
                <NavMain items={sections} idSuffix={idSuffix} />
            </Sidebar.Content>
            <Sidebar.Footer>
                <NavUser />
            </Sidebar.Footer>
        </>
    );
}

/**
 * OrsunTech fork: the dashboard sidebar on HeroUI Pro `Sidebar` (desktop, collapsible to icons) and
 * `Sidebar.Mobile` (sheet), rendered inside Pro `AppLayout` (see app-layout.tsx). Layout per the OrsunPay
 * merchant cabinet (Figma C-0): wordmark, store switcher, navigation, account block at the bottom.
 */
export function AppSidebar() {
    return (
        <>
            <Sidebar className="orsun-shell__sidebar">
                <SidebarParts idSuffix="" />
                <Sidebar.Rail />
            </Sidebar>
            <Sidebar.Mobile>
                <SidebarParts idSuffix="-m" />
            </Sidebar.Mobile>
        </>
    );
}
