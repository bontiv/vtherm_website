'use client';

import React, { useState } from 'react';
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { NavItem } from '../navigation/NavItem';
import { NavAccordion } from '../navigation/NavAccordion';
import Image from 'next/image';
import { useT } from '@/app/i18n/client';
import logo from '@/public/logo-nav.webp';

export const Sidebar: React.FC<{ docfiles?: (string | undefined)[] }> = ({ docfiles }) => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const { t } = useT('common');

    const toggleMobileMenu = () => {
        setIsMobileMenuOpen(!isMobileMenuOpen);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
    };

    const qnaSubItems = docfiles?.map(file => ({
        href: `/docs/${file}`,
        label: file ?? '--'
    })) || [];

    // [
    //     { href: `/docs/${docref}/quick-start`, label: 'General Questions' },
    //     { href: `/docs/${docref}/installation`, label: 'Installation' },
    //     { href: `/docs/${docref}/configuration`, label: 'Configuration' },
    //     { href: `/docs/${docref}/troubleshooting`, label: 'Troubleshooting' },
    // ];



    const sidebarContent = (
        <>
            {/* Logo / Branding */}
            <div className="flex flex-col items-center gap-3 px-4 py-6 border-b border-chrome-800">
                <div className="flex items-center justify-center">
                    <Image loading='eager' src={logo} alt="Logo" width={256} height={256} style={{ width: '100%', height: 'auto' }} />
                </div>
                <div>
                    <p className="text-lg font-semibold text-white">Versatile Thermostat</p>
                </div>
            </div>

            {/* Navigation Menu */}
            <nav className="vtherm-navigation flex-1 px-3 py-6 space-y-1 overflow-y-auto pointer-coarse:[&_a]:min-h-11 pointer-coarse:[&_button]:min-h-11" aria-label="Main navigation">
                <NavItem
                    href="/"
                    label={t('menu.home')}
                    onClick={closeMobileMenu}
                />
                <NavItem
                    href="/quick-start"
                    label={t('menu.quickstart')}
                    onClick={closeMobileMenu}
                />
                <NavAccordion
                    label={t('menu.docs')}
                    subItems={qnaSubItems}
                    onClick={closeMobileMenu}
                />
                <NavItem
                    href="/devices"
                    label={t('menu.devices')}
                    onClick={closeMobileMenu}
                />
                <NavItem
                    href="/plugins"
                    label={t('menu.plugins')}
                    onClick={closeMobileMenu}
                />
                <NavItem
                    href="/debugger"
                    label={t('menu.log-analyzer')}
                    onClick={closeMobileMenu}
                />

                {/* Separator */}
                <div className="my-4 border-t border-chrome-800" />

                {/* External Links */}
                <NavItem
                    href="https://github.com/jmcollin78/versatile_thermostat/discussions"
                    label={t('menu.support')}
                    isExternal
                />
            </nav>

            {/* Sidebar Footer */}
            <div className="px-4 py-4 border-t border-chrome-800">
                <p className="text-xs text-slate-400 leading-relaxed">
                    { /* TOTO Slider footer content */}
                </p>
            </div>
        </>
    );

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                onClick={toggleMobileMenu}
                className="fixed top-4 left-4 z-50 p-2.5 rounded-lg bg-header text-on-header border border-chrome-800 dark:border-chrome-400 md:hidden hover:bg-chrome-200 dark:hover:bg-chrome-700 transition-colors [--focus-ring:var(--color-ink)] dark:[--focus-ring:var(--color-chrome-400)]"
                aria-label="Toggle menu"
            >
                {isMobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>

            {/* Mobile Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
                    onClick={closeMobileMenu}
                    aria-hidden="true"
                />
            )}

            {/* Sidebar - Desktop & Mobile Drawer */}
            <aside
                className={`
          fixed top-16 md:top-0 left-0 z-40 h-screen
          w-[247px]
          bg-sidebar
          text-slate-200
          [--focus-ring:var(--color-white)]
          border-r border-transparent dark:border-chrome-600
          flex flex-col
          transition-transform duration-300 ease-in-out motion-reduce:transition-none
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
                aria-label="Sidebar"
            >
                {sidebarContent}
            </aside>

            {/* Spacer for desktop layout */}
            <div className="hidden md:block w-[247px] shrink-0" aria-hidden="true" />
        </>
    );
};
