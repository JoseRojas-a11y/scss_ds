# Fundamentación Teórica y Metamodelo del DSL SCSS-DS

## 1. Bases Teóricas de los Lenguajes de Dominio Específico (DSL) Declarativos

Un **Lenguaje de Dominio Específico (DSL)** es un lenguaje informático con expresividad enfocada a un dominio de problema concreto, en contraste con los lenguajes de propósito general (GPL). En ingeniería de software moderna, los DSL se clasifican en:

- **DSL Externos:** Poseen gramática, léxico y compilador o intérprete propios (ej. SQL, Gherkin, CSS).
- **DSL Internos (Embebidos):** Se construyen sobre un lenguaje anfitrión aprovechando sus estructuras de datos, módulos y primitivas de abstracción para ofrecer una sintaxis fluida específica del dominio.

En el proyecto **SCSS-DS**, **Dart Sass (SCSS)** actúa como un **DSL declarativo compilado** especializado en el dominio de **Sistemas de Diseño Corporativos Multi-Marca**. En lugar de escribir hojas de estilo imperativas y repetitivas, el desarrollador declara *qué* tokens semánticos definen una marca (`$themes`), *cómo* se compone tipografía, elevación o escalas de componentes (`@include text-style(...)`, `@include elevation(...)`, `@include apply-modal-size(...)`, `@include avatar-size(...)`) y *qué* contratos estructurales comparte un componente (`@extend %ds-focus-ring`, `@extend %ds-surface-card`), delegando al motor de compilación (`src/core/`) la generación determinista de CSS Custom Properties (`--ds-*`) y selectores de tema (`:root`, `[data-theme="..."]`).

---

## 2. Justificación de SCSS frente a CSS Puro para *Theming* Multi-Marca

Aunque CSS moderno incorpora Custom Properties (`--var`), su uso directo sin una capa DSL presenta limitaciones críticas en sistemas de diseño empresariales:

| Criterio de Ingeniería | CSS Puro | DSL sobre Dart Sass (SCSS-DS) |
| :--- | :--- | :--- |
| **Fuente única de verdad** | Valores duplicados entre `:root`, temas y utilidades; sin estructuras tipo diccionario. | Mapas tipados centralizados (`$colors`, `$typography-scale`, `$spacing-scale`, `$themes`) consultados con `map-deep-get()`. |
| **Validación en compilación** | Errores tipográficos en nombres de variables o claves pasan silenciosos en tiempo de ejecución. | `map-deep-get()` emite `@error` descriptivo en compilación si falta una clave o nivel de mapa. |
| **Generación multi-marca** | Copiar y mantener manualmente bloques `[data-theme="..."]` completos por cada marca. | Un único bucle `@each $theme-name, $tokens in $themes` en `_theme-generator.scss` emite las 4 marcas automáticamente. |
| **Modularidad y encapsulación** | `@import` en CSS genera colisiones globales o peticiones secuenciales. | Sistema de módulos moderno (`@use` y `@forward`, con prohibición estricta de `@import` verificada por Jest). |
| **Reutilización y escalado de variantes** | Duplicación de propiedades de foco, reset, variantes y escalas (`sm`/`md`/`lg`) en cada selector. | `@extend %ds-*` agrupa selectores compartidos; `@each` sobre mapas (`$modal-sizes`, `$avatar-sizes`, `$toast-variants`) genera variantes sin repetición. |
| **Gobierno de accesibilidad** | Verificación manual externa propensa a regresiones visuales. | `build/wcag-validator.js` compila los temas vía API de Sass y aborta el build si algún par cae bajo `4.5:1`. |

---

## 3. Demostración de Abstracción: Comparativa SCSS vs. CSS Puro

### 3.1. Comparativa 1 — Generación Multi-Marca (`_theme-generator.scss` vs. CSS Puro)

En nuestro DSL, emitir las 4 marcas (`light`, `dark`, `brand-alt`, `brand-emerald`) requiere un único bucle declarativo de 7 líneas en `src/core/_theme-generator.scss`:

```scss
// --- ENFOQUE DSL (src/core/_theme-generator.scss) ---
@each $theme-name, $tokens in $themes {
  [data-theme='#{$theme-name}'] {
    @each $token-name, $value in $tokens {
      --ds-#{$token-name}: #{$value};
    }
  }
}
```

El CSS puro equivalente requiere declarar y mantener manualmente **134 líneas** (44 variables en `:root` + 17 tokens × 4 bloques `[data-theme='...']`):

