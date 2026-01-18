export type PitchDeckTheme = 'MODERN_DARK' | 'MINIMAL_LIGHT' | 'BOLD_VIBRANT' | 'CORPORATE_BLUE';

export interface ThemeConfig {
    name: string;
    label: string;
    colors: {
        background: string;
        text: string;
        primary: string;
        secondary: string;
        accent: string;
        surface: string; // For cards/containers within slide
    };
    fonts: {
        heading: string;
        body: string;
    };
    layout: {
        titleAlign: 'left' | 'center';
        contentAlign: 'left' | 'center';
        bulletStyle: 'default' | 'check' | 'arrow' | 'none';
        borderRadius: string;
    };
}

export const PITCH_DECK_THEMES: Record<string, ThemeConfig> = {
    'MODERN_DARK': {
        name: 'MODERN_DARK',
        label: 'Modern Dark',
        colors: {
            background: '#0f172a', // Slate 900
            text: '#f8fafc',       // Slate 50
            primary: '#6366f1',    // Indigo 500
            secondary: '#94a3b8',  // Slate 400
            accent: '#38bdf8',     // Sky 400
            surface: '#1e293b'     // Slate 800
        },
        fonts: {
            heading: 'font-sans tracking-tight',
            body: 'font-sans text-slate-300'
        },
        layout: {
            titleAlign: 'left',
            contentAlign: 'left',
            bulletStyle: 'arrow',
            borderRadius: 'rounded-xl'
        }
    },
    'MINIMAL_LIGHT': {
        name: 'MINIMAL_LIGHT',
        label: 'Minimal Light',
        colors: {
            background: '#ffffff',
            text: '#0f172a',
            primary: '#0f172a',
            secondary: '#64748b',
            accent: '#0f172a',
            surface: '#f8fafc'
        },
        fonts: {
            heading: 'font-sans tracking-tight font-black', // Geist-like
            body: 'font-sans text-slate-600'
        },
        layout: {
            titleAlign: 'left',
            contentAlign: 'left',
            bulletStyle: 'default',
            borderRadius: 'rounded-none'
        }
    },
    'BOLD_VIBRANT': {
        name: 'BOLD_VIBRANT',
        label: 'Bold Vibrant',
        colors: {
            background: '#fdf2f8', // Pink 50
            text: '#831843',       // Pink 900
            primary: '#ec4899',    // Pink 500
            secondary: '#be185d',  // Pink 700
            accent: '#f472b6',     // Pink 400
            surface: '#ffffff'
        },
        fonts: {
            heading: 'font-serif tracking-wide', // Poppins-like vibe
            body: 'font-sans text-pink-900'
        },
        layout: {
            titleAlign: 'center',
            contentAlign: 'center',
            bulletStyle: 'check',
            borderRadius: 'rounded-3xl'
        }
    },
    'CORPORATE_BLUE': {
        name: 'CORPORATE_BLUE',
        label: 'Corporate Blue',
        colors: {
            background: '#f8fafc', // Slate 50
            text: '#1e3a8a',       // Blue 900
            primary: '#2563eb',    // Blue 600
            secondary: '#64748b',  // Slate 500
            accent: '#60a5fa',     // Blue 400
            surface: '#ffffff'
        },
        fonts: {
            heading: 'font-sans font-bold',
            body: 'font-sans text-slate-600'
        },
        layout: {
            titleAlign: 'left',
            contentAlign: 'left',
            bulletStyle: 'default',
            borderRadius: 'rounded-lg'
        }
    }
};

export function getThemeConfig(themeName: string): ThemeConfig {
    return PITCH_DECK_THEMES[themeName] || PITCH_DECK_THEMES['MODERN_DARK'];
}
