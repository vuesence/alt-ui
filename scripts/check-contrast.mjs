#!/usr/bin/env node
/**
 * WCAG contrast gate for alt-ui semantic color tokens.
 *
 * Resolves the token graph (tokens/colors.css + theme/*.css) for every
 * shipped theme and checks that each foreground/background pair used by
 * user-facing text or UI meets WCAG 2.1 AA:
 *
 *   - 4.5:1 for normal text
 *   - 3:1   for large text and UI components
 *
 * The list below is intentionally explicit: it mirrors the pairs used by
 * AltButton variants and the functional status colors. Adding a new
 * semantic pair to a component should come with a line here.
 *
 * Usage:
 *   node scripts/check-contrast.mjs
 *
 * Exit code is 1 when any pair falls below its required ratio, so the
 * script can be wired into CI / prepublish as a gate.
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const stylesDir = resolve(repoRoot, "src/styles");

/** Minimum ratio for normal text. */
const AA_NORMAL = 4.5;
/** Minimum ratio for large text and UI component boundaries. */
const AA_LARGE = 3;

/**
 * Foreground/background pairs that must hold in every theme.
 * [label, fgToken, bgToken, minRatio]
 */
const PAIRS = [
  // Body text on content surfaces (text-{1,2,3} x surface-{1,2,3})
  ["text-1 on surface-1", "--alt-c-text-1", "--alt-c-surface-1", AA_NORMAL],
  ["text-1 on surface-2", "--alt-c-text-1", "--alt-c-surface-2", AA_NORMAL],
  ["text-1 on surface-3", "--alt-c-text-1", "--alt-c-surface-3", AA_NORMAL],
  ["text-2 on surface-1", "--alt-c-text-2", "--alt-c-surface-1", AA_NORMAL],
  ["text-2 on surface-2", "--alt-c-text-2", "--alt-c-surface-2", AA_NORMAL],
  ["text-2 on surface-3", "--alt-c-text-2", "--alt-c-surface-3", AA_NORMAL],
  ["text-3 on surface-1", "--alt-c-text-3", "--alt-c-surface-1", AA_NORMAL],
  ["text-3 on surface-2", "--alt-c-text-3", "--alt-c-surface-2", AA_NORMAL],
  ["text-3 on surface-3", "--alt-c-text-3", "--alt-c-surface-3", AA_NORMAL],

  // Outline button labels on surface-1
  [
    "primary outline label",
    "--alt-c-brand-1-600",
    "--alt-c-surface-1",
    AA_NORMAL,
  ],
  [
    "secondary-brand outline label",
    "--alt-c-brand-2-700",
    "--alt-c-surface-1",
    AA_NORMAL,
  ],
  [
    "accent outline label",
    "--alt-c-brand-3-600",
    "--alt-c-surface-1",
    AA_NORMAL,
  ],

  // Functional status text on surface-1
  ["success text", "--alt-c-success", "--alt-c-surface-1", AA_NORMAL],
  ["warning text", "--alt-c-warning", "--alt-c-surface-1", AA_NORMAL],
  ["danger text", "--alt-c-danger", "--alt-c-surface-1", AA_NORMAL],
  ["info text", "--alt-c-info", "--alt-c-surface-1", AA_NORMAL],
  ["attention text", "--alt-c-attention", "--alt-c-surface-1", AA_NORMAL],

  // White labels on solid (filled) button backgrounds
  [
    "white on primary solid",
    "--alt-c-white",
    "--alt-c-brand-1-solid",
    AA_NORMAL,
  ],
  [
    "white on primary solid hover",
    "--alt-c-white",
    "--alt-c-brand-1-solid-hover",
    AA_NORMAL,
  ],
  [
    "white on primary solid active",
    "--alt-c-white",
    "--alt-c-brand-1-solid-active",
    AA_NORMAL,
  ],
  [
    "white on secondary-brand solid",
    "--alt-c-white",
    "--alt-c-brand-2-solid",
    AA_NORMAL,
  ],
  [
    "white on secondary-brand solid hover",
    "--alt-c-white",
    "--alt-c-brand-2-solid-hover",
    AA_NORMAL,
  ],
  [
    "white on secondary-brand solid active",
    "--alt-c-white",
    "--alt-c-brand-2-solid-active",
    AA_NORMAL,
  ],
  [
    "white on accent solid",
    "--alt-c-white",
    "--alt-c-brand-3-solid",
    AA_NORMAL,
  ],
  [
    "white on accent solid hover",
    "--alt-c-white",
    "--alt-c-brand-3-solid-hover",
    AA_NORMAL,
  ],
  [
    "white on accent solid active",
    "--alt-c-white",
    "--alt-c-brand-3-solid-active",
    AA_NORMAL,
  ],
  [
    "white on success solid",
    "--alt-c-white",
    "--alt-c-success-solid",
    AA_NORMAL,
  ],
  [
    "white on warning solid",
    "--alt-c-white",
    "--alt-c-warning-solid",
    AA_NORMAL,
  ],
  ["white on danger solid", "--alt-c-white", "--alt-c-danger-solid", AA_NORMAL],
  ["white on info solid", "--alt-c-white", "--alt-c-info-solid", AA_NORMAL],
  [
    "white on attention solid",
    "--alt-c-white",
    "--alt-c-attention-solid",
    AA_NORMAL,
  ],
];