```css
/* --- EQUIVALENTE EN CSS PURO (fragmento repetitivo) --- */
:root {
  --ds-font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --ds-text-base: 1rem;
  --ds-space-4: 1rem;
  --ds-radius-md: 0.5rem;
  --ds-bg-canvas: #f8fafc;
  /* ... +39 declaraciones manuales en :root ... */
}

[data-theme="light"] {
  --ds-bg-canvas: #f8fafc;
  --ds-bg-surface: #ffffff;
  --ds-text-primary: #0f172a;
  /* ... +14 declaraciones ... */
}

/* Bloques repetidos manualmente para [data-theme="dark"], [data-theme="brand-alt"] y [data-theme="brand-emerald"] */
```

### 3.2. Comparativa 2 — Escalado Declarativo de Componentes (`_modal.scss` vs. CSS Puro)

De manera análoga, en `src/components/_modal.scss` un único mapa `$modal-sizes` combinado con `@mixin apply-modal-size($cfg)` y `@each` expande automáticamente el ancho, radio, tipografía de título y cuerpo, padding y botón de cierre para `sm`, `md` y `lg`:

```scss
// --- ENFOQUE DSL (src/components/_modal.scss) ---
@each $size, $cfg in $modal-sizes {
  &--#{$size} {
    @include apply-modal-size($cfg);
  }
}
```

```css
/* --- EQUIVALENTE EXPANDIDO EN CSS PURO (solo para --sm, repetido ×3 para --md y --lg) --- */
.ds-modal--sm .ds-modal__dialog { max-width: 20rem; border-radius: 0.25rem; }
.ds-modal--sm .ds-modal__header { gap: 0.5rem; padding: 0.75rem 0.75rem; }
.ds-modal--sm .ds-modal__title  { font-size: 1rem; font-weight: 600; line-height: 1.25; }
.ds-modal--sm .ds-modal__close  { width: 1.625rem; height: 1.625rem; flex: 0 0 1.625rem; }
.ds-modal--sm .ds-modal__body   { font-size: 0.8rem; font-weight: 400; line-height: 1.5; padding: 0.75rem 0.75rem; }
.ds-modal--sm .ds-modal__footer { gap: 0.5rem; padding: 0.75rem 0.75rem; }
/* ... repetido íntegro para .ds-modal--md y .ds-modal--lg ... */
```

### 3.3. Métricas Reales del Proyecto Integrado (12+1 Componentes × 4 Marcas)

| Métrica Medida en el Repositorio | Enfoque SCSS-DS | CSS Puro Equivalente | Impacto |
| :--- | :--- | :--- | :--- |
| **Motor generador de temas** | **47 líneas** (`src/core/_theme-generator.scss`) | **134 líneas** de CSS expandido (44 vars en `:root` + 68 vars en 4 temas) | **~65% menos código** de infraestructura de theming |
| **Catálogo completo compilado** | **13 módulos SCSS** (`DemoChip` + 12 componentes UI), **0 colores hex/rgb fijos** | **1,551 líneas** de CSS expandido (**131 clases `.ds-*`**) → `30.0 KiB` minificado (`30,696 B`) | Cambio de marca en tiempo real sin recompilar componentes |
| **Costo de agregar una 4.ª marca** | **1 entrada** (19 líneas) en `src/tokens/_brands.scss` | Duplicar bloque CSS + auditar manualmente 12 componentes en la nueva marca | **1 único archivo editado**, 0 cambios en `src/core/`, `src/components/` o `build/` |
| **Gobierno de accesibilidad WCAG AA** | **28 pares** (7 críticos × 4 temas) validados automáticamente antes de Webpack | Revisión manual por pantalla y tema | **100% bloqueante** ante regresiones `< 4.5:1` |

---

## 4. Metamodelo del DSL SCSS-DS

### 4.1. Diagrama UML de Clases (Mermaid)

```mermaid
classDiagram
    direction TB

    class DesignSystem {
        +String name = "scss-ds"
        +String sassSyntax = "modern (@use/@forward)"
        +Boolean allowLegacyImport = false
        +compile() CSSBundle
    }

    class TokenMap {
        +String namespace
        +String category
        +lookup(keys) TokenValue
    }

    class ColorPalette {
        +String paletteName
        +Map~Number, HexColor~ steps
        +validateScale50to900() Boolean
    }

    class Theme {
        +String name
        +Boolean isDefault
        +emitCssScope() CSSRule
    }

    class SemanticToken {
        +String tokenName
        +HexColor resolvedHex
        +toCssCustomProperty() String
    }

    class Mixin {
        +String signature
        +expand(args) CSSDeclarations
    }

    class Placeholder {
        +String selector
        +extendInto(component) CSSRuleGroup
    }

    class Component {
        +String blockSelector
        +Boolean usesLiteralHex = false
        +renderVariant(variant) CSSRule
    }

    class AccessibilityValidator {
        +Number minContrastNormal = 4.5
        +validateAllThemes() ValidationReport
        +abortBuildOnFailure() ExitCode
    }

    DesignSystem "1" *-- "1..*" TokenMap : contiene
    DesignSystem "1" *-- "1..*" Theme : genera
    DesignSystem "1" *-- "13" Component : expone
    DesignSystem "1" --> "1" AccessibilityValidator : valida mediante

    TokenMap <|-- ColorPalette : especializa
    Theme "1" *-- "17" SemanticToken : mapea
    SemanticToken "*" --> "1" ColorPalette : referencia valor

    Component "*" --> "*" Mixin : invoca (@include)
    Component "*" --> "*" Placeholder : extiende (@extend)
    Component "*" ..> "*" SemanticToken : consume vía theme-var()

    AccessibilityValidator "1" --> "1..*" Theme : inspecciona [data-theme]
```

