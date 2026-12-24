'use client'

import { useT } from "@/app/i18n/client";
import { ArrowUpIcon } from "@heroicons/react/24/outline";

export const BackToTop = () => {
    const { t } = useT('common')
    return (
        <button onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })} className="flex items-center gap-2 pointer-coarse:min-h-11 text-sm text-[#71717a] dark:text-slate-400 hover:text-blue-800 transition-colors" > <ArrowUpIcon className="w-4 h-4" /> {t('backtotop')} </button>
    )
}

export default BackToTop;