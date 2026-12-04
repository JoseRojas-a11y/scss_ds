const fs = require('fs');
const path = require('path');
const sass = require('sass');
const { extractThemesFromCss } = require('../build/wcag-validator');

const ROOT_DIR = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT_DIR, 'src');
const COMPONENTS_DIR = path.join(SRC_DIR, 'components');
const STORIES_DIR = path.join(ROOT_DIR, 'stories');
const THEME_GENERATOR_ENTRY = path.join(SRC_DIR, 'core/_theme-generator.scss');
const MAIN_ENTRY = path.join(SRC_DIR, 'main.scss');

const EXPECTED_THEMES = ['light', 'dark', 'brand-alt', 'brand-emerald'];
const REQUIRED_SEMANTIC_TOKENS = [
  'bg-canvas',
  'bg-surface',
  'bg-subtle',
  'text-primary',
  'text-secondary',
  'text-inverse',
  'border-default',
  'border-strong',
  'action-primary',
  'action-primary-hover',
  'action-primary-text',
  'status-success-bg',
  'status-success-text',
  'status-warning-bg',
  'status-warning-text',
  'status-danger-bg',
  'status-danger-text',
];

const EXPECTED_COMPONENT_BLOCKS = [
  '.ds-demo-chip',
  // Bloque UI A (Integrante 1)
  '.ds-button',
  '.ds-field',
  '.ds-badge',
  '.ds-card',
  // Bloque UI B (Integrante 2)
  '.ds-modal',
  '.ds-table',
  '.ds-tabs',
  '.ds-alert',
  // Bloque UI C (Integrante 3)
  '.ds-navbar',
  '.ds-dropdown',
  '.ds-toast',
  '.ds-avatar',
];

const EXPECTED_VARIANT_SELECTORS = [
  '.ds-button--primary',
  '.ds-button--danger',
  '.ds-button--lg',
  '.ds-field--focus',
  '.ds-field--error',
  '.ds-badge--pill',
  '.ds-card--elevated',
  '.ds-modal--sm .ds-modal__title',
  '.ds-modal--md .ds-modal__title',
  '.ds-modal--lg .ds-modal__title',
  '.ds-table--striped',
  '.ds-table--compact',
  '.ds-tabs--pills',
  '.ds-tabs--full-width',
  '.ds-alert--danger',
  '.ds-navbar--sticky',
  '.ds-dropdown--align-end',
  '.ds-toast--success',
  '.ds-avatar--xl',
  '.ds-avatar--rounded',
];

function collectScssFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectScssFiles(fullPath));
    } else if (entry.name.endsWith('.scss')) {
      files.push(fullPath);
    }
  }

  return files;
}

