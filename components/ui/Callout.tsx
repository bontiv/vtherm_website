import React from 'react';

type Tone = 'info' | 'warning';
type Size = 'note' | 'section' | 'compact';

interface CalloutProps {
    tone: Tone;
    size: Size;
    /** Decorative icon (heroicons component). Rendered with `aria-hidden`. */
    icon?: React.ElementType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>;
    /** Only for content that appears after load (`alert`). */
    role?: 'alert' | 'status';
    /** Element to render (default `div`). Use `section` for a titled block and `aside` for a side note. */
    as?: 'div' | 'section' | 'aside';
    id?: string;
    /** Layout only (margin, alignment). Colors and sizes come from `tone` and `size`. */
    className?: string;
    children: React.ReactNode;
}

// The only place where the callout palette combinations live (guard: tests/design/visual-system.test.ts).
const TONES: Record<Tone, { note: string; compact: string; icon: string }> = {
    info: {
        note: 'bg-info-bg border border-info/30',
        compact: 'border border-info bg-info-bg text-info',
        icon: 'text-info',
    },
    warning: {
        note: 'bg-warning-bg border border-warning/30',
        compact: 'border border-warning bg-warning-bg text-warning',
        icon: 'text-warning',
    },
};

const SIZES: Record<Size, string> = {
    note: 'flex gap-4 p-5 rounded-xl',
    section: 'space-y-6 rounded-2xl p-6 md:p-8',
    compact: 'flex gap-2.5 items-start p-3 rounded-lg text-sm',
};

const ICON_SIZES: Record<Size, string> = {
    note: 'w-7 h-7 shrink-0',
    section: 'w-7 h-7 shrink-0',
    compact: 'size-5 shrink-0',
};

/** Highlighted information or warning. Same tone, same look, on every page. */
export const Callout: React.FC<CalloutProps> = ({ tone, size, icon: Icon, role, as: Tag = 'div', id, className, children }) => {
    const palette = TONES[tone];
    const colors = size === 'compact' ? palette.compact : palette.note;
    const body = Icon && size === 'note' ? <div className="min-w-0 flex-1">{children}</div> : children;
    return (
        <Tag id={id} role={role} className={`${SIZES[size]} ${colors}${className ? ` ${className}` : ''}`}>
            {Icon && <Icon className={`${ICON_SIZES[size]} ${palette.icon}`} aria-hidden="true" />}
            {body}
        </Tag>
    );
};
