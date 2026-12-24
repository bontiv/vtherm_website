import React from 'react';
import { LinkLocale } from '@/components/LinkLocale';

type Variant = 'primary' | 'secondary';
type Size = 'sm' | 'md' | 'lg';

interface CommonProps {
    variant?: Variant;
    size?: Size;
    className?: string;
    children: React.ReactNode;
}

type LinkProps = CommonProps
    & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'children' | 'className'>
    & {
        href: string;
        /** Prefix the href with the current language (default). Set to false for a full path or an external URL. */
        localized?: boolean;
    };

type ActionProps = CommonProps
    & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>
    & { href?: undefined };

export type ButtonProps = LinkProps | ActionProps;

const baseStyles = 'inline-flex items-center justify-center pointer-coarse:min-h-11 font-medium text-center rounded-full cursor-pointer transition-colors duration-200 motion-reduce:transition-none disabled:opacity-50 disabled:cursor-not-allowed';

const variantStyles: Record<Variant, string> = {
    primary: 'bg-button-primary-bg text-button-primary-text border-2 border-transparent hover:bg-chrome-700 active:bg-chrome-800',
    secondary: 'border-2 border-button-secondary-border text-button-secondary-text hover:bg-button-secondary-hover',
};

const sizeStyles: Record<Size, string> = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
};

export const Button: React.FC<ButtonProps> = ({ variant = 'primary', size = 'md', className = '', children, ...props }) => {
    const classes = `${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`.trim();

    if (props.href !== undefined) {
        const { href, localized = true, ...rest } = props as Omit<LinkProps, keyof CommonProps>;
        if (localized) {
            return <LinkLocale href={href} className={classes} {...rest}>{children}</LinkLocale>;
        }
        // shortcut: only target="_blank" gets rel, other external cases pass their own rel; upgrade if more are added.
        return (
            <a href={href} className={classes} {...(rest.target === '_blank' ? { rel: 'noopener noreferrer' } : {})} {...rest}>
                {children}
            </a>
        );
    }

    const { type = 'button', ...rest } = props as Omit<ActionProps, keyof CommonProps>;
    return <button type={type} className={classes} {...rest}>{children}</button>;
};
