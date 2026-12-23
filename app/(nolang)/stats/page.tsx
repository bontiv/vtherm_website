import type { Metadata } from 'next';
import Link from 'next/link';
import StatsRedirect from './redirect';

export const metadata: Metadata = {
    robots: {
        index: false,
    },
    title: "Statistiques Versatile Thermostat"
};

/** Old URL of the statistics: links to the three language versions, then a redirect by browser language */
export default function StatsIndex() {
    return (
        <main className="max-w-2xl mx-auto p-6 space-y-4">
            <StatsRedirect />
            <h1>Statistiques Versatile Thermostat</h1>
            <p>Les statistiques sont maintenant dans la version du site de votre langue (texte en français).</p>
            <ul>
                <li>
                    <Link href="/fr/stats/" hrefLang="fr" lang="fr" className="text-blue-500 hover:underline">
                        Statistiques, version française du site.
                    </Link>
                </li>
                <li>
                    <Link href="/en/stats/" hrefLang="en" lang="en" className="text-blue-500 hover:underline">
                        Statistics, English version of the site (text in French).
                    </Link>
                </li>
                <li>
                    <Link href="/de/stats/" hrefLang="de" lang="de" className="text-blue-500 hover:underline">
                        Statistiken, deutsche Version der Website (Text auf Französisch).
                    </Link>
                </li>
            </ul>
        </main>
    );
}
