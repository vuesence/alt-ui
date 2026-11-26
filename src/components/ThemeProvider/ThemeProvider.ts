/**
 * Theme Provider
 * Manages theme selection and application
 */

// Types for theme management
export type ThemeName = 'light' | 'dark' | 'system' | 'custom' | string;

// Interface for ThemeProvider
export interface ThemeProviderOptions {
  defaultTheme?: ThemeName;
  storageKey?: string;
  root?: HTMLElement;
}

// Default options
const defaultOptions: ThemeProviderOptions = {
  defaultTheme: 'system',
  storageKey: 'alt-ui-theme',
  root: typeof document !== 'undefined' ? document.documentElement : undefined
};

export class ThemeProvider {
  /** Class that disables transitions while the new theme tokens are committed. */
  static readonly SWITCH_CLASS = 'alt-theme-switching';

  options: ThemeProviderOptions;
  currentTheme: ThemeName;

  constructor(options: ThemeProviderOptions = {}) {
    this.options = { ...defaultOptions, ...options };
    this.currentTheme = this.getInitialTheme();
    this.applyTheme(this.currentTheme);
    
    if (typeof window !== 'undefined') {
      this.setupSystemThemeListener();
    }
  }

  /**
   * Get the initial theme from localStorage or default
   */
  private getInitialTheme(): ThemeName {
    if (typeof window === 'undefined') return this.options.defaultTheme!;
    
    const storedTheme = localStorage.getItem(this.options.storageKey!);
    
    if (storedTheme) {
      return storedTheme as ThemeName;
    }
    
    if (this.options.defaultTheme === 'system') {
      return this.getSystemTheme();
    }
    
    return this.options.defaultTheme!;
  }

  /**
   * Get the system theme preference
   */
  private getSystemTheme(): ThemeName {
    if (typeof window === 'undefined') return 'light';
    
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  /**
   * Listen for system theme changes
   */
  private setupSystemThemeListener(): void {
    window
      .matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', () => {
        if (this.currentTheme === 'system') {
          this.applyTheme('system');
        }
      });
  }

  /**
   * Apply a theme
   */
  public applyTheme(theme: ThemeName): void {
    if (!this.options.root) return;

    const root = this.options.root;
    const resolvedTheme = theme === 'system' ? this.getSystemTheme() : theme;

    // Suppress transitions for the two frames needed to commit the new tokens:
    // components that animate border colours would otherwise keep the previous
    // theme's border on the new surface and flash.
    root.classList.add(ThemeProvider.SWITCH_CLASS);

    // One write: removing the attribute first would briefly leave the root
    // without any theme tokens.
    root.setAttribute('data-theme', resolvedTheme);

    // Store the theme preference
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.options.storageKey!, theme);

      const release = () => root.classList.remove(ThemeProvider.SWITCH_CLASS);
      if (typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(release);
        });
      } else {
        window.setTimeout(release, 0);
      }
    } else {
      root.classList.remove(ThemeProvider.SWITCH_CLASS);
    }

    this.currentTheme = theme;
  }

  /**
   * Get the current theme
   */
  public getTheme(): ThemeName {
    return this.currentTheme;
  }

  /**
   * Get the actual theme (resolves 'system' to actual theme)
   */
  public getResolvedTheme(): ThemeName {
    if (this.currentTheme === 'system') {
      return this.getSystemTheme();
    }
    
    return this.currentTheme;
  }
}

// Export a singleton instance for easier usage
export const themeProvider = new ThemeProvider();

// Export default for tree-shaking
export default ThemeProvider; 