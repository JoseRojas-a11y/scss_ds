const {
  hexToRgb,
  getRelativeLuminance,
  getContrastRatio,
  extractThemesFromCss,
  compileThemes,
  validateThemes,
} = require('../build/wcag-validator');

describe('WCAG Validator', () => {
  describe('hexToRgb', () => {
    it('parses 6-digit hex colors accurately', () => {
      // Arrange
      const hex = '#0f172a';

      // Act
      const rgb = hexToRgb(hex);

      // Assert
      expect(rgb).toEqual({ r: 15, g: 23, b: 42 });
    });

    it('parses 3-digit shorthand hex colors', () => {
      // Arrange
      const hex = '#fff';

      // Act
      const rgb = hexToRgb(hex);

      // Assert
      expect(rgb).toEqual({ r: 255, g: 255, b: 255 });
    });

    it('throws on invalid hex strings', () => {
      // Arrange
      const invalidHex = 'not-a-color';

      // Act & Assert
      expect(() => hexToRgb(invalidHex)).toThrow('Invalid hex color');
    });
  });

  describe('getRelativeLuminance & getContrastRatio', () => {
    it('computes 0 luminance for black and 1 luminance for white', () => {
      // Arrange
      const black = { r: 0, g: 0, b: 0 };
      const white = { r: 255, g: 255, b: 255 };

      // Act
      const blackLum = getRelativeLuminance(black);
      const whiteLum = getRelativeLuminance(white);

      // Assert
      expect(blackLum).toBe(0);
      expect(whiteLum).toBe(1);
    });

    it('computes 21:1 contrast ratio between black and white', () => {
      // Arrange
      const black = '#000000';
      const white = '#ffffff';

      // Act
      const ratio = getContrastRatio(black, white);

      // Assert
      expect(ratio).toBeCloseTo(21, 2);
    });
  });

  describe('extractThemesFromCss', () => {
    it('extracts data-theme blocks and --ds-* custom properties', () => {
      // Arrange
      const sampleCss = `
        [data-theme="custom"] {
          --ds-bg-canvas: #ffffff;
          --ds-text-primary: #0f172a;
        }
      `;

      // Act
      const parsed = extractThemesFromCss(sampleCss);

      // Assert
      expect(parsed).toEqual({
        custom: {
          'bg-canvas': '#ffffff',
          'text-primary': '#0f172a',
        },
      });
    });
  });

  describe('validateThemes', () => {
    it('passes WCAG AA for all compiled themes (light, dark, brand-alt)', () => {
      // Arrange
      const themes = compileThemes();

      // Act
      const report = validateThemes(themes);

      // Assert
      expect(Object.keys(themes)).toEqual(
        expect.arrayContaining(['light', 'dark', 'brand-alt'])
      );
      expect(report.passed).toBe(true);
      expect(report.results.every((item) => item.status === 'PASS')).toBe(true);
    });

    it('flags a low-contrast pair as FAIL', () => {
      // Arrange
      const failingThemes = {
        broken: {
          'bg-canvas': '#ffffff',
          'bg-surface': '#ffffff',
          'text-primary': '#cbd5e1',
          'text-secondary': '#475569',
          'action-primary': '#1d4ed8',
          'action-primary-text': '#ffffff',
          'status-success-bg': '#dcfce7',
          'status-success-text': '#166534',
          'status-warning-bg': '#fef3c7',
          'status-warning-text': '#92400e',
          'status-danger-bg': '#fee2e2',
          'status-danger-text': '#991b1b',
        },
      };

      // Act
      const report = validateThemes(failingThemes);

      // Assert
      expect(report.passed).toBe(false);
      const canvasCheck = report.results.find(
        (r) => r.pair === 'text-primary on bg-canvas'
      );
      expect(canvasCheck.status).toBe('FAIL');
      expect(canvasCheck.ratio).toBeLessThan(4.5);
    });
  });
});
