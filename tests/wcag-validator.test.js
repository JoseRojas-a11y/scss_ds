const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  CRITICAL_PAIRS,
  WCAG_AA_NORMAL_TEXT,
  hexToRgb,
  getRelativeLuminance,
  getContrastRatio,
  extractThemesFromCss,
  compileThemes,
  validateThemes,
  run,
} = require('../build/wcag-validator');

describe('WCAG Validator', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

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

    it('normalizes uppercase hex values with whitespace and no leading hash', () => {
      // Arrange
      const hex = '  1D4ED8  ';

      // Act
      const rgb = hexToRgb(hex);

      // Assert
      expect(rgb).toEqual({ r: 29, g: 78, b: 216 });
    });

    it('throws Error on invalid hex strings', () => {
      // Arrange
      const invalidHex = 'not-a-color';

      // Act
      const act = () => hexToRgb(invalidHex);

      // Assert
      expect(act).toThrow('Invalid hex color');
    });

    it('throws TypeError when input is not a string', () => {
      // Arrange
      const invalidInputs = [null, undefined, 123456, {}];

      // Act & Assert
      for (const input of invalidInputs) {
        expect(() => hexToRgb(input)).toThrow(TypeError);
      }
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

    it('uses linear sRGB branch when channel ratio is <= 0.04045', () => {
      // Arrange
      const veryDarkGray = { r: 5, g: 5, b: 5 };
      const expectedChannel = 5 / 255 / 12.92;

      // Act
      const luminance = getRelativeLuminance(veryDarkGray);

      // Assert
      expect(luminance).toBeCloseTo(expectedChannel, 6);
    });

    it('weights pure RGB primaries according to ITU-R BT.709 coefficients', () => {
      // Arrange
      const red = { r: 255, g: 0, b: 0 };
      const green = { r: 0, g: 255, b: 0 };
      const blue = { r: 0, g: 0, b: 255 };

      // Act
      const lumRed = getRelativeLuminance(red);
      const lumGreen = getRelativeLuminance(green);
      const lumBlue = getRelativeLuminance(blue);

      // Assert
      expect(lumRed).toBeCloseTo(0.2126, 4);
      expect(lumGreen).toBeCloseTo(0.7152, 4);
      expect(lumBlue).toBeCloseTo(0.0722, 4);
    });

    it('computes 21:1 contrast ratio between black and white and 1:1 for equal colors', () => {
      // Arrange
      const black = '#000000';
      const white = '#ffffff';

      // Act
      const maxRatio = getContrastRatio(black, white);
      const minRatio = getContrastRatio(black, black);

      // Assert
      expect(maxRatio).toBeCloseTo(21, 2);
      expect(minRatio).toBeCloseTo(1, 5);
    });

    it('is symmetric regardless of foreground/background argument order', () => {
      // Arrange
      const colorA = '#115e59';
      const colorB = '#f0fdfa';

      // Act
      const ratioAB = getContrastRatio(colorA, colorB);
      const ratioBA = getContrastRatio(colorB, colorA);

      // Assert
      expect(ratioAB).toBeCloseTo(ratioBA, 6);
    });

    it('passes the WCAG AA 4.5:1 threshold at the #767676 on #ffffff boundary', () => {
      // Arrange
      const fg = '#767676';
      const bg = '#ffffff';

      // Act
      const ratio = getContrastRatio(fg, bg);

      // Assert
      expect(ratio).toBeGreaterThanOrEqual(WCAG_AA_NORMAL_TEXT);
      expect(ratio).toBeLessThan(4.6);
    });
  });

  describe('extractThemesFromCss', () => {
    it('extracts multiple data-theme blocks regardless of quote style', () => {
      // Arrange
      const sampleCss = `
        [data-theme="custom-a"] {
          --ds-bg-canvas: #ffffff;
          --ds-text-primary: #0f172a;
        }
        [data-theme='custom-b'] {
          --ds-bg-canvas: #0f172a;
          --ds-text-primary: #f8fafc;
        }
      `;

      // Act
      const parsed = extractThemesFromCss(sampleCss);

      // Assert
      expect(parsed).toEqual({
        'custom-a': {
          'bg-canvas': '#ffffff',
          'text-primary': '#0f172a',
        },
        'custom-b': {
          'bg-canvas': '#0f172a',
          'text-primary': '#f8fafc',
        },
      });
    });

    it('returns an empty object when CSS contains no data-theme selectors', () => {
      // Arrange
      const plainCss = ':root { --ds-space-4: 1rem; }';

      // Act
      const parsed = extractThemesFromCss(plainCss);

      // Assert
      expect(parsed).toEqual({});
    });
  });

  describe('validateThemes', () => {
    it('passes WCAG AA for all 4 compiled themes (light, dark, brand-alt, brand-emerald)', () => {
      // Arrange
      const themes = compileThemes();
      const expectedCheckCount = 4 * CRITICAL_PAIRS.length;

      // Act
      const report = validateThemes(themes);

      // Assert
      expect(Object.keys(themes)).toEqual(
        expect.arrayContaining(['light', 'dark', 'brand-alt', 'brand-emerald'])
      );
      expect(report.passed).toBe(true);
      expect(report.results).toHaveLength(expectedCheckCount);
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
      expect(canvasCheck.ratio).toBeLessThan(WCAG_AA_NORMAL_TEXT);
    });

    it('flags missing semantic tokens as FAIL with MISSING placeholder', () => {
      // Arrange
      const incompleteThemes = {
        incomplete: {
          'bg-canvas': '#ffffff',
        },
      };

      // Act
      const report = validateThemes(incompleteThemes, [
        { fg: 'text-primary', bg: 'bg-canvas', minRatio: WCAG_AA_NORMAL_TEXT },
      ]);

      // Assert
      expect(report.passed).toBe(false);
      expect(report.results).toEqual([
        {
          theme: 'incomplete',
          pair: 'text-primary on bg-canvas',
          fg: 'MISSING',
          bg: '#ffffff',
          ratio: 0,
          minRatio: WCAG_AA_NORMAL_TEXT,
          status: 'FAIL',
        },
      ]);
    });

    it('throws an error when no themes are provided', () => {
      // Arrange
      const emptyThemes = {};

      // Act
      const act = () => validateThemes(emptyThemes);

      // Assert
      expect(act).toThrow('No themes found to validate.');
    });
  });

  describe('run (CLI pipeline runner)', () => {
    it('returns exitCode 0 and passes when compiling the project themes', () => {
      // Arrange
      jest.spyOn(console, 'log').mockImplementation(() => {});
      jest.spyOn(console, 'table').mockImplementation(() => {});

      // Act
      const outcome = run();

      // Assert
      expect(outcome.exitCode).toBe(0);
      expect(outcome.passed).toBe(true);
      expect(outcome.results).toHaveLength(4 * CRITICAL_PAIRS.length);
    });

    it('returns exitCode 1 and reports errors when an SCSS theme violates WCAG AA', () => {
      // Arrange
      const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wcag-fail-'));
      const tempScss = path.join(tempDir, 'bad-theme.scss');
      fs.writeFileSync(
        tempScss,
        `[data-theme="bad"] {
          --ds-bg-canvas: #ffffff;
          --ds-bg-surface: #ffffff;
          --ds-text-primary: #e2e8f0;
          --ds-text-secondary: #e2e8f0;
          --ds-action-primary: #93c5fd;
          --ds-action-primary-text: #ffffff;
          --ds-status-success-bg: #dcfce7;
          --ds-status-success-text: #166534;
          --ds-status-warning-bg: #fef3c7;
          --ds-status-warning-text: #92400e;
          --ds-status-danger-bg: #fee2e2;
          --ds-status-danger-text: #991b1b;
        }`,
        'utf8'
      );

      jest.spyOn(console, 'log').mockImplementation(() => {});
      jest.spyOn(console, 'table').mockImplementation(() => {});
      const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      try {
        // Act
        const outcome = run(tempScss);

        // Assert
        expect(outcome.exitCode).toBe(1);
        expect(outcome.passed).toBe(false);
        expect(errorSpy).toHaveBeenCalled();
      } finally {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    });
  });
});
