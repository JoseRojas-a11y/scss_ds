# Fundamentación Teórica y Metamodelo del DSL SCSS-DS

## 1. Bases Teóricas de los Lenguajes de Dominio Específico (DSL) Declarativos

Un **Lenguaje de Dominio Específico (DSL)** es un lenguaje informático con expresividad enfocada a un dominio de problema concreto, en contraste con los lenguajes de propósito general (GPL). En ingeniería de software moderna, los DSL se clasifican en:

- **DSL Externos:** Poseen gramática, léxico y compilador o intérprete propios (ej. SQL, Gherkin, CSS).
- **DSL Internos (Embebidos):** Se construyen sobre un lenguaje anfitrión aprovechando sus estructuras de datos, módulos y primitivas de abstracción para ofrecer una sintaxis fluida específica del dominio.

En el proyecto **SCSS-DS**, **Dart Sass (SCSS)** actúa como un **DSL declarativo interno/compilado** especializado en el dominio de **Sistemas de Diseño Corporativos Multi-Marca**. En lugar de escribir hojas de estilo imperativas y repetitivas, el desarrollador declara *qué* tokens semánticos definen una marca (`$themes`), *cómo* se compone tipografía o elevación (`@include text-style(...)`, `@include elevation(...)`) y *qué* contratos estructurales comparte un componente (`@extend %ds-focus-ring`), delegando al motor de compilación (`src/core/`) la generación determinista de CSS Custom Properties (`--ds-*`) y selectores de tema (`:root`, `[data-theme="..."]`).

---

## 2. Justificación de SCSS frente a CSS Puro para *Theming* Multi-Marca

Aunque CSS moderno incorpora Custom Properties (`--var`), su uso directo sin una capa DSL presenta limitaciones críticas en sistemas de diseño empresariales:

| Criterio de Ingeniería | CSS Puro | DSL sobre Dart Sass (SCSS-DS) |
| :--- | :--- | :--- |
| **Fuente única de verdad** | Valores duplicados entre `:root`, temas y utilidades; sin estructuras tipo diccionario. | Mapas tipados centralizados (`$colors`, `$typography-scale`, `$spacing-scale`, `$themes`) consultados con `map-deep-get()`. |
| **Validación en compilación** | Errores tipográficos en nombres de variables o claves pasan silenciosos en tiempo de ejecución. | `map-deep-get()` emite `@error` descriptivo en compilación si falta una clave o nivel de mapa. |
| **Generación multi-marca** | Copiar y mantener manualmente bloques `[data-theme="..."]` completos por cada marca. | Un único bucle `@each $theme-name, $tokens in $themes` en `_theme-generator.scss` emite todas las marcas. |
| **Modularidad y encapsulación** | `@import` en CSS genera peticiones HTTP o colisiones globales de nombres. | Sistema de módulos moderno (`@use` y `@forward`, con prohibición estricta de `@import`). |
| **Reutilización de estilos** | Duplicación de propiedades de foco, reset y transiciones en cada selector. | `@extend %ds-*` agrupa selectores compartidos sin duplicar declaraciones; `@mixin` parametriza variantes. |
| **Gobierno de accesibilidad** | Verificación manual externa propensa a regresiones visuales. | `build/wcag-validator.js` compila los temas vía API de Sass y aborta el build si algún par cae bajo `4.5:1`. |

---

## 3. Demostración de Abstracción: Comparativa SCSS vs. CSS Puro

### 3.1. Comparativa Lado a Lado de Código Real

En nuestro DSL, agregar una marca y emitir todas las variables del sistema requiere únicamente declarar su diccionario semántico en `src/tokens/_brands.scss`, mientras `src/core/_theme-generator.scss` realiza la expansión automática:

```scss
// --- ENFOQUE DSL (src/core/_theme-generator.scss: líneas 40-46) ---
@each $theme-name, $tokens in $themes {
  [data-theme='#{$theme-name}'] {
    @each $token-name, $value in $tokens {
      --ds-#{$token-name}: #{$value};
    }
  }
}
```

El CSS puro equivalente que habría que escribir y mantener manualmente para soportar las 4 marcas actuales (`light`, `dark`, `brand-alt`, `brand-emerald`) y las variables estáticas de `:root` se expande a decenas de declaraciones repetitivas:

```css
/* --- EQUIVALENTE EN CSS PURO (fragmento manual repetitivo) --- */
:root {
  --ds-font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --ds-text-base: 1rem;
  --ds-space-4: 1rem;
  --ds-radius-md: 0.5rem;
  --ds-bg-canvas: #f8fafc;
  --ds-bg-surface: #ffffff;
  /* ... +35 declaraciones manuales en :root ... */
}

[data-theme='light'] {
  --ds-bg-canvas: #f8fafc;
  --ds-bg-surface: #ffffff;
  --ds-bg-subtle: #f1f5f9;
  --ds-text-primary: #0f172a;
  /* ... +13 variables ... */
}

[data-theme='dark'] {
  --ds-bg-canvas: #0f172a;
  --ds-bg-surface: #1e293b;
  --ds-bg-subtle: #334155;
  --ds-text-primary: #f8fafc;
  /* ... +13 variables ... */
}

/* Mismo bloque repetido manualmente para [data-theme='brand-alt'] y [data-theme='brand-emerald'] */
```

De forma análoga, en los componentes (`src/components/_demo-chip.scss`), una sola línea idiomática del DSL encapsula múltiples reglas CSS y contratos de accesibilidad:

