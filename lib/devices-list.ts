import type { TFunction } from 'i18next';

export const DEVICE_STATES = ['supported', 'community', 'partially', 'unsupported'] as const;
export type DeviceState = typeof DEVICE_STATES[number];

type WithState = { state: string };
type WithManufacturer = { manufacturer: string };

/** React key of a device tile. A slug can be shared (several devices point to one page), so the manufacturer and model are part of it. */
export const deviceKey = (d: { slug: string, manufacturer: string, model: string }): string => `${d.slug}|${d.manufacturer}|${d.model}`;

/** Groups devices by state in the fixed order. Keeps the input order inside each group (no sorting). */
export function groupByState<T extends WithState>(devices: T[]): { state: DeviceState, devices: T[] }[] {
    return DEVICE_STATES.map(state => ({ state, devices: devices.filter(d => d.state === state) }));
}

/** Number of devices per state, 0 for a state without device. */
export function countByState(devices: WithState[]): Record<DeviceState, number> {
    return Object.fromEntries(
        DEVICE_STATES.map(state => [state, devices.filter(d => d.state === state).length]),
    ) as Record<DeviceState, number>;
}

/**
 * Brands with at least `min` devices, case-insensitive (Moes and MOES are one brand), most devices first
 * then a to z. The label is the first spelling met in the input.
 */
export function brandChips(devices: WithManufacturer[], min = 3): { brand: string, count: number }[] {
    const brands = new Map<string, { brand: string, count: number }>();
    for (const { manufacturer } of devices) {
        const key = manufacturer.trim().toLowerCase();
        const entry = brands.get(key);
        if (entry) entry.count++;
        else brands.set(key, { brand: manufacturer.trim(), count: 1 });
    }
    return [...brands.values()]
        .filter(b => b.count >= min)
        .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand, 'en', { sensitivity: 'base' }));
}

/**
 * Title of a compatibility status. A supported, partial or community device that needs a quirk gets a "via a quirk" title
 * @param t translation function of the `devices` namespace
 */
export function deviceStateLabel(state: string, t: TFunction, quirk?: unknown): string {
    return quirk && (state === 'supported' || state === 'partially' || state === 'community') ? t('states_quirk.' + state) : t('states.' + state);
}
