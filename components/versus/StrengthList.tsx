import React from 'react';
import { ArrowRightIcon, CheckBadgeIcon } from '@heroicons/react/24/outline';
import { LinkLocale } from '@/components/LinkLocale';

export interface Strength {
    title: string;
    description: string;
    /** Optional page detailing the strength */
    href?: string;
}

/** Grid of Versatile Thermostat strengths */
export const StrengthList: React.FC<{ items: Strength[], moreLabel?: string }> = ({ items, moreLabel }) => (
    <ul className="grid md:grid-cols-2 gap-6">
        {items.map((item, i) => <li key={i} className="flex gap-4 p-5 rounded-xl bg-chrome-100 dark:bg-surface">
            <CheckBadgeIcon className="w-7 h-7 shrink-0 text-heat-700 dark:text-heat-500" aria-hidden="true" />
            <div>
                <h3 className="py-0 mb-1 heading-sm">{item.title}</h3>
                <p className="leading-relaxed text-foreground-muted">{item.description}</p>
                {item.href && moreLabel && <LinkLocale href={item.href} className="inline-flex items-center gap-1 pointer-coarse:min-h-11 mt-2 text-link hover:text-foreground transition-colors">
                    {moreLabel}
                    <ArrowRightIcon className="w-4 h-4" />
                </LinkLocale>}
            </div>
        </li>)}
    </ul>
);
