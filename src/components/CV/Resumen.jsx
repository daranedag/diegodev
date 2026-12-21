import React, { useMemo } from 'react';
import { UserIcon } from '@heroicons/react/24/outline';
import { useTranslation } from 'react-i18next';

const Resumen = () => {
    const { t } = useTranslation();

    const ageExperience = useMemo(() => {
        const startDate = new Date(2015, 3, 14); // Mes 0 = Enero (0-indexed)
        const today = new Date();
        let calculatedExperience = today.getFullYear() - startDate.getFullYear();
        const monthDiff = today.getMonth() - startDate.getMonth();

        // Ajustar si aún no ha cumplido años este año
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < startDate.getDate())) {
            calculatedExperience--;
        }

        return calculatedExperience;
    }, []);

    return (
        <section id="cv-summary" aria-labelledby="cv-summary-title">
            <h2 id="cv-summary-title" className="cv-section-title">
                <UserIcon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                {t("cv.resumenTitle")}
            </h2>
            <p className="text-muted leading-relaxed text-base">
                {t("cv.restumenText", { ageExperience })}
            </p>
        </section>
    );
};

export default Resumen;
