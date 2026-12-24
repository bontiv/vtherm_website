import ListDevices from "./ListDevices";
import devices_list from '@/devicesdb/devices.json';

import { getAlternatesMetadata, getT } from "@/app/i18n";
import { Metadata } from "next";
import { opengraph_defaults } from "@/lib/opengraph";
import Semantic from "@/components/Semantic";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { breadcrumb } from "@/lib/semantic";
export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT('devices', { lng });
    const alternates = getAlternatesMetadata('/devices/', lng, { markdown: `${process.env.NEXT_PUBLIC_SITE_URL}/${lng}/devices/llms.txt` });
    return {
        title: t('title'),
        description: t('description'),
        openGraph: {
            title: t('title'),
            description: t('description'),
            type: "website",
            siteName: "Versatile Thermostat",
            url: `/${lng}/devices/`,
            ...opengraph_defaults,
        },
        alternates,
    }
}

const DevicesPage: React.FC<{ params: Promise<{ lng: string }> }> = async ({ params }) => {
    const { lng } = await params;
    const { t } = await getT('devices', { lng });
    const { t: commont } = await getT('common', { lng });
    const crumbs = [{ name: commont('menu.devices'), path: '/devices/' }];
    return <>
        <a href="#devices-results" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-background focus:px-4 focus:py-2 focus:text-link focus:underline pointer-coarse:focus:min-h-11 pointer-coarse:focus:inline-flex pointer-coarse:focus:items-center">{t('skip_results')}</a>
        <Breadcrumbs lng={lng} items={crumbs} />
        <h1 className="sr-only">{t('title')}</h1>
        <Semantic id={`devices-${lng}`} data={{
            "@context": "https://schema.org",
            "@type": "WebPage",
            inLanguage: lng,
            isPartOf: { "@id": "https://www.versatile-thermostat.org/#website" },
            url: `${process.env.NEXT_PUBLIC_SITE_URL}/${lng}/devices/`,
            name: t('title'),
            description: t('description'),
            breadcrumb: breadcrumb(lng, commont('menu.home'), crumbs),
        }} />
        <ListDevices devices={devices_list} />
    </>
}

export default DevicesPage;