/**
 * AltButton must keep wiring its variants to the AA-safe tokens.
 * Without this, the token gate could stay green while the component
 * silently falls back to a low-contrast primitive shade.
 */
const COMPONENT_WIRING = [
  {
    file: "src/components/base/AltButton.vue",
    mustContain: [
      "var(--alt-c-brand-1-solid)",
      "var(--alt-c-brand-2-solid)",
      "var(--alt-c-brand-2-700)",
      "var(--alt-c-brand-3-solid)",
    ],
  },
];

/**
 * Rule-scoped wiring: the declarations must live in the selector that owns
 * the soft-tone chip variant, not merely somewhere in the component file.
 */
const COMPONENT_RULES = [
  {
    file: "src/components/base/AltChip.vue",
    rules: [
      {
        selector: ".alt-chip.soft.primary",
        declarations: {
          "--chip-bg": "var(--alt-c-brand-soft)",
          "--chip-color": "var(--alt-c-brand-text)",
        },
      },
      {
        selector: ".alt-chip.soft.success",
        declarations: {
          "--chip-bg": "var(--alt-c-success-soft)",
          "--chip-color":
            "color-mix(in srgb, var(--alt-c-success) 78%, var(--alt-c-text-1))",
        },
      },
      {
        selector: ".alt-chip.soft.warning",
        declarations: {
          "--chip-bg": "var(--alt-c-warning-soft)",
          "--chip-color":
            "color-mix(in srgb, var(--alt-c-warning) 78%, var(--alt-c-text-1))",
        },
      },
    ],
  },
];

function normalizeCss(value) {
  return value
    .replace(/\s+/g, " ")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .replace(/;\s*$/, "")
    .trim();
}

function findRuleBody(source, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = source.match(new RegExp(`${escaped}\\s*\\{([^}]*)\\}`));
  return match ? match[1] : null;
}

/**
 * Owner-approved exceptions, keyed by `${theme}:${label}`.
 *
 * No active overrides: dark text-3 now passes AA-normal on surface-1..3 and
 * light/contrast pairs are checked at AA-normal directly.
 */
const AA_OVERRIDES = new Map();

