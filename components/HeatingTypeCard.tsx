import React from 'react';
import { ArrowRightIcon } from '@heroicons/react/24/outline';
import { LinkLocale } from '@/components/LinkLocale';

interface HeatingTypeCardProps {
    href: string;
    icon: React.ReactNode;
    title: string;
    description: string;
    /** No box: the tile sits inside a panel that is already the box (home page) */
    flat?: boolean;
}

/** Clickable tile leading to the quick-start page of a heating type */
export const HeatingTypeCard: React.FC<HeatingTypeCardProps> = ({ href, icon, title, description, flat = false }) => (
    <LinkLocale
        href={href}
        className={`group flex flex-col items-center text-center gap-3 p-6 rounded-xl transition-all duration-300 ${flat
            ? 'hover:bg-chrome-100 dark:hover:bg-chrome-800/40'
            : 'bg-surface border border-border hover:border-heat-700 dark:hover:border-heat-500 hover:shadow-lg'}`}
    >
        <span className="text-heat-700 dark:text-heat-500 group-hover:scale-110 transition-transform">{icon}</span>
        <span className="text-lg font-medium text-foreground">{title}</span>
        <span className="text-sm leading-relaxed text-foreground-muted">{description}</span>
        <ArrowRightIcon className="w-5 h-5 mt-auto text-foreground group-hover:translate-x-1 transition-transform" />
    </LinkLocale>
);
