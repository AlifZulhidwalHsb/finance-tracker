import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.js',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', ...defaultTheme.fontFamily.sans],
                mono: ['"JetBrains Mono"', ...defaultTheme.fontFamily.mono],
            },
            colors: {
                canvas: '#F7F8FA',
                surface: '#FFFFFF',
                'surface-muted': '#F1F4F8',
                'surface-subtle': '#F8FAFC',
                ink: '#17202B',
                'ink-secondary': '#4B5768',
                'ink-muted': '#5C6878',
                line: '#E6EAF0',
                'line-strong': '#D4DAE3',
                accent: {
                    DEFAULT: '#2563EB',
                    hover: '#1D4ED8',
                    soft: '#EFF4FF',
                    border: '#C7DBFE',
                },
                positive: {
                    DEFAULT: '#16845B',
                    soft: '#EDF7F2',
                    border: '#CBE7D9',
                },
                warning: {
                    DEFAULT: '#B45309',
                    soft: '#FEF6E7',
                    border: '#F5DFB5',
                },
                negative: {
                    DEFAULT: '#D94F45',
                    soft: '#FCEFEE',
                    border: '#F4CECB',
                },
            },
            boxShadow: {
                card: '0 1px 2px rgba(23, 32, 43, 0.04)',
                popover: '0 8px 24px -4px rgba(23, 32, 43, 0.08), 0 2px 6px -1px rgba(23, 32, 43, 0.04)',
                modal: '0 20px 48px -12px rgba(23, 32, 43, 0.16), 0 4px 12px -2px rgba(23, 32, 43, 0.06)',
            },
        },
    },

    plugins: [forms],
};
