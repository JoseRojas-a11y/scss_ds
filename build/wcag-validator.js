'use strict';

const path = require('path');
const sass = require('sass');

const DEFAULT_THEME_ENTRY = path.resolve(__dirname, '../src/core/_theme-generator.scss');
const WCAG_AA_NORMAL_TEXT = 4.5;

const CRITICAL_PAIRS = [
  { fg: 'text-primary', bg: 'bg-canvas', minRatio: WCAG_AA_NORMAL_TEXT },
  { fg: 'text-primary', bg: 'bg-surface', minRatio: WCAG_AA_NORMAL_TEXT },
  { fg: 'text-secondary', bg: 'bg-surface', minRatio: WCAG_AA_NORMAL_TEXT },
  { fg: 'action-primary-text', bg: 'action-primary', minRatio: WCAG_AA_NORMAL_TEXT },
  { fg: 'status-success-text', bg: 'status-success-bg', minRatio: WCAG_AA_NORMAL_TEXT },
  { fg: 'status-warning-text', bg: 'status-warning-bg', minRatio: WCAG_AA_NORMAL_TEXT },
  { fg: 'status-danger-text', bg: 'status-danger-bg', minRatio: WCAG_AA_NORMAL_TEXT },
];

/**
 * Convert a 3- or 6-character hex color string into an { r, g, b } object.
 * @param {string} hex
 * @returns {{ r: number, g: number, b: number }}
 */
function hexToRgb(hex) {
  if (typeof hex !== 'string') {
    throw new TypeError(`Expected hex string, received ${typeof hex}`);
  }

  let normalized = hex.trim().replace(/^#/, '');
  if (normalized.length === 3) {
    normalized = normalized
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid hex color: "${hex}"`);
  }

  const intVal = parseInt(normalized, 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
}

/**
 * Calculate relative luminance per WCAG 2.x specification.
 * @param {{ r: number, g: number, b: number }} rgb
 * @returns {number}
 */
function getRelativeLuminance({ r, g, b }) {
  const linearize = (channel) => {
    const sRGB = channel / 255;
    return sRGB <= 0.04045 ? sRGB / 12.92 : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };

  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Compute WCAG 2.x contrast ratio between two hex colors.
 * @param {string} hex1
 * @param {string} hex2
 * @returns {number}
 */
function getContrastRatio(hex1, hex2) {
  const lum1 = getRelativeLuminance(hexToRgb(hex1));
  const lum2 = getRelativeLuminance(hexToRgb(hex2));
  const lighter = Math.max(lum1, lum2);
  const darker = Math.min(lum1, lum2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Extract [data-theme="<name>"] custom properties (--ds-*) from compiled CSS.
 * @param {string} css
 * @returns {Record<string, Record<string, string>>}
 */
function extractThemesFromCss(css) {
  const themes = {};
  const themeBlockRegex = /\[data-theme=["']?([a-zA-Z0-9_-]+)["']?\]\s*\{([^}]*)\}/g;
  let blockMatch;

  while ((blockMatch = themeBlockRegex.exec(css)) !== null) {
    const themeName = blockMatch[1];
    const body = blockMatch[2];
    const tokens = {};
    const varRegex = /--ds-([a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
    let varMatch;

    while ((varMatch = varRegex.exec(body)) !== null) {
      tokens[varMatch[1]] = varMatch[2].trim();
    }

    themes[themeName] = tokens;
  }

  return themes;
}

/**
 * Compile the SCSS theme generator and return resolved theme maps.
 * @param {string} [entryPath]
 * @returns {Record<string, Record<string, string>>}
 */
function compileThemes(entryPath = DEFAULT_THEME_ENTRY) {
  const result = sass.compile(entryPath, { style: 'expanded' });
  return extractThemesFromCss(result.css);
}

/**
 * Validate all critical foreground/background pairs across all themes.
 * @param {Record<string, Record<string, string>>} themes
 * @param {Array<{ fg: string, bg: string, minRatio: number }>} [pairs]
 * @returns {{ passed: boolean, results: Array<object> }}
 */
function validateThemes(themes, pairs = CRITICAL_PAIRS) {
  const themeNames = Object.keys(themes);
  if (themeNames.length === 0) {
    throw new Error('No themes found to validate.');
  }

  const results = [];
  let passed = true;

  for (const themeName of themeNames) {
    const tokens = themes[themeName];

    for (const pair of pairs) {
      const fgHex = tokens[pair.fg];
      const bgHex = tokens[pair.bg];

      if (!fgHex || !bgHex) {
        passed = false;
        results.push({
          theme: themeName,
          pair: `${pair.fg} on ${pair.bg}`,
          fg: fgHex || 'MISSING',
          bg: bgHex || 'MISSING',
          ratio: 0,
          minRatio: pair.minRatio,
          status: 'FAIL',
        });
        continue;
      }

      const ratio = getContrastRatio(fgHex, bgHex);
      const ok = ratio >= pair.minRatio;
      if (!ok) {
        passed = false;
      }

      results.push({
        theme: themeName,
        pair: `${pair.fg} on ${pair.bg}`,
        fg: fgHex,
        bg: bgHex,
        ratio: Number(ratio.toFixed(2)),
        minRatio: pair.minRatio,
        status: ok ? 'PASS' : 'FAIL',
      });
    }
  }

  return { passed, results };
}

function formatTable(results) {
  const tableRows = results.map((item) => ({
    Theme: item.theme,
    Pair: item.pair,
    Foreground: item.fg,
    Background: item.bg,
    Ratio: `${item.ratio}:1`,
    Required: `>= ${item.minRatio}:1`,
    Status: item.status,
  }));
  console.table(tableRows);
}

function run(entryPath = DEFAULT_THEME_ENTRY) {
  const themes = compileThemes(entryPath);
  const report = validateThemes(themes);

  console.log('\n=== WCAG AA Contrast Validation Report ===');
  formatTable(report.results);

  if (!report.passed) {
    const failures = report.results.filter((r) => r.status === 'FAIL');
    console.error(
      `\n[WCAG VALIDATOR ERROR] ${failures.length} contrast check(s) failed WCAG AA requirements:`
    );
    for (const failure of failures) {
      console.error(
        `  - [${failure.theme}] ${failure.pair} (${failure.fg} on ${failure.bg}) => ${failure.ratio}:1 < ${failure.minRatio}:1`
      );
    }
    return { ...report, exitCode: 1 };
  }

  console.log(
    `[WCAG VALIDATOR] All ${report.results.length} contrast checks passed across ${Object.keys(themes).length} theme(s).\n`
  );
  return { ...report, exitCode: 0 };
}

if (require.main === module) {
  try {
    const outcome = run();
    if (outcome.exitCode !== 0) {
      process.exit(outcome.exitCode);
    }
  } catch (err) {
    console.error('[WCAG VALIDATOR FATAL]', err.message);
    process.exit(1);
  }
}

module.exports = {
  CRITICAL_PAIRS,
  WCAG_AA_NORMAL_TEXT,
  hexToRgb,
  getRelativeLuminance,
  getContrastRatio,
  extractThemesFromCss,
  compileThemes,
  validateThemes,
  run,
};
