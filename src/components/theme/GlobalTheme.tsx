import React from 'react'
import Script from 'next/script'
import { activeTheme, ThemeColors } from '@/theme/themeConfig'

interface GlobalThemeProps {
  customTheme?: Partial<ThemeColors>
}

/**
 * GlobalTheme Component
 * Injects dynamic CSS variables for theme colors, typography, elevations,
 * and component styles based on Light and Dark modes.
 * Customized for Dariya Management Portal.
 */
export const GlobalTheme: React.FC<GlobalThemeProps> = ({ customTheme }) => {
  const theme: ThemeColors = {
    ...activeTheme,
    ...customTheme,
    dark: {
      ...activeTheme.dark,
      ...(customTheme?.dark || {}),
    },
    light: {
      ...activeTheme.light,
      ...(customTheme?.light || {}),
    },
  }

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Public+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap');

    :root {
      /* Shared Brand Accents & Typography */
      --brand-primary: ${theme.primary};
      --brand-primary-hover: ${theme.primaryHover};
      --brand-accent: ${theme.accent};
      --brand-accent-hover: ${theme.accentHover};
      --brand-radius: ${theme.borderRadius};
      --brand-font: ${theme.fontFamily};
      --brand-heading-font: ${theme.headingFont};
      --font-body: ${theme.fontFamily};

      /* Default fallback (Light mode - strictly ignores system dark mode preference) */
      --brand-bg: ${theme.light.bg};
      --brand-surface: ${theme.light.surface};
      --brand-surface-hover: ${theme.light.surfaceHover};
      --brand-sidebar-bg: ${theme.light.sidebarBg};
      --brand-border: ${theme.light.border};
      --brand-text: ${theme.light.text};
      --brand-text-muted: ${theme.light.textMuted};

      --theme-bg: ${theme.light.bg};
      --theme-elevation-0: ${theme.light.bg};
      --theme-elevation-50: ${theme.light.surface};
      --theme-elevation-100: ${theme.light.surfaceHover};
      --theme-elevation-150: ${theme.light.border};
      --theme-elevation-200: ${theme.light.border};
      --theme-text: ${theme.light.text};
      --theme-border-color: ${theme.light.border};
      --theme-accent: ${theme.primary};
      --theme-accent-hover: ${theme.primaryHover};
      --theme-success-500: #10b981;

      --brand-active-bg: rgba(255, 67, 67, 0.12);
      --brand-active-hover-bg: rgba(255, 67, 67, 0.20);
      --brand-active-color: ${theme.primary};
      --brand-active-bar: ${theme.primary};
    }

    /* Dark Mode (Payload attribute or system dark) */
    html[data-theme='dark'] {
      --brand-bg: ${theme.light.bg};
      --brand-surface: ${theme.light.surface};
      --brand-surface-hover: ${theme.light.surfaceHover};
      --brand-sidebar-bg: ${theme.light.sidebarBg};
      --brand-border: ${theme.light.border};
      --brand-text: ${theme.light.text};
      --brand-text-muted: ${theme.light.textMuted};

      --theme-bg: ${theme.light.bg};
      --theme-elevation-0: ${theme.light.bg};
      --theme-elevation-50: ${theme.light.surface};
      --theme-elevation-100: ${theme.light.surfaceHover};
      --theme-elevation-150: ${theme.light.border};
      --theme-elevation-200: ${theme.light.border};
      --theme-text: ${theme.light.text};
      --theme-border-color: ${theme.light.border};

      --brand-active-bg: rgba(255, 67, 67, 0.16);
      --brand-active-hover-bg: rgba(255, 67, 67, 0.24);
      --brand-active-color: ${theme.primary};
      --brand-active-bar: ${theme.primary};
    }

    /* Light Mode (Payload attribute) */
    html[data-theme='light'] {
      --brand-bg: ${theme.light.bg};
      --brand-surface: ${theme.light.surface};
      --brand-surface-hover: ${theme.light.surfaceHover};
      --brand-sidebar-bg: ${theme.light.sidebarBg};
      --brand-border: ${theme.light.border};
      --brand-text: ${theme.light.text};
      --brand-text-muted: ${theme.light.textMuted};

      --theme-bg: ${theme.light.bg};
      --theme-elevation-0: ${theme.light.bg};
      --theme-elevation-50: ${theme.light.surface};
      --theme-elevation-100: ${theme.light.surfaceHover};
      --theme-elevation-150: ${theme.light.border};
      --theme-elevation-200: ${theme.light.border};
      --theme-text: ${theme.light.text};
      --theme-border-color: ${theme.light.border};

      --brand-active-bg: rgba(255, 67, 67, 0.10);
      --brand-active-hover-bg: rgba(255, 67, 67, 0.16);
      --brand-active-color: ${theme.primary};
      --brand-active-bar: ${theme.primary};
    }

    html,
    body,
    button,
    input,
    select,
    textarea {
      font-family: var(--brand-font) !important;
    }

    body {
      background-color: var(--brand-bg) !important;
      color: var(--brand-text) !important;
    }
  `

  return (
    <>
      <Script id="mz-force-light-theme" strategy="afterInteractive">
        {`
          (function() {
            try {
              document.documentElement.setAttribute('data-theme', 'light');
              localStorage.setItem('payload-theme', 'light');
              document.cookie = 'payload-theme=light; path=/; max-age=31536000';
            } catch (e) {}
          })();
        `}
      </Script>
      <style
        id="global-theme-styles"
        dangerouslySetInnerHTML={{ __html: css }}
      />
    </>
  )
}

export default GlobalTheme
