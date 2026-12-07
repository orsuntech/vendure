import { cn } from '@/vdb/lib/utils.js';
import * as React from 'react';

/**
 * OrsunTech fork: the OrsunTech wordmark (yellow "O" mark + name), shared by the sidebar header and the login screen.
 */
export function OrsunWordmark({ className, ...props }: Readonly<React.ComponentProps<'span'>>) {
    return (
        <span className={cn('orsun-shell__wordmark', className)} {...props}>
            <span className="orsun-shell__mark" aria-hidden>
                O
            </span>
            <span className="orsun-shell__name">OrsunTech</span>
        </span>
    );
}
