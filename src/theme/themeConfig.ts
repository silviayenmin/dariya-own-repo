export interface ThemeModeColors {
  bg: string
  surface: string
  surfaceHover: string
  sidebarBg: string
  border: string
  text: string
  textMuted: string
}

export interface ThemeColors {
  name: string
  // Shared brand accents
  primary: string
  primaryHover: string
  accent: string
  accentHover: string

  // Mode specific color sets
  dark: ThemeModeColors
  light: ThemeModeColors

  // Typography & Layout
  fontFamily: string
  headingFont: string
  borderRadius: string
}

export type ThemePresetKey = 'dariya' | 'corporate' | 'modern'

export const themePresets: Record<ThemePresetKey, ThemeColors> = {
  // Preset 1: Dariya Deep Forest Teal (Default)
  dariya: {
    name: 'Dariya Forest Teal',
    primary: '#124B41',       // Deep Forest Teal / Pine
    primaryHover: '#0D3831',  // Darker Forest Teal
    accent: '#1D7A6B',        // Vibrant Teal Accent
    accentHover: '#165F53',

    dark: {
      bg: '#0F172A',          // Deep Slate Canvas
      surface: '#1E293B',     // Slate Card / Container
      surfaceHover: '#334155',
      sidebarBg: '#090E17',   // Ultra-Dark Contrast Sidebar
      border: '#334155',
      text: '#F8FAFC',
      textMuted: '#94A3B8',
    },

    light: {
      bg: '#F8FAFC',          // Crisp Clean Cool Slate
      surface: '#FFFFFF',     // Pure White Surface
      surfaceHover: '#F1F5F9',// Subtle Cool Hover
      sidebarBg: '#FFFFFF',   // Crisp White Sidebar
      border: '#E2E8F0',      // Neutral Slate Border
      text: '#0F172A',        // High Contrast Deep Slate Text
      textMuted: '#64748B',   // Cool Slate Secondary Text
    },

    fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    headingFont: "'Public Sans', sans-serif",
    borderRadius: '8px',
  },

  corporate: {
    name: 'Corporate Navy',
    primary: '#1E40AF',
    primaryHover: '#1E3A8A',
    accent: '#60A5FA',
    accentHover: '#3B82F6',

    dark: {
      bg: '#0B1120',
      surface: '#15203B',
      surfaceHover: '#1E2C4F',
      sidebarBg: '#080C17',
      border: '#223259',
      text: '#F1F5F9',
      textMuted: '#94A3B8',
    },

    light: {
      bg: '#F8FAFC',
      surface: '#FFFFFF',
      surfaceHover: '#EFF6FF',
      sidebarBg: '#FFFFFF',
      border: '#E2E8F0',
      text: '#0F172A',
      textMuted: '#64748B',
    },

    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    headingFont: "'Inter', sans-serif",
    borderRadius: '6px',
  },

  modern: {
    name: 'Modern Slate',
    primary: '#3B82F6',
    primaryHover: '#2563EB',
    accent: '#06B6D4',
    accentHover: '#0891B2',

    dark: {
      bg: '#18181B',
      surface: '#27272A',
      surfaceHover: '#3F3F46',
      sidebarBg: '#121215',
      border: '#3F3F46',
      text: '#FAFAFA',
      textMuted: '#A1A1AA',
    },

    light: {
      bg: '#FAFAFA',
      surface: '#FFFFFF',
      surfaceHover: '#F4F4F5',
      sidebarBg: '#FFFFFF',
      border: '#E4E4E7',
      text: '#18181B',
      textMuted: '#71717A',
    },

    fontFamily: "'Public Sans', -apple-system, BlinkMacSystemFont, sans-serif",
    headingFont: "'Public Sans', sans-serif",
    borderRadius: '10px',
  },
}

export const activePresetKey: ThemePresetKey = 'dariya'

export const activeTheme: ThemeColors = {
  ...themePresets[activePresetKey],
}
