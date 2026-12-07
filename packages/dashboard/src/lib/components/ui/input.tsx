import { Input as HeroInput } from '@heroui/react';
import * as React from 'react';

/**
 * OrsunTech fork: dashboard inputs render HeroUI `Input` (a plain React Aria `<input>`, native props and
 * `onChange(event)` unchanged, so react-hook-form `{...field}` and its dirty tracking keep working). A null value
 * renders as empty, as before.
 */
function Input({ className, type, value, ...props }: React.ComponentProps<'input'>) {
    return (
        <HeroInput
            type={type}
            data-slot="input"
            value={value === null ? '' : value}
            className={['w-full min-w-0', className].filter(Boolean).join(' ')}
            {...props}
        />
    );
}

export { Input };
