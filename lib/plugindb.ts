import type { ComponentType, CSSProperties, SVGProps } from 'react';
import { AdjustmentsHorizontalIcon, CheckBadgeIcon, ClipboardDocumentListIcon, ComputerDesktopIcon, CubeIcon, HandThumbUpIcon, PuzzlePieceIcon, SparklesIcon, Squares2X2Icon, UserGroupIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline';

import { CATEGORY_COLORS, CATEGORY_TEXT } from '@/lib/chart-colors';

type HeroIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type VTPluginType = 'integration' | 'interface' | 'blueprint' | 'addon';
export type VTCertificationLevel = 'official' | 'recommended' | 'community';
export type VTPluginFamily = 'algorithm' | 'interface' | 'device-helper' | 'feature';

export interface VTPlugin {
    /**
     * The display name of the plugin
     */
    name: string;
    name_fr?: string;
    name_de?: string;

    /**
     * A short description of the plugin, ideally one sentence. This will be shown in the plugin card, so it should be concise and informative.
     */
    description: string;
    description_fr?: string;
    description_de?: string;

    /**
     * The type of the plugin, which determines its category and styling. This should be one of the following values:
     * - "integration": A plugin that integrates with an external service or platform.
     * - "interface": A plugin that provides a user interface component or dashboard.
     * - "blueprint": A plugin that offers a reusable blueprint or template for common use cases.
     * - "addon": A plugin that extends the functionality of another plugin or the core system.
     */
    type: VTPluginType;

    /**
     * The certification level of the plugin, which indicates its quality and reliability. This should be one of the following values:
     * - "official": A plugin that is officially supported and maintained by the VT team, meeting the highest standards of quality and security.
     * - "recommended": A plugin that is recommended by the VT team, having been reviewed and tested for good performance and reliability.
     * - "community": A plugin that is contributed by the community, which may vary in quality and maintenance status, but can still provide valuable functionality.
     */
    certification: VTCertificationLevel;

    /**
     * A unique identifier for the plugin, used in URLs and other references.
     */
    slug: string;

    /**
     * The Home Assistant domain of the integration (its manifest domain), used to look up active install statistics in Home Assistant Analytics. Only relevant for integrations; falls back to the repository name when absent.
     */
    ha_domain?: string;

    /**
     * The author or maintainer of the plugin, which can be a person or an organization. This is optional but can provide useful context and credibility for users interested in the plugin.
     */
    author?: string;


    /**
     * A URL to the plugin's download. This is optional but can help users find more information about the plugin and how to use it.
     */
    url?: string;


    /**
     * The family to which the plugin belongs, which can be used for further categorization and filtering. This is optional but can help users discover related plugins and understand the plugin's purpose and functionality better. The possible values are:
     * - "algorithm": A plugin that implements a specific algorithm or logic for the VT, such as a control strategy, a data processing method, or a machine learning model.
     * - "interface": A plugin that provides a user interface component or dashboard for the VT, such as a custom card, a settings page, or a visualization tool.
     * - "device-helper": A plugin that helps integrate a specific device or hardware with the VT, such as a smart thermostat, a sensor, or an actuator.
     * - "feature": A plugin that adds a new feature to the VT, such as a scheduler, an inhibition mechanism or a failure detection.
     */
    family?: VTPluginFamily;

    /**
     * Number of GitHub stars of the repository. Not stored in plugins.json: it is fetched at build time.
     */
    stars?: number;
}


/** Class and inline variables for badge text: the per-mode shade of a category (see CATEGORY_TEXT). */
export const BADGE_TEXT_CLASS = 'text-(--badge-text-light) dark:text-(--badge-text-dark)';
export const badgeTextVars = (key: keyof typeof CATEGORY_TEXT) => ({
    '--badge-text-light': CATEGORY_TEXT[key].light,
    '--badge-text-dark': CATEGORY_TEXT[key].dark,
}) as CSSProperties;

/** 12% tint of a #RRGGBB color, for the background of a type or family badge. */
const tint = (hex: string): string => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, 0.12)`;
};

export const typeConfig: Record<VTPluginType, { color: string, bgColor: string, icon: HeroIcon }> = {
    blueprint: {
        color: CATEGORY_COLORS.blueprint,
        bgColor: tint(CATEGORY_COLORS.blueprint),
        icon: ClipboardDocumentListIcon,
    },
    integration: {
        color: CATEGORY_COLORS.integration,
        bgColor: tint(CATEGORY_COLORS.integration),
        icon: PuzzlePieceIcon,
    },
    interface: {
        color: CATEGORY_COLORS.interface,
        bgColor: tint(CATEGORY_COLORS.interface),
        icon: Squares2X2Icon,
    },
    addon: {
        color: CATEGORY_COLORS.addon,
        bgColor: tint(CATEGORY_COLORS.addon),
        icon: CubeIcon,
    }
};

export const certConfig: Record<VTCertificationLevel, { color: string, icon: string, Icon: HeroIcon, rank: number }> = {
    official: {
        color: CATEGORY_COLORS.official,
        icon: '★',
        Icon: CheckBadgeIcon,
        rank: 0,
    },
    recommended: {
        color: CATEGORY_COLORS.recommended,
        icon: '◆',
        Icon: HandThumbUpIcon,
        rank: 1,
    },
    community: {
        color: CATEGORY_COLORS.community,
        icon: '●',
        Icon: UserGroupIcon,
        rank: 2,
    }
};

export const familyConfig: Record<VTPluginFamily, { color: string, bgColor: string, icon: HeroIcon }> = {
    algorithm: {
        color: CATEGORY_COLORS.blueprint,
        bgColor: tint(CATEGORY_COLORS.blueprint),
        icon: AdjustmentsHorizontalIcon,
    },
    interface: {
        color: CATEGORY_COLORS.interface,
        bgColor: tint(CATEGORY_COLORS.interface),
        icon: ComputerDesktopIcon,
    },
    'device-helper': {
        color: CATEGORY_COLORS.integration,
        bgColor: tint(CATEGORY_COLORS.integration),
        icon: WrenchScrewdriverIcon,
    },
    feature: {
        color: CATEGORY_COLORS.addon,
        bgColor: tint(CATEGORY_COLORS.addon),
        icon: SparklesIcon,
    }
};

/**
 * Identifier of a plugin in the URL hash: its GitHub slug ("owner/repo"), or a slugified name for plugins without repository.
 */
export const pluginAnchor = (plugin: VTPlugin): string =>
    plugin.slug ?? plugin.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
