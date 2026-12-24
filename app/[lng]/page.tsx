import { BackToTop } from "@/components/ui/BackToTop";
import {
    ArrowRightIcon,
    ChevronDownIcon,
    PresentationChartLineIcon,
    PuzzlePieceIcon,
    Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { HacsInstallBadge } from "@/components/HacsInstallBadge";
import { LinkLocale } from "@/components/LinkLocale";
import { getAlternatesMetadata, getT } from "../i18n";
import Image from "next/image";
import { Metadata } from "next";
import { opengraph_defaults } from "@/lib/opengraph";
import Semantic from "@/components/Semantic";
import { HeatingTypeCard } from "@/components/HeatingTypeCard";
import { HeatingIcon } from "@/components/icons/HeatingIcon";
import { QUICKSTART_PAGES } from "@/lib/pages";
import { breadcrumb } from "@/lib/semantic";
import { getPressReferences, PressReference } from "@/lib/press";
import { PressReferenceCard } from "@/components/PressReferenceCard";
import { languages } from "../i18n/settings";
import "flag-icons/css/flag-icons.min.css";

/// Last stable release pattern
const stable_release = "9.3.*";

type Icon = React.ComponentType<React.SVGProps<SVGSVGElement>>;

/** Feature rows (`home.rows.<key>`), each linking to two documentation pages (`home.rows.<key>.links.<link>`) */
const FEATURE_ROWS: { key: string, links: { key: string, href: string }[] }[] = [
    { key: 'regulation', links: [
        { key: 'tpi', href: '/docs/algorithms/' },
        { key: 'safety', href: '/docs/feature-heating-failure-detection/' },
    ] },
    { key: 'comfort', links: [
        { key: 'window', href: '/docs/feature-window/' },
        { key: 'presence', href: '/docs/feature-presence/' },
    ] },
    { key: 'energy', links: [
        { key: 'power', href: '/docs/feature-power/' },
        { key: 'central', href: '/docs/feature-central-boiler/' },
    ] },
];

/** Community tools (`home.tools.<key>`) */
const TOOLS: { key: string, icon: Icon, href: string }[] = [
    { key: 'debugger', icon: PresentationChartLineIcon, href: '/debugger/' },
    { key: 'plugins', icon: PuzzlePieceIcon, href: '/plugins/' },
];

/** Flag shown for each content language of the press references */
const FLAGS: Record<string, string> = { en: 'us', fr: 'fr', de: 'de' };

export async function generateMetadata({ params }: { params: Promise<{ lng: string }> }): Promise<Metadata> {
    const { lng } = await params;
    const { t } = await getT('common', { lng });

    const alternates = getAlternatesMetadata('/', lng, { x_default: '/' });
    const title = 'Versatile Thermostat - ' + t('title');
    return {
        title: {
            absolute: title
        },
        alternates,
        openGraph: {
            title,
            url: `/${lng}/`,
            siteName: "Versatile Thermostat",
            ...opengraph_defaults,
        }
    }
}

export default async function Home({ params }: { params: Promise<{ lng: string }> }) {
    const { lng } = await params
    const { t } = await getT('home', { lng })
    const { t: common_t } = await getT('common', { lng })

    const press = getPressReferences(lng);
    const otherPress: { lang: string, references: PressReference[] }[] = languages
        .filter(lang => lang !== lng)
        .map(lang => ({ lang, references: getPressReferences(lang) }))
        .filter(group => group.references.length > 0);
    const pressCard = (reference: PressReference) => <PressReferenceCard
        key={reference.url}
        reference={reference}
        typeLabel={t(`press.types.${reference.type}`)}
        lng={lng}
    />;

    return (
        <div className="space-y-16">
            {/* Hero badges are loaded from shields.io: open the connection early (hoisted to <head>, no crossOrigin for plain <img>) */}
            <link rel="preconnect" href="https://img.shields.io" />
            <Semantic id={`home-${lng}`} data={{
                "@context": "https://schema.org",
                "@type": "WebPage",
                inLanguage: lng,
                isPartOf: { "@id": "https://www.versatile-thermostat.org/#website" },
                name: common_t('title'),
                description: common_t('description'),
                url: `${process.env.NEXT_PUBLIC_SITE_URL}/${lng}/`,
                breadcrumb: breadcrumb(lng, common_t('menu.home'), []),
            }} />
            {/* Hero Section */}
            <section className="pt-8 pb-12 text-center">
                <div className="max-w-4xl mx-auto space-y-6">
                    <h1 className="mb-0">
                        Versatile Thermostat
                    </h1>
                    <div className="flex justify-center items-center gap-x-3 gap-y-2 flex-wrap">
                        <a href="https://github.com/jmcollin78/versatile_thermostat">
                            <Image height={20} width={90} alt="GitHub Repo stars" src="https://img.shields.io/github/stars/jmcollin78/versatile_thermostat" />
                        </a>
                        <Image height={20} width={162} alt="Home Assistant install count" src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fanalytics.home-assistant.io%2Fcustom_integrations.json&query=%24.versatile_thermostat.total&style=plastic&logo=homeassistantcommunitystore&label=Current%20instances&cacheSeconds=3600" />
                        {/*<Image height={20} width={145} alt="GitHub Downloads (all assets, latest release)" src="https://img.shields.io/github/downloads/jmcollin78/versatile_thermostat/latest/total?style=plastic" />*/}
                        <Image height={20} width={108} alt="GitHub Downloads (all assets, all releases)" src="https://img.shields.io/github/downloads/jmcollin78/versatile_thermostat/total?style=plastic&cacheSeconds=3600" />
                        <Image height={20} width={95} alt="GitHub Release" src="https://img.shields.io/github/v/release/jmcollin78/versatile_thermostat?style=plastic&cacheSeconds=3600" />
                        <Image height={20} width={139} alt="GitHub Stable Release" src={`https://img.shields.io/github/v/release/jmcollin78/versatile_thermostat?filter=${stable_release}&style=plastic&label=release%40stable&color=green&cacheSeconds=3600`} />

                    </div>
                    <p className="text-xl md:text-2xl text-[#52525b] dark:text-[#a1a1aa] leading-relaxed py-5">
                        {t('subtitle')}
                    </p>
                    <HacsInstallBadge className="inline-block mx-auto" />
                </div>
            </section>

            {/* Heating types */}
            <section className="space-y-6 rounded-2xl p-6 md:p-10 bg-blue-50 dark:bg-sky-950/60 border border-blue-200 dark:border-vtherm-tertiary/60">
                <div className="text-center space-y-2">
                    <h2 className="py-0">{t('heating.title')}</h2>
                    <p className="text-lg text-[#52525b] dark:text-[#a1a1aa]">{t('heating.desc')}</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {QUICKSTART_PAGES.map(page => <HeatingTypeCard
                        key={page.slug}
                        href={`/quick-start/${page.slug}/`}
                        icon={<HeatingIcon type={page.slug} className="w-12 h-12" />}
                        title={t(`heating.${page.key}.title`)}
                        description={t(`heating.${page.key}.desc`)}
                    />)}
                </div>
            </section>

            {/* VTherm Dashboard */}
            <section className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8 rounded-2xl p-6 md:p-10 bg-vtherm-quaternary/30 dark:bg-vtherm-tertiary/30 border border-vtherm-secondary/40">
                <div className="space-y-4 text-center lg:text-left">
                    <Squares2X2Icon className="w-14 h-14 mx-auto lg:mx-0 text-vtherm-secondary" aria-hidden="true" />
                    <h2 className="py-0">{t('dashboard.title')}</h2>
                    <p className="text-lg leading-relaxed text-[#52525b] dark:text-[#a1a1aa]">{t('dashboard.desc')}</p>
                    <LinkLocale href="/plugins/#bontiv/vtherm_dashboard" className="inline-flex items-center gap-2 text-lg text-cyan-700 hover:text-cyan-500 transition-colors">
                        {t('dashboard.cta')}
                        <ArrowRightIcon className="w-4 h-4" />
                    </LinkLocale>
                </div>
                <Image src={`/img/vtherm-dashboard-${lng}.png`} width={1440} height={900} alt={t('dashboard.alt')} className="w-full h-auto rounded-xl border border-vtherm-secondary/40 shadow-lg" />
            </section>

            {/* Features Grid */}
            <section className="space-y-8">
                <div className="text-center space-y-2">
                    <h2 className="py-0">{t('main-features')}</h2>
                    <p className="text-lg text-[#52525b] dark:text-[#a1a1aa]">{t('main-features-desc')}</p>
                </div>
                <div className="space-y-8 max-w-3xl mx-auto">
                    {FEATURE_ROWS.map(row => <div key={row.key} className="space-y-3">
                        <h3 className="py-0">{t(`rows.${row.key}.title`)}</h3>
                        <p className="leading-relaxed">{t(`rows.${row.key}.desc`)}</p>
                        <p className="flex flex-wrap gap-x-6 gap-y-2">
                            {row.links.map(link => <LinkLocale
                                key={link.key}
                                href={link.href}
                                className="inline-flex items-center gap-2 pointer-coarse:min-h-11 text-(--color-link) hover:underline transition-colors"
                            >
                                {t(`rows.${row.key}.links.${link.key}`)}
                                <ArrowRightIcon className="w-4 h-4" />
                            </LinkLocale>)}
                        </p>
                    </div>)}
                </div>
                <div className="text-center">
                    <LinkLocale
                        href="/versus/"
                        className="inline-flex items-center gap-2 text-lg text-cyan-700 hover:text-cyan-500 transition-colors"
                    >
                        {t('versus-link')}
                        <ArrowRightIcon className="w-4 h-4" />
                    </LinkLocale>
                </div>
            </section>

            {/* Why and installation */}
            <section className="max-w-3xl mx-auto space-y-4">
                <h2 className="py-0">{t('why')}</h2>
                <p className="text-lg leading-relaxed">{t('why-explain')}</p>
                <h3 className="py-0">{t('easy-install')}</h3>
                <p className="text-lg leading-relaxed">{t('easy-install-explain')}</p>
                <p className="flex flex-wrap gap-x-6 gap-y-2">
                    <LinkLocale
                        href="/docs/creation/"
                        className="inline-flex items-center gap-2 pointer-coarse:min-h-11 text-(--color-link) hover:underline transition-colors"
                    >
                        {t('config-guide')}
                        <ArrowRightIcon className="w-4 h-4" />
                    </LinkLocale>
                    <LinkLocale
                        href="/docs/installation/"
                        className="inline-flex items-center gap-2 pointer-coarse:min-h-11 text-(--color-link) hover:underline transition-colors"
                    >
                        {t('install-guide')}
                        <ArrowRightIcon className="w-4 h-4" />
                    </LinkLocale>
                </p>
            </section>

            {/* Community tools */}
            <section className="space-y-6">
                <div className="text-center space-y-2">
                    <h2 className="py-0">{t('tools.title')}</h2>
                    <p className="text-lg text-[#52525b] dark:text-[#a1a1aa]">{t('tools.desc')}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                    {TOOLS.map(tool => <LinkLocale
                        key={tool.key}
                        href={tool.href}
                        className="group flex gap-4 p-5 rounded-xl bg-vtherm-quaternary/30 dark:bg-vtherm-tertiary/30 hover:shadow-lg transition-all duration-300"
                    >
                        <tool.icon className="w-8 h-8 shrink-0 text-vtherm-secondary group-hover:scale-110 transition-transform" aria-hidden="true" />
                        <span className="space-y-1">
                            <span className="flex items-center gap-2 text-lg font-medium text-vtherm-primary dark:text-vtherm-light">
                                {t(`tools.${tool.key}.title`)}
                                <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                            <span className="block leading-relaxed dark:text-vtherm-light/70">{t(`tools.${tool.key}.desc`)}</span>
                        </span>
                    </LinkLocale>)}
                </div>
            </section>

            {/* Press references */}
            {process.env.FEATURE_PRESS_REFERENCES === 'true' && <section className="space-y-6">
                <div className="text-center space-y-2">
                    <h2 className="py-0">{t('press.title')}</h2>
                    <p className="text-lg text-[#52525b] dark:text-[#a1a1aa]">{t('press.desc')}</p>
                </div>
                {press.length > 0 && <div className="grid md:grid-cols-2 gap-4 max-w-5xl mx-auto">
                    {press.map(pressCard)}
                </div>}
                {otherPress.length > 0 && <details open={press.length === 0} className="group/press max-w-5xl mx-auto">
                    <summary className="cursor-pointer list-none flex items-center justify-center gap-2 text-lg text-cyan-700 hover:text-cyan-500 transition-colors">
                        {t('press.other-languages')}
                        <ChevronDownIcon className="w-4 h-4 group-open/press:rotate-180 transition-transform" aria-hidden="true" />
                    </summary>
                    <div className="space-y-6 pt-6">
                        {otherPress.map(group => <div key={group.lang} className="space-y-3">
                            <h3 className="flex items-center gap-2 py-0">
                                <span className={`fi fi-${FLAGS[group.lang]}`} aria-hidden="true"></span>
                                {t(`press.languages.${group.lang}`)}
                            </h3>
                            <div className="grid md:grid-cols-2 gap-4">
                                {group.references.map(pressCard)}
                            </div>
                        </div>)}
                    </div>
                </details>}
            </section>}

            {/* Back to Top */}
            <div className="flex justify-center pt-8">
                <BackToTop />
            </div>
        </div>
    );
}