```scss
// --- COMPONENTE EN DSL ---
.ds-demo-chip {
  @extend %ds-reset;
  @extend %ds-interactive;
  @extend %ds-focus-ring;
  @include text-style(sm, medium);
  @include flex-center(1);
  padding: space(1) space(3);
  border-radius: radius(full);
}
```

```css
/* --- EQUIVALENTE EXPANDIDO EN CSS PURO --- */
.ds-demo-chip {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: var(--ds-font-sans);
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 500;
  line-height: 1.5;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
}
.ds-demo-chip:focus-visible {
  outline: 2px solid var(--ds-action-primary);
  outline-offset: 2px;
}
```

### 3.2. Métricas Reales de Reducción y Mantenibilidad

| Métrica | Enfoque SCSS-DS | Enfoque CSS Puro Equivalente | Impacto |
| :--- | :--- | :--- | :--- |
| **Motor generador de temas** | 46 líneas en `_theme-generator.scss` | ~110+ líneas de custom properties explícitas (44 variables en `:root` + 17 × 4 temas = **112 declaraciones**) | **~59% menos código** de infraestructura de theming |
| **Costo de agregar una 4.ª marca** | **1 entrada** (19 líneas) en `src/tokens/_brands.scss` | Copiar un bloque CSS completo + actualizar manualmente documentación/validaciones | **1 único archivo editado**, 0 cambios en componentes o motor |
| **Detección de regresiones de contraste** | Automática y bloqueante (28 pares en 4 temas por `npm run build`) | Auditoría manual por pantalla y tema | **100% de pares críticos** verificados en cada build |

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
    DesignSystem "1" *-- "1..*" Component : expone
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
   `self.semanticTokens->size() = 17` y todo tema debe declarar exactamente los 17 identificadores obligatorios (`bg-canvas`, `bg-surface`, `bg-subtle`, `text-primary`, `text-secondary`, `text-inverse`, `border-default`, `border-strong`, `action-primary`, `action-primary-hover`, `action-primary-text`, `status-success-bg`, `status-success-text`, `status-warning-bg`, `status-warning-text`, `status-danger-bg`, `status-danger-text`).
2. **Invariante de Accesibilidad WCAG AA (`inv AccessibilityValidator`):**
   `forall t in Theme, p in CRITICAL_PAIRS | getContrastRatio(t[p.fg], t[p.bg]) >= 4.5`.
3. **Pureza del DSL en Componentes (`inv Component`):**
   `self.usesLiteralHex = false` y todo consumo de color, espacio, tamaño o radio debe resolverse mediante `theme-var(...)`, `space(...)`, `font-size(...)`, `radius(...)` o `@mixin` / `@extend %ds-*`.
4. **Prohibición de `@import` (`inv DesignSystem`):**
   `self.allowLegacyImport = false`; toda composición de módulos en `src/` usa exclusivamente `@use` y `@forward`.

### 4.3. Tabla de Mapeo al 100%: Metamodelo ↔ Sintaxis Concreta SCSS/Node

| Elemento del Metamodelo | Tipo | Sintaxis Concreta en el DSL | Archivo(s) en el Repositorio |
| :--- | :--- | :--- | :--- |
| `DesignSystem` | Metaclase raíz | `@use 'core/theme-generator'; @use 'components';` + pipeline Webpack | `src/main.scss`, `webpack.config.js` |
| `TokenMap` | Metaclase | Mapas SCSS `$typography-scale`, `$font-families`, `$font-weights`, `$line-heights`, `$spacing-scale`, `$radii`, `$shadows` | `src/tokens/_typography.scss`, `src/tokens/_spacing.scss` |
| `TokenMap.lookup()` | Operación | `@function map-deep-get($map, $keys...)`, `token()`, `space()`, `font-size()`, `radius()` | `src/core/_functions.scss` |
| `ColorPalette` | Metaclase | Mapa anidado `$colors` (`neutral`, `primary`, `secondary`, `success`, `warning`, `danger`, `brand-alt-primary` con pasos `50..900`) | `src/tokens/_colors.scss` |
| `Theme` | Metaclase | Entradas `'light'`, `'dark'`, `'brand-alt'`, `'brand-emerald'` en `$themes` + `@each $theme-name, $tokens in $themes` | `src/tokens/_brands.scss`, `src/core/_theme-generator.scss` |
| `SemanticToken` | Metaclase | Claves `'bg-canvas'`, `'text-primary'`, `'action-primary'`, etc. emitidas como `--ds-#{$token-name}: #{$value};` y leídas vía `theme-var($name)` | `src/tokens/_brands.scss`, `src/core/_theme-generator.scss`, `src/core/_functions.scss` |
| `Mixin` | Metaclase | `@mixin text-style`, `@mixin flex-center`, `@mixin elevation`, `@mixin respond-to`, `@mixin button-variant` | `src/core/_mixins.scss` |
| `Placeholder` | Metaclase | `%ds-reset`, `%ds-focus-ring`, `%ds-interactive`, `%ds-surface-card` | `src/core/_placeholders.scss` |
| `Component` | Metaclase | Reglas `.ds-<nombre>` con `@use '../core' as *;`, `@extend %ds-*` y `@include ...` registradas vía `@forward` | `src/components/_demo-chip.scss`, `src/components/_index.scss` y bloques UI |
| `AccessibilityValidator` | Metaclase | `compileThemes()`, `getRelativeLuminance()`, `getContrastRatio()`, `validateThemes()`, `run()` | `build/wcag-validator.js` |
