import { ArrowRightIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { getT } from "@/app/i18n";
import { LinkLocale } from "@/components/LinkLocale";

/** Keys of the lists in `quickstart.common.mandatory` */
const ALWAYS = [0, 1, 2];
const SOMETIMES = [0, 1, 2, 3, 4, 5];

/** Quick-start section listing the config flow sections to open and validate (`quickstart.common.mandatory`) */
export async function MandatorySections({ lng }: { lng: string }) {
    const { t } = await getT('quickstart', { lng, keyPrefix: 'common.mandatory' });

    return <section id="mandatory-sections" className="space-y-6 rounded-2xl p-6 md:p-8 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
        <h2 className="text-3xl font-normal py-0">{t('title')}</h2>
        <p className="text-lg leading-relaxed">{t('desc')}</p>
        <p className="leading-relaxed">{t('symptom')}</p>
        <h3 className="py-0 text-xl font-medium">{t('always_title')}</h3>
        <ul className="space-y-2 list-disc pl-6">
            {ALWAYS.map(i => <li key={i} className="leading-relaxed">{t(`always.${i}`)}</li>)}
        </ul>
        <h3 className="py-0 text-xl font-medium">{t('sometimes_title')}</h3>
        <ul className="space-y-2 list-disc pl-6">
            {SOMETIMES.map(i => <li key={i} className="leading-relaxed">{t(`sometimes.${i}`)}</li>)}
        </ul>
        <h3 className="py-0 text-xl font-medium">{t('not_required_title')}</h3>
        <p className="leading-relaxed">{t('not_required')}</p>
        <h3 className="py-0 text-xl font-medium">{t('central_title')}</h3>
        <p className="leading-relaxed">{t('central')}</p>
    </section>;
}

/** Reminder shown on the tutorial pages, linking to the mandatory sections of the quick-start index */
export async function MandatoryNote({ lng }: { lng: string }) {
    const { t } = await getT('quickstart', { lng, keyPrefix: 'common.mandatory' });

    return <div className="flex gap-4 p-5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800">
        <ExclamationTriangleIcon className="w-7 h-7 shrink-0 text-amber-500" aria-hidden="true" />
        <div className="space-y-2">
            <p className="leading-relaxed">{t('note')}</p>
            <LinkLocale href="/quick-start/#mandatory-sections" className="inline-flex items-center gap-2 text-cyan-700 hover:text-cyan-500 transition-colors">
                {t('note_link')}
                <ArrowRightIcon className="w-4 h-4" />
            </LinkLocale>
        </div>
    </div>;
}
