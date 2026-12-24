import React from 'react';

/** Flat call-to-action block (chrome-100 in light, surface in dark) */
export const CtaSection: React.FC<{ title: string, description: string, children?: React.ReactNode }> = ({ title, description, children }) => (
    <section className="bg-chrome-100 dark:bg-surface rounded-2xl p-8 md:p-12 text-center border border-border">
        <div className="max-w-3xl mx-auto space-y-6">
            <h2>{title}</h2>
            <p className="text-lg">{description}</p>
            {children && <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-2">{children}</div>}
        </div>
    </section>
);
