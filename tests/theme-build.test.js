const fs = require('fs');
const path = require('path');
const sass = require('sass');
const { extractThemesFromCss } = require('../build/wcag-validator');

const SRC_DIR = path.resolve(__dirname, '../src');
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

describe('SCSS Theme Build & DSL Core', () => {
  describe('Full SCSS compilation', () => {
    it('compiles src/main.scss without errors and emits CSS variables and components', () => {
      // Arrange
      const entry = MAIN_ENTRY;

      // Act
      const result = sass.compile(entry, { style: 'expanded' });

      // Assert
      expect(result.css).toBeTruthy();
      expect(result.css).toContain(':root');
      expect(result.css).toContain('.ds-demo-chip');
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

  describe('Modern Dart Sass architecture rules', () => {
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
  });
});
