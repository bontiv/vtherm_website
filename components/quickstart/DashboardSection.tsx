import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { getT } from "@/app/i18n";
import { HacsInstallBadge } from "@/components/HacsInstallBadge";
import { LinkLocale } from "@/components/LinkLocale";
import { Callout } from "@/components/ui/Callout";

/** Quick-start section explaining how to install the VTherm Dashboard plugin (`quickstart.common.dashboard`) */
export async function DashboardSection({ lng }: { lng: string }) {
    const { t } = await getT('quickstart', { lng, keyPrefix: 'common.dashboard' });
    const steps = [0, 1, 2].map(i => ({
        title: '',
        text: t(`steps.${i}`),
        action: i === 0 ? <HacsInstallBadge className="inline-block" owner="bontiv" repository="vtherm_dashboard" /> : undefined,
    }));

    return <Callout as="section" id="dashboard" tone="info" size="section">
        <h2 className="py-0">{t('title')}</h2>
        <p className="text-lg leading-relaxed">{t('desc')}</p>
        <ol className="space-y-4 list-decimal pl-6">
            {steps.map((step, i) => <li key={i} className="leading-relaxed">
                {step.text}
                {step.action && <div className="mt-3">{step.action}</div>}
            </li>)}
        </ol>
        <LinkLocale href="/plugins/#bontiv/vtherm_dashboard" className="inline-flex items-center gap-2 pointer-coarse:min-h-11 text-link hover:text-foreground transition-colors">
            {t('more')}
            <ArrowRightIcon className="w-4 h-4" />
        </LinkLocale>
    </Callout>;
}
