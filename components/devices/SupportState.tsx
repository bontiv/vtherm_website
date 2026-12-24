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
 * @param iconOnlyFromMd from md the word is `sr-only` and the badge shrinks to a round mark with a dark-mode backing (for a list grouped by state)
 * @param quirk when set, supported and partial states read "via a quirk" (detail page)
 */
export function SupportState({ state, t, quirk, iconOnlyFromMd }: { state: DeviceEntry['state'], t: TFunction, quirk?: unknown, iconOnlyFromMd?: boolean }) {
    const Icon = STATE_ICONS[state];

    const size = iconOnlyFromMd ? 'gap-1.5 px-3 md:gap-0 md:rounded-full md:p-1' : 'gap-1.5 px-3';
    const label = deviceStateLabel(state, t, quirk);

    const badge = <span className={`badge ${state} inline-flex shrink-0 items-center rounded py-1 font-semibold ${size}`}>
        <Icon className='h-4 w-4 shrink-0' aria-hidden='true' />
        {iconOnlyFromMd ? <span className='md:sr-only'>{label}</span> : label}
    </span>;

    // The round mark sits on the photo box (white, or slate-200 in dark mode). The 40% tint alone gave 1.4 to 1.9:1
    // there in dark mode, so from md in dark mode it gets an opaque slate-900 backing (icon and disc edge both over 3:1).
    return iconOnlyFromMd ? <span className='inline-flex rounded md:rounded-full md:dark:bg-slate-900'>{badge}</span> : badge;
}
