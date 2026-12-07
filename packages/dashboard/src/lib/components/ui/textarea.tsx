import { TextArea as HeroTextArea } from '@heroui/react';
import * as React from 'react';

/**
 * OrsunTech fork: dashboard textareas render HeroUI `TextArea` (a plain React Aria `<textarea>`, native props
 * unchanged). A null value renders as empty.
 */
function Textarea({ className, value, ...props }: React.ComponentProps<'textarea'>) {
    return (
        <HeroTextArea
            data-slot="textarea"
            value={value === null ? '' : value}
            className={['w-full min-h-16', className].filter(Boolean).join(' ')}
            {...props}
        />
    );
}

export { Textarea };
