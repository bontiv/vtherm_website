import { GitHubAPI, getRepoLatestReleaseDownloads, getRepoStars } from "@/lib/github";
import plugins from '@/pluginsdb/plugins.json';
import type { VTPlugin } from '@/lib/plugindb';
import type { PluginStat } from '@/app/[lng]/stats/statsPageDetails';

type HAAnalyticsEntry = { total?: number; versions?: Record<string, number> };

export type StatsData = {
    releases: Awaited<ReturnType<GitHubAPI['getReleases']>>,
    versions: Record<string, number> | undefined,
    vthermTotal: number,
    pluginStats: PluginStat[],
    downloads_by_version: Record<string, number>,
}

async function loadStats(): Promise<StatsData> {
    const githubapi = GitHubAPI.getInstance()

    const releases = (await githubapi.getReleases()).filter(x => x.prerelease == false)
    const ha_analytics = await (await (await fetch('https://analytics.home-assistant.io/custom_integrations.json')).json())
    const addons_analytics: Record<string, HAAnalyticsEntry> = await (await fetch('https://analytics.home-assistant.io/addons.json', { next: { revalidate: 3600 } })).json()

    const custom_integrations: Record<string, HAAnalyticsEntry> = ha_analytics
    const vthermTotal = custom_integrations['versatile_thermostat']?.total ?? 0

    const pluginStats: PluginStat[] = await Promise.all(
        (plugins as VTPlugin[])
            .filter((plugin): plugin is VTPlugin & { type: 'integration' | 'addon' } => plugin.type === 'integration' || plugin.type === 'addon')
            .map(async (plugin) => {
                const repoName = plugin.slug?.split('/')[1] ?? ''
                let actives = 0
                if (plugin.type === 'integration') {
                    actives = custom_integrations[plugin.ha_domain ?? repoName]?.total ?? 0
                } else {
                    const suffix = `_${repoName}`
                    actives = Object.entries(addons_analytics)
                        .filter(([key]) => key.endsWith(suffix))
                        .reduce((max, [, entry]) => Math.max(max, entry.total ?? 0), 0)
                }
                const downloads = plugin.slug ? await getRepoLatestReleaseDownloads(plugin.slug) : 0
                const stars = plugin.slug ? (await getRepoStars(plugin.slug)) ?? 0 : 0
                return {
                    name: plugin.name,
                    type: plugin.type,
                    analyticsKey: plugin.type === 'integration' ? (plugin.ha_domain ?? repoName) : undefined,
                    stars,
                    downloads,
                    actives,
                    percent: vthermTotal > 0 ? actives / vthermTotal : 0,
                }
            })
    )
    pluginStats.sort((a, b) => b.actives - a.actives)

    const downloads_by_version: Record<string, number> = {}
    for (const release of releases) {
        const assets = await githubapi.getAssets(release.id)
        if (assets && assets.length > 0)
            downloads_by_version[release.tag_name] = assets[0]?.download_count || 0
    }

    // console.log('SS Github assets:', downloads_by_version)

    return {
        releases,
        versions: ha_analytics.versatile_thermostat.versions,
        vthermTotal,
        pluginStats,
        downloads_by_version,
    }
}

let statsPromise: Promise<StatsData> | undefined

/**
 * Statistics fetched at build time (Home Assistant analytics, GitHub releases, assets, stars).
 * The promise is shared by the /fr/, /en/ and /de/ pages, so each source is fetched once per build.
 */
export function getStats(): Promise<StatsData> {
    statsPromise ??= loadStats()
    return statsPromise
}
