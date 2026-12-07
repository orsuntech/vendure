import { Checkbox as HeroCheckbox } from '@heroui/react';
import { Checkbox as BaseCheckbox } from '@vendure-io/ui/components/ui/checkbox';
import { type ComponentProps } from 'react';

type CheckboxProps = ComponentProps<typeof BaseCheckbox>;

/**
 * OrsunTech fork: dashboard checkboxes render a HeroUI `Checkbox` (React Aria) behind the Base UI API:
 * `checked` / `onCheckedChange` / `indeterminate` / `disabled`. A null `checked` counts as unchecked.
 */
function Checkbox({
    checked,
    onCheckedChange,
    indeterminate,
    disabled,
    readOnly,
    required,
    className,
    id,
    name,
    value,
    ...rest
}: CheckboxProps) {
    const aria = rest as Record<string, unknown>;
    return (
        <HeroCheckbox
            // Opt out of slotted contexts (a React Aria table provides a `selection` checkbox slot).
            slot={null}
            id={id}
            name={name}
            value={typeof value === 'string' ? value : undefined}
            isSelected={!!checked}
            isIndeterminate={!!indeterminate}
            isDisabled={disabled}
            isReadOnly={readOnly}
            isRequired={required}
            onChange={(next: boolean) => onCheckedChange?.(next, {} as never)}
            aria-label={aria['aria-label'] as string | undefined}
            aria-labelledby={aria['aria-labelledby'] as string | undefined}
            className={typeof className === 'string' ? className : undefined}
            data-slot="checkbox"
        >
            <HeroCheckbox.Content>
                <HeroCheckbox.Control>
                    <HeroCheckbox.Indicator />
                </HeroCheckbox.Control>
            </HeroCheckbox.Content>
        </HeroCheckbox>
    );
}

export { Checkbox };
