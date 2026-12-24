import path from 'path';
import IO from 'fs';
import type { TFunction } from 'i18next';
import { fallbackLng } from '@/app/i18n/settings';
import devices from '@/devicesdb/devices.json';
import type { DeviceDefinition } from '@/lib/devicedb';

/**
 * Server-side content of a device page, shared by the HTML page and its Markdown version.
 */

export type DeviceEntry = typeof devices[number];

/** A step of the configuration guide of a device */
export interface ConfigSection {
    title: string;
    paragraphs: string[];
    /** Ordered list of tasks */
    items: string[];
    outro?: string;
    /** Image link displayed after the paragraphs */
    badge?: { href: string, src: string, alt: string };
}

/** My Home Assistant link opening vtherm_quirks in the Marketplace of the user */
export const QUIRKS_MARKETPLACE_BADGE = {
    href: 'https://my.home-assistant.io/redirect/marketplace_repository/?owner=bontiv&repository=vtherm_quirks&category=integration',
    src: 'https://my.home-assistant.io/badges/marketplace_repository.svg',
};

/**
 * Title of a compatibility status. A supported, partial or community device that needs a quirk gets a "via a quirk" title
 * @param t translation function of the `devices` namespace
 */
export function deviceStateLabel(state: DeviceEntry['state'], t: TFunction, quirk?: DeviceDefinition['quirk']): string {
    return quirk && (state === 'supported' || state === 'partially' || state === 'community') ? t('states_quirk.' + state) : t('states.' + state);
}

/**
 * Read a markdown file from the device directory
 * @param slug Device directory in devicesdb
 * @param name File name
 * @returns File content or undefined if the file does not exist
 */
export function readSlugFile(slug: string, name: string): string | undefined {
    const filePath = path.join(process.cwd(), 'devicesdb', slug, name);
    return IO.existsSync(filePath) ? IO.readFileSync(filePath, {}).toString() : undefined
}

/** README of the device in the requested language, falling back to the English one */
export function readDeviceReadme(slug: string, lng: string): string | undefined {
    return (lng != fallbackLng ? readSlugFile(slug, `README-${lng.toUpperCase()}.md`) : undefined) ?? readSlugFile(slug, 'README.md');
}

export async function getDeviceDefinition(slug: string): Promise<DeviceDefinition> {
    return (await import(`@/devicesdb/${slug}/config.json`)).default;
}

/** Entries of devices.json sharing this slug */
export function getDeviceEntries(slug: string): DeviceEntry[] {
    return devices.filter(device => device.slug === slug);
}

/** Display name of a devices.json entry */
export function deviceName(device: DeviceEntry): string {
    return device.title ?? [device.manufacturer, device.model].filter(Boolean).join(' - ');
}

/** Distinct device slugs, in database order */
export function getDeviceSlugs(): string[] {
    return [...new Set(devices.map(device => device.slug))];
}

/**
 * Steps of the configuration guide of a device
 * @param t translation function of the `devices` namespace
 * @param quirk vtherm_quirks quirk of the device. The quirk steps are added only when defined
 */
export function deviceConfigSections(config: DeviceDefinition['config'], t: TFunction, quirk?: DeviceDefinition['quirk']): ConfigSection[] {
    /**
     * Return true if on of defined configs is present
     * @param configs
     */
    function stepNeed(configs: string[]): boolean {
        return configs.map(section => section in config).includes(true)
    }

    const sections: ConfigSection[] = [];

    sections.push({
        title: t('conf.step1.title'),
        paragraphs: [
            t('conf.step1.section'),
            ...(config.thermostat_type == 'thermostat_over_climate' ? [t('conf.step1.over_climate')] : []),
            ...(config.thermostat_type == 'thermostat_over_switch' ? [t('conf.step1.over_switch')] : []),
            ...(config.thermostat_type == 'thermostat_over_valve' ? [t('conf.step1.over_valve')] : []),
        ],
        items: [],
    });

    sections.push({
        title: t('conf.step2.title'),
        paragraphs: [t('conf.step2.section')],
        items: [
            t('conf.step2.task1'),
            t('conf.step2.task2'),
            t('conf.step2.task3'),
            ...(config.step_temperature !== undefined ? [
                t('conf.step2.no_central_main'),
                t('conf.step2.step_temperature', { step: config.step_temperature }),
            ] : []),
        ],
        outro: t('conf.finnaly'),
    });

    sections.push({
        title: t('conf.step3.title'),
        paragraphs: [t('conf.step3.section')],
        items: [
            ...(config.thermostat_type == 'thermostat_over_climate' ? [t('conf.step3.over_climate')] : []),
            ...(config.thermostat_type == 'thermostat_over_valve' ? [t('conf.step3.over_valve')] : []),
            ...(config.thermostat_type == 'thermostat_over_switch' ? [t('conf.step3.over_switch')] : []),
            ...(config.auto_regulation_mode == 'auto_regulation_valve' ? [t('conf.step3.use_regulation')] : []),
        ],
        outro: t('conf.finnaly'),
    });

    if (stepNeed(['minimal_activation_delay', 'minimal_deactivation_delay'])) {
        sections.push({
            title: t('conf.step4.title'),
            paragraphs: [t('conf.step4.section')],
            items: [
                ...(config.minimal_activation_delay ? [t('conf.step4.activation_delay', { delay: config.minimal_activation_delay })] : []),
                ...(config.minimal_deactivation_delay ? [t('conf.step4.deactivation_delay', { delay: config.minimal_deactivation_delay })] : []),
            ],
            outro: t('conf.finnaly'),
        });
    }

    // The proportional function defaults to TPI for over_switch, over_valve and valve regulation, and the TPI coefficients are then mandatory
    const valveRegulation = config.auto_regulation_mode == 'auto_regulation_valve';
    const needsTpi = valveRegulation
        || config.thermostat_type == 'thermostat_over_switch'
        || config.thermostat_type == 'thermostat_over_valve'
        || stepNeed(['minimal_activation_delay', 'minimal_deactivation_delay']);

    sections.push({
        title: t('conf.mandatory.title'),
        paragraphs: [t('conf.mandatory.section')],
        items: [
            t('conf.mandatory.main'),
            t('conf.mandatory.type'),
            t('conf.mandatory.advanced'),
            ...(needsTpi ? [t('conf.mandatory.tpi')] : []),
            ...(valveRegulation ? [t('conf.mandatory.valve_regulation')] : []),
        ],
        outro: t('conf.mandatory.outro'),
    });

    if (quirk) {
        sections.push({
            title: t('conf.quirk_install.title'),
            paragraphs: [t('conf.quirk_install.section')],
            badge: { ...QUIRKS_MARKETPLACE_BADGE, alt: t('conf.quirk_install.button') },
            items: [
                t('conf.quirk_install.task1'),
                t('conf.quirk_install.task2'),
            ],
        });

        sections.push({
            title: t('conf.quirk_select.title'),
            paragraphs: [t('conf.quirk_select.section')],
            items: [
                t('conf.quirk_select.task0'),
                t('conf.quirk_select.task1'),
                t('conf.quirk_select.task2', { quirk }),
            ],
            outro: t('conf.finnaly'),
        });
    }

    return sections;
}
