import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { neon } from '@/data-client';
import { Toast } from '../components/ui';

/** @type {import('react').Context<{user: any, loading: boolean, enabled: boolean, authError: string | null, signInWithGoogle: () => Promise<void>, signOut: () => Promise<void>} | null>} */
const AuthContext = createContext(null);
const FOCUS_REFRESH_INTERVAL_MS = 15_000;

async function readAppUser() {
    const { data, error } = await neon.auth.getSession();
    if (error) throw error;
    if (!data?.user) return null;
    const result = await neon.rpc('ensure_app_user');
    if (result.error) throw result.error;
    return result.data;
}

export function AuthProvider({ children, enabled = true }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(null);
    const pending = useRef(null);
    const lastCompleted = useRef(0);
    const signingOut = useRef(false);
    const generation = useRef(0);

    useEffect(() => {
        if (!enabled) {
            setUser(null);
            setLoading(false);
            return;
        }
        let cancelled = false;
        async function restoreSession(fromFocus = false) {
            if (signingOut.current || (fromFocus && Date.now() - lastCompleted.current < FOCUS_REFRESH_INTERVAL_MS)) return;
            const version = generation.current;
            const current = () => !cancelled && generation.current === version;
            try {
                // Coalesce concurrent mount/focus events, including StrictMode.
                if (!pending.current) {
                    const read = readAppUser().finally(() => {
                        if (pending.current === read) pending.current = null;
                        lastCompleted.current = Date.now();
                    });
                    pending.current = read;
                }
                const profile = await pending.current;
                if (current()) setUser(profile);
            } catch (error) {
                if (current()) {
                    setUser(null);
                    setAuthError(error.message || 'No se pudo recuperar tu sesión.');
                }
            } finally {
                if (current()) setLoading(false);
            }
        }
        restoreSession();
        const refresh = () => { if (document.visibilityState === 'visible') void restoreSession(true); };
        window.addEventListener('focus', refresh);
        return () => {
            cancelled = true;
            window.removeEventListener('focus', refresh);
        };
    }, [enabled]);

    async function signInWithGoogle() {
        if (!enabled) return;
        setAuthError(null);
        try {
            const { error } = await neon.auth.signIn.social({
                provider: 'google',
                callbackURL: window.location.origin + '/kanban',
            });
            if (error) throw error;
        } catch (error) {
            setAuthError(error.message || 'No se pudo iniciar sesión con Google.');
        }
    }

    async function signOut() {
        if (!enabled || signingOut.current) return;
        signingOut.current = true;
        generation.current += 1;
        try {
            // Wait for any outstanding session response before logout so it
            // cannot restore an old UI identity or update cookies afterwards.
            await pending.current?.catch(() => {});
            const { error } = await neon.auth.signOut();
            if (error) throw error;
            setUser(null);
            setAuthError(null);
        } catch (error) {
            setAuthError(error.message || 'No se pudo cerrar la sesión.');
        } finally {
            lastCompleted.current = 0;
            signingOut.current = false;
            setLoading(false);
        }
    }

    return (
        <AuthContext.Provider value={{ user, loading, enabled, authError, signInWithGoogle, signOut }}>
            {children}
            {authError && (
                <Toast tone="danger" closeLabel="Cerrar aviso / Dismiss notice" onClose={() => setAuthError(null)}>{authError}</Toast>
            )}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error('Missing AuthProvider');
    return context;
}
