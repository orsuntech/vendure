import { Switch as HeroSwitch } from '@heroui/react';
import { Switch as BaseSwitch } from '@vendure-io/ui/components/ui/switch';
import { type ComponentProps } from 'react';

type SwitchProps = ComponentProps<typeof BaseSwitch>;

/**
 * OrsunTech fork: dashboard switches render a HeroUI `Switch` (React Aria) behind the Base UI API:
 * `checked` / `onCheckedChange` / `disabled`. A null `checked` counts as off.
 */
function Switch({ checked, onCheckedChange, disabled, readOnly, required, className, id, name, ...rest }: SwitchProps) {
    const aria = rest as Record<string, unknown>;
    return (
        <HeroSwitch
            // Opt out of slotted contexts (a React Aria table provides a `selection` checkbox slot).
            slot={null}
            id={id}
            name={name}
            isSelected={!!checked}
            isDisabled={disabled}
            isReadOnly={readOnly}
            isRequired={required}
            onChange={(next: boolean) => onCheckedChange?.(next, {} as never)}
            aria-label={aria['aria-label'] as string | undefined}
            aria-labelledby={aria['aria-labelledby'] as string | undefined}
            className={typeof className === 'string' ? className : undefined}
            data-slot="switch"
            size="sm"
        >
            <HeroSwitch.Content>
                <HeroSwitch.Control>
                    <HeroSwitch.Thumb />
                </HeroSwitch.Control>
            </HeroSwitch.Content>
        </HeroSwitch>
    );
}

export { Switch };
