/** @type {import('tailwindcss').Config} */
const token = name => `rgb(var(--ds-${name}) / <alpha-value>)`;

export default {
    darkMode: 'class',
    content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
    theme: {
        extend: {
            colors: {
                canvas: token('canvas'),
                panel: token('panel'),
                subtle: token('subtle'),
                ink: token('ink'),
                muted: token('muted'),
                line: token('line'),
                'control-line': token('control-line'),
                brand: token('brand'),
                'brand-solid': token('solid'),
                'brand-soft': token('brand-soft'),
                'on-brand': token('on-solid'),
                focus: token('focus'),
                success: token('success'),
                warning: token('warning'),
                danger: token('danger'),
                info: token('info'),
                // Compatibility for pages still using the legacy utilities.
                'background-light': '#F7F8FA',
                'background-dark': '#15191F',
                'surface-light': '#FFFFFF',
                'surface-dark': '#222832',
                'on-surface-light': '#20242C',
                'on-surface-dark': '#F4F6FA',
                'on-surface-variant-light': '#535B66',
                'on-surface-variant-dark': '#B8C2CF',
                'text-light': '#20242C',
                'text-dark': '#F4F6FA',
                'card-light': '#FFFFFF',
                'card-dark': '#222832',
                'border-light': '#D3D8E0',
                'border-dark': '#424C5B',
                primary: token('solid'),
                'primary-variant': token('solid-hover'),
                accent: token('brand'),
            },
            fontFamily: {
                sans: ['var(--ds-font-body)'],
                heading: ['var(--ds-font-heading)'],
            },
            borderRadius: {
                'ds-sm': 'var(--ds-radius-sm)',
                'ds-md': 'var(--ds-radius-md)',
                'ds-lg': 'var(--ds-radius-lg)',
                'ds-xl': 'var(--ds-radius-xl)',
            },
            boxShadow: {
                'ds-sm': 'var(--ds-shadow-sm)',
                'ds-lg': 'var(--ds-shadow-lg)',
            },
        },
    },
    plugins: [],
};
