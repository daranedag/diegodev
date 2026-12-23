'use client';

import NextLink from 'next/link';
import { usePathname, useRouter, useParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { localizedPath, unlocalizedPath } from './lib/site-policy.mjs';

export { useParams };

export function Link({ to, children, ...props }) {
    const { i18n } = useTranslation();
    if (!to || /^(https?:|mailto:|tel:)/i.test(to)) {
        return <a href={to || undefined} {...props}>{children}</a>;
    }
    // Dynamic pages query the backend or validate a session. Avoid speculative
    // work for links that may never be opened; static routes keep prefetching.
    const dynamic = /^\/(blog|kanban|places|mtg)(?:\/|$|[?#])/.test(unlocalizedPath(to));
    const href = localizedPath(to, i18n.language?.startsWith('en') ? 'en' : 'es');
    return <NextLink href={href} prefetch={dynamic ? false : undefined} {...props}>{children}</NextLink>;
}

export function useLocation() {
    return { pathname: usePathname() || '/', localizedRouting: true };
}

export function useNavigate() {
    const router = useRouter();
    return useCallback((to, options) => {
        if (options?.replace) router.replace(to);
        else router.push(to);
    }, [router]);
}

export function Navigate({ to, replace }) {
    const navigate = useNavigate();
    useEffect(() => navigate(to, { replace }), [navigate, to, replace]);
    return null;
}
