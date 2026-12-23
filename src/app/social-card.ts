import { ImageResponse } from 'next/og';
import { createElement as h } from 'react';

// Public, static social preview; no database, network or runtime input.
export function socialCard(language: 'es' | 'en') {
    const english = language === 'en';
    return new ImageResponse(
        h('div', { style: { display: 'flex', flexDirection: 'column', width: '100%', height: '100%', background: '#171329', color: '#ffffff', padding: '68px 78px' } },
            h('div', { style: { display: 'flex', alignItems: 'center', gap: 14, color: '#c4b5fd', fontSize: 30, fontWeight: 700 } },
                h('span', { style: { display: 'flex', color: '#c4b5fd', fontSize: 38 } }, '</>'), ' DieGui DeV'),
            h('div', { style: { display: 'flex', flexDirection: 'column', marginTop: 62, gap: 16 } },
                h('div', { style: { display: 'flex', fontSize: 83, fontWeight: 700, letterSpacing: -3 } }, 'Diego Araneda'),
                h('div', { style: { display: 'flex', fontSize: 36, color: '#e7e3f4' } }, english ? 'Computer Science Engineer' : 'Ingeniero Civil en Informática'),
                h('div', { style: { display: 'flex', fontSize: 32, color: '#c4b5fd' } }, english ? 'Fullstack Development · Valdivia, Chile' : 'Desarrollo fullstack · Valdivia, Chile')),
            h('div', { style: { display: 'flex', justifyContent: 'space-between', borderTop: '2px solid #554979', marginTop: 'auto', paddingTop: 24, fontSize: 27, color: '#e7e3f4' } },
                h('span', null, english ? 'Portfolio · Blog · Projects' : 'Portafolio · Blog · Proyectos'), h('span', { style: { color: '#c4b5fd' } }, 'diegui.dev'))),
        { width: 1200, height: 630 },
    );
}
