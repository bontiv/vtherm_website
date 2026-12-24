'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { CodeBracketIcon, ChevronUpDownIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Listbox, ListboxButton, ListboxOptions, ListboxOption } from '@headlessui/react';
import { useT } from '@/app/i18n/client';
import { usePathname, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import "flag-icons/css/flag-icons.min.css";

// Chargement dynamique pour éviter les erreurs SSR
const PagefindSearch = dynamic(
    () => import('@/components/search/PagefindSearch').then(mod => ({ default: mod.PagefindSearch })),
    {
        ssr: false,
        loading: () => <div className="h-10 animate-pulse motion-reduce:animate-none bg-chrome-200 dark:bg-chrome-600 rounded w-full max-w-md" />
    }
);

const LANGUAGES = [
    { value: 'en', label: <span className="fi fi-us"></span> },
    { value: 'fr', label: <span className="fi fi-fr"></span> },
    { value: 'de', label: <span className="fi fi-de"></span> },
];

export const Header: React.FC = () => {
    const { t, i18n } = useT('common');
    const pathname = usePathname();
    const router = useRouter();

    const handleLangChange = (lang: string) => {
        const currentLang = i18n.language;
        if (pathname.startsWith(`/${currentLang}`)) {
            // The query string and hash are kept, as some pages (e.g. plugins) store their state there.
            const rest = pathname.replace(`/${currentLang}`, `/${lang}`);
            router.push(rest + window.location.search + window.location.hash);
        }
        i18n.changeLanguage(lang);
    };

    const currentLang = LANGUAGES.find(l => l.value === i18n.language) ?? LANGUAGES[0];

    return (
        <header className="sticky top-0 z-40 w-full border-b border-chrome-800 dark:border-chrome-400 backdrop-blur bg-header text-on-header [--focus-ring:var(--color-ink)] dark:[--focus-ring:var(--color-chrome-400)]">
            <div className="container flex h-16 items-center justify-between px-6 gap-4">
                {/* Sélecteur de langue */}
                <div className="pl-12 relative">
                    <Listbox value={i18n.language} onChange={handleLangChange}>
                        <ListboxButton
                            className="
                                relative flex items-center gap-1 cursor-pointer rounded-md
                                pointer-coarse:min-h-11 px-3 py-1.5 text-sm font-semibold
                                bg-surface text-foreground border border-chrome-800 dark:border-chrome-400
                                hover:bg-chrome-50 dark:hover:bg-chrome-800
                                focus:outline-none focus-visible:ring-2 focus-visible:ring-(--focus-ring)
                                transition-colors duration-150
                            "
                            aria-label={t('select_language')}
                        >
                            <span>{currentLang.label}</span>
                            <ChevronUpDownIcon className="w-4 h-4 text-foreground-muted" aria-hidden="true" />
                        </ListboxButton>

                        <ListboxOptions
                            anchor="bottom start"
                            className="
                                z-50 mt-1 min-w-[4rem] overflow-hidden rounded-md shadow-lg
                                bg-surface border border-chrome-600
                                focus:outline-none
                                transition duration-100 ease-in motion-reduce:transition-none
                                data-leave:opacity-0
                            "
                        >
                            {LANGUAGES.map((lang) => (
                                <ListboxOption
                                    key={lang.value}
                                    value={lang.value}
                                    className="
                                        group relative flex items-center gap-2 cursor-pointer select-none
                                        pointer-coarse:min-h-11 px-3 py-2 text-sm font-medium
                                        text-foreground data-focus:bg-chrome-100 data-focus:text-link
                                        dark:data-focus:bg-chrome-800 dark:data-focus:text-on-header
                                        data-selected:font-bold data-selected:text-link
                                        transition-colors duration-100
                                    "
                                >
                                    <span>{lang.label}</span>
                                    <CheckIcon
                                        className="w-3.5 h-3.5 invisible group-data-selected:visible text-link shrink-0"
                                        aria-hidden="true"
                                    />
                                </ListboxOption>
                            ))}
                        </ListboxOptions>
                    </Listbox>
                </div>

                {/* Barre de recherche Pagefind */}
                <div className="flex-1 md:pl-0  self-start mt-1">
                    <Suspense fallback={<div className="h-10 animate-pulse motion-reduce:animate-none bg-chrome-200 dark:bg-chrome-600 rounded w-full" />}>
                        <PagefindSearch />
                    </Suspense>
                </div>


                {/* Lien GitHub */}
                <Link
                    href="https://github.com/jmcollin78/versatile_thermostat"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="md:flex hidden items-center gap-2 px-4 py-2 text-sm font-medium hover:underline underline-offset-4 transition-colors"
                >
                    <CodeBracketIcon className="w-[18px] h-[18px]" />
                    <span className="hidden sm:inline">{t('on-github')}</span>
                </Link>
            </div>
        </header>
    );
};
