'use client';

import { useEffect } from "react";
import i18n from "@/app/i18n/i18next";

/** Sends the visitor to /<lng>/stats/ with the language detection of the site root (French if none matches) */
export default function StatsRedirect() {
    useEffect(() => {
        const detected = i18n.services.languageDetector?.detect();
        const lng = i18n.services.languageUtils.getBestMatchFromCodes(
            Array.isArray(detected) ? detected : detected ? [detected] : []
        ) ?? 'fr';
        window.location.replace(`/${lng}/stats/`);
    }, []);

    return null;
}
