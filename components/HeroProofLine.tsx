import { getT } from "@/app/i18n";
import { formatProofFigures, getProofFigures, REPO_SLUG } from "@/lib/proof-line";

/**
 * One text line of figures read at build time (instances reported to Home Assistant analytics, GitHub stars).
 * A figure that cannot be read is left out; nothing is rendered when none is available.
 * The instances figure is plain text: `/stats/` is a maintenance page, not for visitors.
 */
export async function HeroProofLine({ lng }: { lng: string }) {
    const figures = formatProofFigures(await getProofFigures(), lng);
    if (!figures.instances && !figures.stars) {
        return null;
    }
    const { t } = await getT('home', { lng });
    return (
        <p className="text-sm text-vtherm-dark dark:text-vtherm-light">
            {figures.instances && <span>{t('hero.proof.instances', { count: figures.instances })}</span>}
            {figures.instances && figures.stars && <span aria-hidden="true"> · </span>}
            {figures.stars && (
                <a className="underline" href={`https://github.com/${REPO_SLUG}`}>{t('hero.proof.stars', { count: figures.stars })}</a>
            )}
        </p>
    );
}
