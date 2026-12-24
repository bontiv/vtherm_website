import type { ComponentType, SVGProps } from 'react';
import type { TFunction } from 'i18next';
import { CheckCircleIcon, ExclamationTriangleIcon, UserGroupIcon, XCircleIcon } from '@heroicons/react/16/solid';
import { deviceStateLabel } from '@/lib/devices-list';
import type { DeviceEntry } from '@/lib/devicecontent'; // type only: erased, so no Node import reaches the client
import '@/app/[lng]/devices/state-color.css';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** One icon per state. The shapes differ, so the state does not rely on color alone (WCAG 1.4.1). */
export const STATE_ICONS: Record<DeviceEntry['state'], Icon> = {
    supported: CheckCircleIcon,
    community: UserGroupIcon,
    partially: ExclamationTriangleIcon,
    unsupported: XCircleIcon,
};

/**
 * Support state of a device: an icon (hidden from assistive technology) and the translated word.
 * The color comes from the `badge` and state classes of `state-color.css`; this is the only place that names them.
 * @param state support state of the device
 * @param t translation function of the `devices` namespace
 * @param quirk when set, supported and partial states read "via a quirk" (detail page)
 */
export function SupportState({ state, t, quirk }: { state: DeviceEntry['state'], t: TFunction, quirk?: unknown }) {
    const Icon = STATE_ICONS[state];

    return <span className={`badge ${state} inline-flex shrink-0 items-center gap-1.5 rounded px-3 py-1 font-semibold`}>
        <Icon className='h-4 w-4 shrink-0' aria-hidden='true' />
        {deviceStateLabel(state, t, quirk)}
    </span>;
}