describe('SCSS Theme Build, Component Catalog & DSL Core', () => {
  describe('Full SCSS compilation', () => {
    it('compiles src/main.scss without errors and emits all 13 component blocks', () => {
      // Arrange
      const entry = MAIN_ENTRY;

      // Act
      const { css } = sass.compile(entry, { style: 'expanded' });

      // Assert
      expect(css).toBeTruthy();
      expect(css).toContain(':root');
      for (const selector of EXPECTED_COMPONENT_BLOCKS) {
        expect(css).toContain(selector);
      }
    });

    it('emits variant and size modifiers across Blocks A, B, and C', () => {
      // Arrange
      const entry = MAIN_ENTRY;

      // Act
      const { css } = sass.compile(entry, { style: 'expanded' });

      // Assert
      for (const selector of EXPECTED_VARIANT_SELECTORS) {
        expect(css).toContain(selector);
      }
    });

    it('scales Modal typography unconditionally across sm, md, and lg without media overrides', () => {
      // Arrange
      const modalEntry = path.join(COMPONENTS_DIR, '_modal.scss');

      // Act
      const { css } = sass.compile(modalEntry, { style: 'expanded' });

      // Assert
      expect(css).not.toContain('@media');
      expect(css).toMatch(/\.ds-modal--sm\s+\.ds-modal__title\s*\{[^}]*font-size:\s*1rem;/);
      expect(css).toMatch(/\.ds-modal--md\s+\.ds-modal__title\s*\{[^}]*font-size:\s*1\.563rem;/);
      expect(css).toMatch(/\.ds-modal--lg\s+\.ds-modal__title\s*\{[^}]*font-size:\s*1\.953rem;/);
    });

    it('emits static design tokens and default light theme variables in :root', () => {
      // Arrange
      const entry = THEME_GENERATOR_ENTRY;

      // Act
      const { css } = sass.compile(entry, { style: 'expanded' });

      // Assert
      expect(css).toContain('--ds-font-sans:');
      expect(css).toContain('--ds-text-base: 1rem;');
      expect(css).toContain('--ds-space-4: 1rem;');
      expect(css).toContain('--ds-radius-md: 0.5rem;');
      expect(css).toContain('--ds-shadow-sm:');
      expect(css).toContain('--ds-bg-canvas: #f8fafc;');
    });

    it('generates all 4 themes with all 17 required semantic tokens', () => {
      // Arrange
      const entry = THEME_GENERATOR_ENTRY;

      // Act
      const { css } = sass.compile(entry, { style: 'expanded' });
      const themes = extractThemesFromCss(css);

      // Assert
      expect(Object.keys(themes)).toEqual(expect.arrayContaining(EXPECTED_THEMES));
      for (const themeName of EXPECTED_THEMES) {
        const themeTokens = themes[themeName];
        for (const tokenName of REQUIRED_SEMANTIC_TOKENS) {
          expect(themeTokens[tokenName]).toMatch(/^#[0-9a-fA-F]{6}$/);
        }
      }
    });
  });

  describe('DSL Core Functions', () => {
    it('resolves space(), font-size(), radius(), rem(), theme-var(), and contrast-ratio()', () => {
      // Arrange
      const scssSnippet = `
        @use 'core' as *;
        .dsl-probe {
          padding: space(4);
          font-size: font-size(base);
          border-radius: radius(md);
          width: rem(24);
          color: theme-var('action-primary');
          --probe-contrast: #{contrast-ratio(#000000, #ffffff)};
        }
      `;

      // Act
      const { css } = sass.compileString(scssSnippet, {
        loadPaths: [SRC_DIR],
        style: 'expanded',
      });

      // Assert
      expect(css).toContain('padding: 1rem;');
      expect(css).toContain('font-size: 1rem;');
      expect(css).toContain('border-radius: 0.5rem;');
      expect(css).toContain('width: 1.5rem;');
      expect(css).toContain('color: var(--ds-action-primary);');
      expect(css).toContain('--probe-contrast: 21;');
    });

    it('throws a descriptive Sass error when map-deep-get queries a missing key', () => {
      // Arrange
      const invalidSnippet = `
        @use 'core' as *;
        .invalid {
          color: map-deep-get($colors, 'neutral', 9999);
        }
      `;

      // Act
      const act = () => sass.compileString(invalidSnippet, { loadPaths: [SRC_DIR] });

      // Assert
      expect(act).toThrow(/Key "9999" was not found/);
    });
  });

  describe('Modern Dart Sass & Storybook Catalog Rules', () => {
    it('does not use deprecated @import directives anywhere under src/', () => {
      // Arrange
      const scssFiles = collectScssFiles(SRC_DIR);

      // Act & Assert
      expect(scssFiles.length).toBeGreaterThan(0);
      for (const filePath of scssFiles) {
        const content = fs.readFileSync(filePath, 'utf8');
        expect(content).not.toMatch(/^\s*@import\b/m);
      }
    });

    it('enforces idiomatic DSL usage (core @use, @extend, @include, zero hardcoded colors) across all 13 components', () => {
      // Arrange
      const componentFiles = fs
        .readdirSync(COMPONENTS_DIR)
        .filter((f) => f.endsWith('.scss') && f !== '_index.scss');

      // Act & Assert
      expect(componentFiles).toHaveLength(13);
      for (const file of componentFiles) {
        const raw = fs.readFileSync(path.join(COMPONENTS_DIR, file), 'utf8');
        const stripped = raw.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');

        expect(raw).toMatch(/@use\s+['"]\.\.\/core['"]\s+as\s+\*;/);
        expect(stripped).toMatch(/@extend\s+%ds-/);
        expect(stripped).toMatch(/@include\s+/);
        expect(stripped).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
        expect(stripped).not.toMatch(/\brgba?\s*\(/);
      }
    });

    it('ensures every Storybook file exports a uniform AllVariants gallery story', () => {
      // Arrange
      const storyFiles = fs
        .readdirSync(STORIES_DIR)
        .filter((f) => f.endsWith('.stories.js'));

      // Act & Assert
      expect(storyFiles).toHaveLength(13);
      for (const file of storyFiles) {
        const content = fs.readFileSync(path.join(STORIES_DIR, file), 'utf8');
        expect(content).toMatch(/^export const AllVariants\s*=/m);
      }
    });
  });
});
