import type { ReactNode } from 'react';
import { SiteShell, shellMetadata } from '@/app/site-shell';

export const metadata = shellMetadata('es');
export default function Layout({ children }: { children: ReactNode }) { return <SiteShell language="es">{children}</SiteShell>; }
