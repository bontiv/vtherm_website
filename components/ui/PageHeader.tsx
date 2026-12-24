import React from 'react';

interface PageHeaderProps {
    /** Small label above the title (section name) */
    eyebrow?: string;
    icon?: React.ReactNode;
    title: string;
    intro: string;
}

/** Centered header of a content page */
export const PageHeader: React.FC<PageHeaderProps> = ({ eyebrow, icon, title, intro }) => (
    <header className="pt-8 text-center space-y-4 max-w-4xl mx-auto">
        {icon && <div className="flex justify-center text-heat-700 dark:text-heat-500">{icon}</div>}
        {eyebrow && <p className="text-sm uppercase tracking-widest text-heat-700 dark:text-heat-500">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className="text-lg md:text-xl leading-relaxed text-foreground-muted">{intro}</p>
    </header>
);
