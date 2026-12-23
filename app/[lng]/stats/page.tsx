import type { Metadata } from 'next';
import { SWRConfig } from 'swr';
import { getStats } from '@/lib/stats';
import StatsPageDetails from "./statsPageDetails";

export const metadata: Metadata = {
    robots: {
        index: false,
    },
    title: "Statistiques"
};

const StatsPage: React.FC = async () => {
    const { releases, versions, vthermTotal, pluginStats, downloads_by_version } = await getStats()

    return <SWRConfig
        value={{
            fallback: {
                '/stats/ha_stats.json': {
                    versatile_thermostat: {
                        total: vthermTotal,
                        versions,
                    },
                },
                'https://api.github.com/repos/jmcollin78/versatile_thermostat/releases': releases,
                'github/assets': downloads_by_version,
            },
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
        }}
    >
        {/* The statistics are French only until translated: mark the language for /en/ and /de/ */}
        <div lang="fr">
            <StatsPageDetails pluginStats={pluginStats} vthermTotal={vthermTotal} />
        </div>
    </SWRConfig>
}

export default StatsPage;
