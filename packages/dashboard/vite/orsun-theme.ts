/**
 * OrsunTech fork: dashboard token defaults in the OrsunPay palette (orsunpay design-tokens, brand "orsunpay":
 * #ffcc00 on #20211f, warm neutrals). They replace the Vendure blue defaults; a consumer can still override any
 * key through the plugin's `theme.light` / `theme.dark` options. HeroUI's own variables get the same palette in
 * `src/app/orsun-heroui.css`.
 */
type ThemeColors = Record<string, string | undefined>;

export const orsunPalette = {
    white: '#ffffff',
    neutral50: '#f7f7f6',
    neutral100: '#efefed',
    neutral200: '#e1e1de',
    neutral300: '#c9c9c5',
    neutral500: '#7a7a75',
    neutral600: '#5c5c57',
    neutral800: '#2d2d2a',
    neutral900: '#20211f',
    neutral950: '#141412',
    yellow100: '#fff3b3',
    yellow400: '#ffd21a',
    yellow500: '#ffcc00',
    yellow800: '#806600',
    green600: '#15803d',
    amber600: '#b45309',
    red600: '#b91c1c',
    blue500: '#2563eb',
} as const;

const p = orsunPalette;

export const orsunLightTheme: ThemeColors = {
    background: p.neutral50,
    foreground: p.neutral900,
    card: p.white,
    'card-foreground': p.neutral900,
    popover: p.white,
    'popover-foreground': p.neutral900,
    primary: p.yellow500,
    'primary-foreground': p.neutral900,
    secondary: p.neutral100,
    'secondary-foreground': p.neutral900,
    muted: p.neutral100,
    'muted-foreground': p.neutral600,
    accent: p.neutral100,
    'accent-foreground': p.neutral900,
    destructive: p.red600,
    'destructive-foreground': p.white,
    success: p.green600,
    'success-foreground': p.white,
    warning: p.amber600,
    'warning-foreground': p.white,
    border: p.neutral200,
    input: p.neutral300,
    ring: p.blue500,
    radius: '0.5rem',
    sidebar: p.white,
    'sidebar-foreground': p.neutral900,
    'sidebar-primary': p.yellow500,
    'sidebar-primary-foreground': p.neutral900,
    'sidebar-accent': p.neutral100,
    'sidebar-accent-foreground': p.neutral900,
    'sidebar-border': p.neutral200,
    'sidebar-ring': p.blue500,
    brand: p.yellow500,
    'brand-lighter': p.yellow100,
    'brand-darker': p.yellow800,
    'font-sans':
        '"Onest Variable", Onest, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    'font-heading': 'var(--font-sans)',
    'font-body': 'var(--font-sans)',
};

export const orsunDarkTheme: ThemeColors = {
    primary: p.yellow500,
    'primary-foreground': p.neutral900,
    ring: p.yellow400,
    'sidebar-primary': p.yellow500,
    'sidebar-primary-foreground': p.neutral900,
    brand: p.yellow500,
    'font-sans': orsunLightTheme['font-sans'],
    'font-heading': 'var(--font-sans)',
    'font-body': 'var(--font-sans)',
};
