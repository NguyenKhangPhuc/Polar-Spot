/**
 * Polar-Spot Design Tokens
 *
 * Single source of truth for the brand palette, derived from the
 * "Polar Bear Pitching" logo (dark blue wordmark on white) and the
 * customer theme colors: dark blue #00263A and pink #F27E8A.
 *
 * These values are mirrored as CSS variables in app/globals.css and exposed to
 * Tailwind as `polar-*` colors (e.g. `bg-polar-page`, `text-polar-ink`).
 * Components must use those classes (or the `tw` presets below) and never
 * raw hex values. If you change a value here, change it in globals.css too.
 *
 * Contrast notes (WCAG):
 * - ink on page/surface: >= 14:1
 * - navy on accent (button text): 6.1:1
 * - accentText on surface: 5.3:1 (pink used as text on light backgrounds)
 * - white on navy (nav/footer): 15.7:1
 */

export const colors = {
  // Backgrounds
  page: "#F4F8FA",            // Page background (faint blue-white)
  surface: "#FFFFFF",         // Cards, panels, inputs
  surfaceHover: "#EAF1F5",    // Card hover / subtle fills
  surfaceSunken: "#EEF3F6",   // Image holders, wells
  navy: "#00263A",            // Brand dark blue: nav, footer, dark sections

  // Text
  ink: "#00263A",             // Primary text and headings (brand dark blue)
  muted: "#3F5B6B",           // Secondary text
  subtle: "#567080",          // Tertiary text, labels, placeholders
  onNavy: "#FFFFFF",          // Text on navy surfaces
  onNavyMuted: "#B8C9D3",     // Secondary text on navy surfaces

  // Accent (brand pink)
  accent: "#F27E8A",          // Buttons, highlights, focus, active states
  accentHover: "#E5626F",     // Accent hover
  accentText: "#C2394B",      // Accent used as text on light backgrounds
  onAccent: "#00263A",        // Text on accent backgrounds

  // Lines
  line: "#C9D8E0",            // Borders and dividers
  lineStrong: "#D5E0E7",      // Secondary borders
} as const;

export const tw = {
  bg: {
    main: "bg-polar-page",
    darkSection: "bg-polar-navy text-polar-on-navy",
    nav: "bg-polar-surface border-r border-polar-line/50",
    card: "bg-polar-surface border border-polar-line/50 shadow-md shadow-polar-ink/10",
    cardHover: "hover:bg-polar-surface-hover hover:border-polar-accent/50 transition-all duration-300",
    imageHolder: "bg-polar-sunken border border-polar-line/60",
    buttonPrimary: "bg-polar-accent text-polar-on-accent font-bold hover:bg-polar-accent-hover transition-all shadow-md shadow-polar-accent/20 uppercase tracking-widest",
    buttonSecondary: "border border-polar-line bg-polar-surface text-polar-ink font-bold hover:bg-polar-surface-hover transition-all uppercase tracking-widest",
    authCard: "bg-polar-surface border border-polar-ink/10 rounded-sm p-6 sm:p-8 shadow-xl shadow-polar-ink/10 flex flex-col gap-5 w-full",
    authInput: "bg-polar-page border border-polar-ink/10 rounded-sm focus-within:border-polar-accent text-polar-ink",
    surfacePanel: "bg-polar-surface border border-polar-ink/10 shadow-md shadow-polar-ink/5",
    surfaceInput: "bg-polar-page text-polar-ink border border-polar-ink/15 focus:border-polar-accent placeholder:text-polar-subtle/60",
    badgeAccent: "bg-polar-surface border border-polar-accent/50 text-polar-accent-text",
    avatarFallback: "bg-polar-page text-polar-accent-text border border-polar-accent/50",
    accentBar: "bg-polar-accent",
    footer: "bg-polar-navy border-t border-white/10",
  },
  border: {
    ice: "border border-polar-line/50 hover:border-polar-accent/50 transition-colors",
    whiteSubtle: "border-polar-ink/10",
    accentLeft: "border-l-4 border-l-polar-accent",
    quoteLeft: "border-l-2 border-polar-accent/40",
  },
  text: {
    heading: "text-polar-ink font-bold tracking-tight font-montserrat",
    brand: "text-polar-ink font-bold font-montserrat",
    primary: "text-polar-ink",
    muted: "text-polar-muted",
    subMuted: "text-polar-subtle",
    accent: "text-polar-accent-text",
    authLabel: "text-[9px] font-mono text-polar-subtle uppercase tracking-widest font-bold mb-1.5 flex items-center justify-between",
    footerHeading: "font-mono font-bold text-xs uppercase tracking-widest text-polar-on-navy",
    footerLink: "text-polar-on-navy-muted hover:text-polar-accent transition-colors text-sm font-sans",
    footerCopy: "font-mono text-[10px] text-polar-on-navy-muted uppercase tracking-widest",
    footerStatus: "text-[10px] font-mono text-polar-accent uppercase tracking-wider",
  },
  radius: {
    card: "rounded-sm",
    button: "rounded-sm",
    pill: "rounded-sm",
    avatar: "rounded-sm",
  },
} as const;
