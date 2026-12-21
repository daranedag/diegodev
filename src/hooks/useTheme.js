import { useState, useEffect } from 'react';

export const useTheme = () => {
    const [isDark, setIsDark] = useState(null);

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const syncTheme = () => {
            let preference;
            try { preference = localStorage.getItem('theme'); } catch { /* storage unavailable */ }
            const dark = preference === 'dark' || (preference !== 'light' && media.matches);
            document.documentElement.classList.toggle('dark', dark);
            setIsDark(dark);
        };
        const onStorage = event => { if (event.key === 'theme' || event.key === null) syncTheme(); };
        syncTheme();
        media.addEventListener('change', syncTheme);
        window.addEventListener('storage', onStorage);
        return () => {
            media.removeEventListener('change', syncTheme);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const toggleTheme = () => {
        const dark = !document.documentElement.classList.contains('dark');
        document.documentElement.classList.toggle('dark', dark);
        try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* storage unavailable */ }
        setIsDark(dark);
    };

    return { isDark: isDark === true, toggleTheme };
};