### 4.2. Restricciones Formales del Metamodelo (Invariantes)

1. **Completitud Semántica por Tema (`inv Theme`):**
   `self.semanticTokens->size() = 17` y todo tema declara los 17 identificadores obligatorios (`bg-canvas`, `bg-surface`, `bg-subtle`, `text-primary`, `text-secondary`, `text-inverse`, `border-default`, `border-strong`, `action-primary`, `action-primary-hover`, `action-primary-text`, `status-success-bg`, `status-success-text`, `status-warning-bg`, `status-warning-text`, `status-danger-bg`, `status-danger-text`).
2. **Invariante de Accesibilidad WCAG AA (`inv AccessibilityValidator`):**
   `forall t in Theme, p in CRITICAL_PAIRS | getContrastRatio(t[p.fg], t[p.bg]) >= 4.5`.
3. **Pureza del DSL en Componentes (`inv Component`):**
   `self.usesLiteralHex = false`; ningún componente bajo `src/components/` puede declarar valores `#hex` ni `rgb()`/`rgba()` y todos deben importar `@use '../core' as *;`, extender al menos un `%ds-*` e incluir al menos un `@mixin` (verificado automáticamente por `tests/theme-build.test.js`).
4. **Prohibición de `@import` (`inv DesignSystem`):**
   `self.allowLegacyImport = false`; toda composición de módulos en `src/` usa exclusivamente `@use` y `@forward`.

### 4.3. Tabla de Mapeo al 100%: Metamodelo ↔ Sintaxis Concreta SCSS/Node

| Elemento del Metamodelo | Tipo | Sintaxis Concreta en el DSL | Archivo(s) en el Repositorio |
| :--- | :--- | :--- | :--- |
| `DesignSystem` | Metaclase raíz | `@use 'core/theme-generator'; @use 'components';` + pipeline Webpack | `src/main.scss`, `webpack.config.js` |
| `TokenMap` | Metaclase | Mapas SCSS `$typography-scale`, `$font-families`, `$font-weights`, `$line-heights`, `$spacing-scale`, `$radii`, `$shadows` | `src/tokens/_typography.scss`, `src/tokens/_spacing.scss` |
| `TokenMap.lookup()` | Operación | `@function map-deep-get($map, $keys...)`, `token()`, `space()`, `font-size()`, `radius()`, `rem()` | `src/core/_functions.scss` |
| `ColorPalette` | Metaclase | Mapa anidado `$colors` (`neutral`, `primary`, `secondary`, `success`, `warning`, `danger`, `brand-alt-primary` en escala `50..900`) | `src/tokens/_colors.scss` |
| `Theme` | Metaclase | Entradas `'light'`, `'dark'`, `'brand-alt'`, `'brand-emerald'` en `$themes` + `@each $theme-name, $tokens in $themes` | `src/tokens/_brands.scss`, `src/core/_theme-generator.scss` |
| `SemanticToken` | Metaclase | Claves semánticas emitidas como `--ds-#{$token-name}: #{$value};` y consumidas con `theme-var($name)` | `src/tokens/_brands.scss`, `src/core/_theme-generator.scss`, `src/core/_functions.scss` |
| `Mixin` | Metaclase | `@mixin text-style`, `@mixin flex-center`, `@mixin elevation`, `@mixin respond-to`, `@mixin button-variant` (+ locales `apply-modal-size`, `avatar-size`) | `src/core/_mixins.scss`, `src/components/_modal.scss`, `src/components/_avatar.scss` |
| `Placeholder` | Metaclase | `%ds-reset`, `%ds-focus-ring`, `%ds-interactive`, `%ds-surface-card` | `src/core/_placeholders.scss` |
| `Component` | Metaclase | 13 módulos registrados con `@forward` (`_demo-chip`, `_button`, `_input`, `_badge`, `_card`, `_modal`, `_table`, `_tabs`, `_alert`, `_navbar`, `_dropdown`, `_toast`, `_avatar`) | `src/components/_index.scss` y `src/components/_*.scss` |
| `AccessibilityValidator` | Metaclase | `compileThemes()`, `hexToRgb()`, `getRelativeLuminance()`, `getContrastRatio()`, `validateThemes()`, `run()` | `build/wcag-validator.js` |
