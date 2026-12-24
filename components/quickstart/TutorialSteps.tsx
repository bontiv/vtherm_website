import React from 'react';

export interface TutorialStep {
    title: string;
    text: string;
    /** Optional element shown under the text, e.g. an install badge */
    action?: React.ReactNode;
}

/** Numbered tutorial steps */
export const TutorialSteps: React.FC<{ steps: TutorialStep[] }> = ({ steps }) => (
    <ol className="space-y-6">
        {steps.map((step, i) => <li key={i} className="flex gap-4">
            <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-heat-700 text-white dark:bg-heat-500 dark:text-ink font-medium" aria-hidden="true">
                {i + 1}
            </span>
            <div>
                {/* min-h-9 matches the number badge height (w-9 h-9) so the title is centered on it */}
                <div className="flex items-center min-h-9">
                    <h3 className="py-0 heading-sm">{step.title}</h3>
                </div>
                <p className="leading-relaxed whitespace-pre-line text-foreground-muted">{step.text}</p>
                {step.action && <div className="mt-3">{step.action}</div>}
            </div>
        </li>)}
    </ol>
);
