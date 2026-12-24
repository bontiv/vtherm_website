import { BackToTop } from "@/components/ui/BackToTop";
import {
    ArrowRightIcon,
    ChevronDownIcon,
    PresentationChartLineIcon,
    PuzzlePieceIcon,
    Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { HacsInstallBadge } from "@/components/HacsInstallBadge";
import { HeroProofLine } from "@/components/HeroProofLine";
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
            {/* Hero and heating types in one grid. Desktop: text and product image side by side, heating types below.
                Mobile: one column in DOM order (text, heating types, image), so the image never pushes the heating title down. */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Hero Section: no bottom padding, the grid gap (32 px) is the only space above the heating section */}
                <section className="pt-8 pb-0 text-center lg:text-left lg:self-center lg:col-start-1 lg:row-start-1">
                    <div className="max-w-4xl mx-auto lg:mx-0 space-y-6">
                        <h1 className="mb-0">
                            Versatile Thermostat
                        </h1>
                        <HeroProofLine lng={lng} />
                        <p className="text-xl md:text-2xl text-[#52525b] dark:text-[#a1a1aa] leading-relaxed py-5">
                            {t('subtitle')}
                        </p>
                        <HacsInstallBadge className="flex w-fit mx-auto lg:inline-block lg:mx-0" />
                    </div>
                </section>

                {/* Heating types */}
                <section className="space-y-6 rounded-2xl p-6 md:p-10 bg-blue-50 dark:bg-sky-950/60 border border-blue-200 dark:border-vtherm-tertiary/60 lg:col-span-2 lg:row-start-2">
                    <div className="text-center space-y-2">
                        <h2 className="py-0">{t('heating.title')}</h2>
                        <p className="text-lg text-[#52525b] dark:text-[#a1a1aa]">{t('heating.desc')}</p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {QUICKSTART_PAGES.map(page => <HeatingTypeCard
                            flat
                            key={page.slug}
                            href={`/quick-start/${page.slug}/`}
                            icon={<HeatingIcon type={page.slug} className="w-12 h-12" />}
                            title={t(`heating.${page.key}.title`)}
                            description={t(`heating.${page.key}.desc`)}
                        />)}
                    </div>
                </section>

                {/* Hero image: a 372x136 crop of the Thermostats card of the real capture, drawn at most 372 px wide (1:1, so the 11 px source text stays about 11 px). Eager and high priority, no preload. */}
                <Image
                    src={`/img/vtherm-hero-${lng}.png`}
                    width={372}
                    height={136}
                    sizes="372px"
                    loading="eager"
                    fetchPriority="high"
                    alt={t('hero.alt')}
                    className="w-full max-w-[372px] h-auto mx-auto rounded-xl border border-vtherm-secondary/40 shadow-lg lg:col-start-2 lg:row-start-1 lg:self-center"
                />
            </div>

            {/* VTherm Dashboard */}
            <section className="grid grid-cols-1 lg:grid-cols-2 items-center gap-8">
                <div className="space-y-4 text-center lg:text-left">
                    <Squares2X2Icon className="w-14 h-14 mx-auto lg:mx-0 text-vtherm-secondary" aria-hidden="true" />
                    <h2 className="py-0">{t('dashboard.title')}</h2>
                    <p className="text-lg leading-relaxed text-[#52525b] dark:text-[#a1a1aa]">{t('dashboard.desc')}</p>
                    <LinkLocale href="/plugins/#bontiv/vtherm_dashboard" className="inline-flex items-center gap-2 text-lg pointer-coarse:min-h-11 text-(--color-link) hover:underline transition-colors">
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
                        className="inline-flex items-center gap-2 text-lg pointer-coarse:min-h-11 text-(--color-link) hover:underline transition-colors"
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
                        className="group flex gap-4 py-2 pointer-coarse:min-h-11"
                    >
                        <tool.icon className="w-8 h-8 shrink-0 text-vtherm-secondary group-hover:scale-110 transition-transform" aria-hidden="true" />
                        <span className="space-y-1">
                            <span className="flex items-center gap-2 text-lg font-medium text-vtherm-primary dark:text-vtherm-light group-hover:underline">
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
                    <summary className="cursor-pointer list-none flex items-center justify-center gap-2 text-lg pointer-coarse:min-h-11 text-(--color-link) hover:underline transition-colors">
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