function read(relativePath) {
  return readFileSync(resolve(stylesDir, relativePath), "utf8");
}

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Extract `--token: value;` declarations into a Map. Last one wins. */
function parseDeclarations(css) {
  const declarations = new Map();
  const re = /(--[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let match;
  while ((match = re.exec(stripComments(css)))) {
    declarations.set(match[1], match[2].trim());
  }
  return declarations;
}

function merge(...maps) {
  const merged = new Map();
  for (const map of maps) {
    for (const [key, value] of map) {
      merged.set(key, value);
    }
  }
  return merged;
}

function hexToRgb(hex) {
  let value = hex.replace("#", "");
  if (value.length === 3) {
    value = value
      .split("")
      .map((char) => char + char)
      .join("");
  }
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex, bgHex) {
  const fg = relativeLuminance(fgHex);
  const bg = relativeLuminance(bgHex);
  const [lighter, darker] = fg > bg ? [fg, bg] : [bg, fg];
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Resolve a token to a hex color by following `var(--x)` chains.
 * Returns null for values the gate cannot reason about (color-mix, rgba).
 */
function resolveToken(name, declarations, seen = new Set()) {
  const raw = declarations.get(name);
  if (!raw) {
    return null;
  }
  if (seen.has(name)) {
    return null;
  }
  seen.add(name);

  const varMatch = raw.match(/^var\(\s*(--[a-z0-9-]+)\s*\)$/i);
  if (varMatch) {
    return resolveToken(varMatch[1], declarations, seen);
  }

  const hexMatch = raw.match(/#[0-9a-f]{3,8}\b/i);
  return hexMatch ? hexMatch[0] : null;
}

/**
 * Brand-1 ramps live in the consuming brand's tokens.css (so white-label
 * brands keep their hue in dark/contrast themes). The standalone gate checks
 * against the default blue ramp so a missing brand override is still visible.
 */
const DEFAULT_BRAND_RAMPS = {
  dark: {
    "--alt-c-brand-1-300": "#1a3568",
    "--alt-c-brand-1-400": "#2a5090",
    "--alt-c-brand-1-600": "#5a9af8",
    "--alt-c-brand-1-700": "#7ab2fa",
    "--alt-c-brand-1-800": "#a0c9fc",
  },
  contrast: {
    "--alt-c-brand-1-300": "#2563a8",
    "--alt-c-brand-1-400": "#4a90e0",
    "--alt-c-brand-1-500": "#6cb4ff",
    "--alt-c-brand-1-600": "#8ac4ff",
    "--alt-c-brand-1-700": "#a8d4ff",
    "--alt-c-brand-1-800": "#c6e4ff",
    "--alt-c-brand-1-solid": "#2563eb",
    "--alt-c-brand-1-solid-hover": "#1d4ed8",
    "--alt-c-brand-1-solid-active": "#1e40af",
  },
};

function buildTheme(themeName, themeFile) {
  const fallback = new Map(
    Object.entries(DEFAULT_BRAND_RAMPS[themeName] ?? {})
  );
  return merge(
    parseDeclarations(read("tokens/colors.css")),
    fallback,
    parseDeclarations(read(themeFile))
  );
}

const themes = {
  light: buildTheme("light", "theme/light.css"),
  dark: buildTheme("dark", "theme/dark.css"),
  contrast: buildTheme("contrast", "theme/contrast.css"),
};

let failures = 0;

function line(text) {
  process.stdout.write(`${text}\n`);
}

for (const [themeName, declarations] of Object.entries(themes)) {
  line(`\n${themeName.toUpperCase()}`);
  line("-".repeat(74));
  line(
    `${"pair".padEnd(34)}${"fg".padEnd(10)}${"bg".padEnd(10)}${"ratio".padEnd(8)}result`
  );

  for (const [label, fgToken, bgToken, requiredMin] of PAIRS) {
    const fg = resolveToken(fgToken, declarations);
    const bg = resolveToken(bgToken, declarations);

    if (!fg || !bg) {
      failures += 1;
      line(
        `${label.padEnd(34)}${(fg ?? "?").padEnd(10)}${(bg ?? "?").padEnd(10)}${"—".padEnd(8)}MISSING TOKEN`
      );
      continue;
    }

    const override = AA_OVERRIDES.get(`${themeName}:${label}`);
    const min = override ? override.minRatio : requiredMin;
    const ratio = contrastRatio(fg, bg);
    const pass = ratio >= min;
    if (!pass) {
      failures += 1;
    }
    const verdict = pass
      ? override
        ? `PASS (override ${override.minRatio}:1 — ${override.reason})`
        : "PASS"
      : `FAIL (min ${min})`;
    line(
      `${label.padEnd(34)}${fg.padEnd(10)}${bg.padEnd(10)}${ratio.toFixed(2).padEnd(8)}${verdict}`
    );
  }
}

// system-dark is checked as a real pass/fail gate since LIS-842: its dark
// branch uses the explicit dark text ramp (text-1..3) and must stay AA on
// surface-1..3.
const systemCss = read("theme/system.css");
const systemDarkStart = systemCss.indexOf(
  "@media (prefers-color-scheme: dark)"
);
const systemContrastStart = systemCss.indexOf(
  "@media (prefers-contrast: more)"
);
const systemDarkBlock =
  systemDarkStart === -1
    ? ""
    : systemCss.slice(
        systemDarkStart,
        systemContrastStart === -1 ? undefined : systemContrastStart
      );
const systemDarkDeclarations = merge(
  parseDeclarations(read("tokens/colors.css")),
  parseDeclarations(systemDarkBlock)
);

line("\nSYSTEM-DARK (pass/fail)");
line("-".repeat(74));
for (const level of ["1", "2", "3"]) {
  const fg = resolveToken(`--alt-c-text-${level}`, systemDarkDeclarations);
  for (const surface of ["1", "2", "3"]) {
    const bg = resolveToken(
      `--alt-c-surface-${surface}`,
      systemDarkDeclarations
    );
    const ratio = fg && bg ? contrastRatio(fg, bg) : null;
    const pass = ratio !== null && ratio >= AA_NORMAL;
    if (!pass) {
      failures += 1;
    }
    line(
      `text-${level} on surface-${surface}`.padEnd(34) +
        `${fg ?? "?"}`.padEnd(10) +
        `${bg ?? "?"}`.padEnd(10) +
        `${ratio === null ? "—" : ratio.toFixed(2)}:1`.padEnd(8) +
        (ratio === null ? "MISSING TOKEN" : pass ? "PASS" : `FAIL (min ${AA_NORMAL})`)
    );
  }
}

line("\nCOMPONENT WIRING");
line("-".repeat(74));
for (const check of COMPONENT_WIRING) {
  const source = readFileSync(resolve(repoRoot, check.file), "utf8");
  const missing = check.mustContain.filter((token) => !source.includes(token));
  if (missing.length > 0) {
    failures += 1;
    line(`FAIL ${check.file} is missing: ${missing.join(", ")}`);
  } else {
    line(`PASS ${check.file} uses the AA-safe variant tokens`);
  }
}

line("\nCOMPONENT RULES");
line("-".repeat(74));
for (const check of COMPONENT_RULES) {
  const source = readFileSync(resolve(repoRoot, check.file), "utf8");
  for (const rule of check.rules) {
    const body = findRuleBody(source, rule.selector);
    const problems = [];
    for (const [property, expected] of Object.entries(rule.declarations)) {
      const declarationMatch = body?.match(
        new RegExp(
          `${property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*:\\s*([^;]+);`
        )
      );
      const actual = declarationMatch
        ? normalizeCss(declarationMatch[1])
        : null;
      if (actual !== expected) {
        problems.push(
          `${property}: expected ${expected}, got ${actual ?? "missing"}`
        );
      }
    }
    if (problems.length > 0) {
      failures += 1;
      line(`FAIL ${check.file} ${rule.selector}: ${problems.join("; ")}`);
    } else {
      line(`PASS ${check.file} ${rule.selector}`);
    }
  }
}

line("\nTEXT HIERARCHY");
line("-".repeat(74));
for (const [themeName, declarations] of Object.entries(themes)) {
  const surface = resolveToken("--alt-c-surface-1", declarations);
  // Emphasis is contrast against the theme surface, not raw luminance: in the
  // light theme the primary text is the darkest value, in the dark theme the
  // brightest. Either way ratio(text-1) > ratio(text-2) > ratio(text-3).
  const levels = ["--alt-c-text-1", "--alt-c-text-2", "--alt-c-text-3"].map(
    (token) => {
      const hex = resolveToken(token, declarations);
      return {
        token,
        hex,
        ratio: hex && surface ? contrastRatio(hex, surface) : null,
      };
    }
  );

  const unresolvable = levels.filter((level) => level.ratio === null);
  if (unresolvable.length > 0) {
    failures += 1;
    line(
      `FAIL ${themeName}: ${unresolvable.map((level) => level.token).join(", ")} unresolved`
    );
    continue;
  }

  const [first, second, third] = levels;
  const ordered = first.ratio > second.ratio && second.ratio > third.ratio;
  if (!ordered) {
    failures += 1;
  }
  line(
    `${themeName.padEnd(10)}${levels
      .map(
        (level) =>
          `${level.token.slice(-1)}=${level.hex} (${level.ratio.toFixed(2)}:1)`
      )
      .join("  ")}  ${ordered ? "PASS" : "FAIL (emphasis must fall 1 > 2 > 3)"}`
  );
}

line("");
if (failures > 0) {
  line(`Contrast gate failed: ${failures} problem(s).`);
  process.exit(1);
}
line("Contrast gate passed: all pairs meet WCAG AA.");
