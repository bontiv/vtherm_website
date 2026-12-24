import { getHaInstances, getRepoStars } from '@/lib/github';

/** GitHub repository of the integration */
export const REPO_SLUG = 'jmcollin78/versatile_thermostat';

export type ProofFigures = { instances?: number; stars?: number };

/** Reads both figures at build time. A figure that cannot be read is left undefined, never 0. */
export async function getProofFigures(): Promise<ProofFigures> {
    const [instances, stars] = await Promise.all([getHaInstances(), getRepoStars(REPO_SLUG)]);
    return { instances, stars };
}

/** Figures formatted for the page language; a missing figure stays missing. */
export function formatProofFigures(figures: ProofFigures, lng: string): { instances?: string; stars?: string } {
    const format = (value?: number) => value === undefined ? undefined : new Intl.NumberFormat(lng).format(value);
    return { instances: format(figures.instances), stars: format(figures.stars) };
}
