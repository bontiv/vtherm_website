'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import './pagefind.css';
import { push } from '@socialgouv/matomo-next';

interface PagefindUIObject {
    destroy: () => void
}

interface PagefindUI {
    new(options: {
        element: string;
        showSubResults?: boolean;
        translations?: Record<string, string>;
        debounceTimeoutMs?: number;
        processTerm?: (term: string) => string;
    }): PagefindUIObject;
}

declare global {
    interface Window {
        PagefindUI?: PagefindUI;
    }
}

export const PagefindSearch: React.FC = () => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const params = useParams();
    const lng = (params?.lng as string) || 'en';

    useEffect(() => {
        // Charger les styles Pagefind
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/pagefind/pagefind-ui.css';
        document.head.appendChild(link);

        // Charger le script Pagefind
        const script = document.createElement('script');
        script.src = '/pagefind/pagefind-ui.js';
        script.async = true;

        script.onload = () => {
            setIsLoaded(true);
        };

        document.body.appendChild(script);

        return () => {
            if (document.head.contains(link)) {
                document.head.removeChild(link);
            }
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    useEffect(() => {
        if (isLoaded && containerRef.current && window.PagefindUI) {
            // Traductions personnalisées par langue
            // shortcut: the short placeholder is chosen once, at load, not when the window is resized.
            const narrow = window.matchMedia('(max-width: 767px)').matches;
            const longPlaceholder: Record<string, string> = {
                en: 'Search documentation...',
                fr: 'Rechercher dans la documentation...',
                de: 'Dokumentation durchsuchen...'
            };
            const translations: Record<string, Record<string, string>> = {
                en: {
                    placeholder: narrow ? 'Search...' : longPlaceholder.en,
                    clear_search: 'Clear',
                    load_more: 'Load more results',
                    search_label: 'Search this site',
                    filters_label: 'Filters',
                    zero_results: 'No results for [SEARCH_TERM]',
                    many_results: '[COUNT] results for [SEARCH_TERM]',
                    one_result: '[COUNT] result for [SEARCH_TERM]',
                    alt_search: 'No results for [SEARCH_TERM]. Showing results for [DIFFERENT_TERM] instead',
                    search_suggestion: 'No results for [SEARCH_TERM]. Try one of the following searches:',
                    searching: 'Searching for [SEARCH_TERM]...'
                },
                fr: {
                    placeholder: narrow ? 'Chercher...' : longPlaceholder.fr,
                    clear_search: 'Effacer',
                    load_more: 'Charger plus de résultats',
                    search_label: 'Rechercher sur ce site',
                    filters_label: 'Filtres',
                    zero_results: 'Aucun résultat pour [SEARCH_TERM]',
                    many_results: '[COUNT] résultats pour [SEARCH_TERM]',
                    one_result: '[COUNT] résultat pour [SEARCH_TERM]',
                    alt_search: 'Aucun résultat pour [SEARCH_TERM]. Résultats affichés pour [DIFFERENT_TERM]',
                    search_suggestion: 'Aucun résultat pour [SEARCH_TERM]. Essayez l\'une des recherches suivantes:',
                    searching: 'Recherche de [SEARCH_TERM]...'
                },
                de: {
                    placeholder: narrow ? 'Suchen...' : longPlaceholder.de,
                    clear_search: 'Löschen',
                    load_more: 'Mehr Ergebnisse laden',
                    search_label: 'Diese Seite durchsuchen',
                    filters_label: 'Filter',
                    zero_results: 'Keine Ergebnisse für [SEARCH_TERM]',
                    many_results: '[COUNT] Ergebnisse für [SEARCH_TERM]',
                    one_result: '[COUNT] Ergebnis für [SEARCH_TERM]',
                    alt_search: 'Keine Ergebnisse für [SEARCH_TERM]. Zeige Ergebnisse für [DIFFERENT_TERM]',
                    search_suggestion: 'Keine Ergebnisse für [SEARCH_TERM]. Versuchen Sie eine der folgenden Suchen:',
                    searching: 'Suche nach [SEARCH_TERM]...'
                }
            };

            const labels = translations[lng] || translations.en;
            const pagefnd = new window.PagefindUI({
                element: '#pagefind-search',
                showSubResults: true,
                translations: labels,
                debounceTimeoutMs: 500,
                processTerm: (therm => {
                    push(['trackSiteSearch', therm])
                    return therm;
                }),
            });
            // Pagefind labels the form, not the input: name the input too.
            // Always the long text, even when the visible placeholder is the short mobile one:
            // the short text ("Chercher", "Search", "Suchen") is contained in it (WCAG 2.5.3).
            containerRef.current.querySelector('.pagefind-ui__search-input')?.setAttribute('aria-label', (longPlaceholder[lng] || longPlaceholder.en).replace(/\.{3}$/, ''));
            return () => {
                pagefnd?.destroy();
            }
        }
    }, [isLoaded, lng]);

    return (
        <div
            ref={containerRef}
            id="pagefind-search"
            className="pagefind-container"
        />
    );
};
