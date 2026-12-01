# Especificación Técnica: Base Inicial del Proyecto SCSS-DS (Design System con Theming Dinámico)

> **Instrucción para la IA de Desarrollo:** Actúa como un Arquitecto Frontend Senior especialista en Sass/SCSS, Webpack, Storybook y Accesibilidad Web (WCAG). Tu objetivo es construir desde cero la **Base Inicial (Fundación)** del proyecto `scss-ds`, dejándola 100% funcional, compilando sin errores, con el repositorio Git inicializado en la rama `main` y lista para que 4 desarrolladores trabajen en paralelo sin bloqueos ni conflictos.

---

## 1. Contexto y Arquitectura Tecnológica
El proyecto es un **Sistema de Diseño Corporativo Multi-Marca** usando **Dart Sass (SCSS)** como Lenguaje de Dominio Específico (DSL) declarativo sobre CSS.

* **Entorno:** Node.js v20+ (LTS) y npm.
* **DSL:** Dart Sass (`sass` v1.77+, sintaxis moderna con `@use` y `@forward`; **prohibido usar `@import`**).
* **Bundler / Build:** Webpack 5 (`webpack`, `webpack-cli`, `sass-loader`, `css-loader`, `mini-css-extract-plugin`, `css-minimizer-webpack-plugin`).
* **Documentación Interactiva:** Storybook 8 (`@storybook/html-webpack5`) usando **HTML + Vanilla JS** (sin frameworks pesados).
* **Testing:** Jest (`jest`) para pruebas unitarias (estructura AAA / FIRST).
* **Accesibilidad:** Script/Plugin personalizado en Node.js integrado al pipeline de Webpack que valida automáticamente el contraste **WCAG AA** (`>= 4.5:1` para texto normal y `>= 3.0:1` para texto grande/bordes UI) y **aborta el build** si algún tema falla.

---

## 2. Estructura Exacta del Repositorio a Generar

Crea exactamente esta estructura de carpetas y archivos:

```text
scss-ds/
├── .storybook/
│   ├── main.js                   # Configuración Storybook HTML-Webpack5
│   └── preview.js                # Selector global de temas (Toolbar: light, dark, brand-alt)
├── build/
│   └── wcag-validator.js         # Validador automático de contraste WCAG AA (bloqueante)
├── docs/                         # Carpeta reservada para documentación formal (Integrante 4)
│   └── .gitkeep
├── features/                     # Carpeta reservada para escenarios Gherkin BDD (Integrante 4)
│   └── .gitkeep
├── src/
│   ├── tokens/
│   │   ├── _index.scss           # Re-exporta todos los tokens con @forward
│   │   ├── _colors.scss          # Paletas escalonadas 50-900 en SCSS maps
│   │   ├── _typography.scss      # Escala tipográfica modular en SCSS map
│   │   ├── _spacing.scss         # Escala de espaciado (0 a 16) en SCSS map
│   │   └── _brands.scss          # Map maestro de temas: light, dark, brand-alt
│   ├── core/
│   │   ├── _index.scss           # Re-exporta funciones, mixins y placeholders
│   │   ├── _functions.scss       # map-deep-get, token(), rem(), contrast-ratio()
│   │   ├── _mixins.scss          # Mixins de foco, elevación, tipografía, responsive, estados
│   │   ├── _placeholders.scss    # Placeholders %ds-* para @extend justificado
│   │   └── _theme-generator.scss # Bucles @each/@for que generan los 3 temas sin duplicar CSS
│   ├── components/
│   │   ├── _index.scss           # Punto de registro de componentes (solo incluye _demo-chip)
│   │   └── _demo-chip.scss       # 1 componente plantilla de referencia para el equipo
│   └── main.scss                 # Entrypoint principal de Webpack
├── stories/
│   └── DemoChip.stories.js       # Historia plantilla en Storybook
├── tests/
│   └── wcag-validator.test.js    # Test inicial (smoke test) para verificar Jest
├── .gitignore
├── jest.config.js
├── package.json
├── README.md                     # Versión inicial con instrucciones de arranque
└── webpack.config.js             # Compilación SCSS -> CSS minificado + sourcemaps + WCAG check
```

---

## 3. Especificaciones Detalladas por Módulo

### 3.1. `package.json` y Scripts Obligatorios
Configura los siguientes scripts en `package.json`:
* `"build"`: Ejecuta el validador WCAG AA y luego compila con Webpack en modo producción (`node build/wcag-validator.js && webpack --mode production`).
* `"build:dev"`: Compila en modo desarrollo con watch (`webpack --mode development --watch`).
* `"validate:wcag"`: Ejecuta únicamente `node build/wcag-validator.js`.
* `"storybook"`: Levanta Storybook en el puerto `6006` (`storybook dev -p 6006`).
* `"build-storybook"`: Genera la versión estática de Storybook en `storybook-static/` para despliegue público.
* `"test"`: Ejecuta Jest (`jest`).
* `"test:coverage"`: Ejecuta Jest con reporte de cobertura (`jest --coverage`).

### 3.2. Design Tokens (`src/tokens/`)
Todos los tokens deben estar centralizados estrictamente en **SCSS maps**:
1. **`_colors.scss`**: Definir paletas escalonadas del `50` al `900` (`50, 100, 200, 300, 400, 500, 600, 700, 800, 900`) para:
   * `neutral` (escala de grises)
   * `primary` (azul corporativo)
   * `secondary` (índigo/teal)
   * `success` (verde)
   * `warning` (ámbar)
   * `danger` (rojo)
   * `brand-alt-primary` (púrpura/violeta para la 3.ª marca)
2. **`_typography.scss`**: Map `$typography-scale` con escala modular (ratio `1.25`) para `xs`, `sm`, `base` (`1rem`), `lg`, `xl`, `2xl`, `3xl`, además de familias tipográficas (`sans`, `mono`), pesos (`regular`, `medium`, `semibold`, `bold`) y alturas de línea (`tight`, `normal`, `relaxed`).
3. **`_spacing.scss`**: Map `$spacing-scale` basado en múltiplos de `4px` (`0`, `1: 0.25rem`, `2: 0.5rem`, `3: 0.75rem`, `4: 1rem`, `5: 1.25rem`, `6: 1.5rem`, `8: 2rem`, `10: 2.5rem`, `12: 3rem`, `16: 4rem`), más `$radii` (`none`, `sm`, `md`, `lg`, `full`) y `$shadows` (`sm`, `md`, `lg`).
4. **`_brands.scss`**: Map maestro `$themes` con **3 temas** (`light`, `dark`, `brand-alt`). Cada tema debe mapear los siguientes **tokens semánticos** (garantizando matemáticamente contraste WCAG AA `>= 4.5:1`):
   * `bg-canvas`, `bg-surface`, `bg-subtle`
   * `text-primary`, `text-secondary`, `text-inverse`
   * `border-default`, `border-strong`
   * `action-primary`, `action-primary-hover`, `action-primary-text`
   * `status-success-bg`, `status-success-text`
   * `status-warning-bg`, `status-warning-text`
   * `status-danger-bg`, `status-danger-text`
   * **Regla crítica (Criterio de éxito del DSL):** Agregar una 4.ª marca en el futuro debe requerir únicamente agregar una nueva entrada en este map `$themes` sin tocar ningún otro archivo.

### 3.3. Motor Core del DSL (`src/core/`)
1. **`_functions.scss`**:
   * `map-deep-get($map, $keys...)`: Acceso seguro a mapas anidados con `@error` descriptivo si la clave no existe.
   * `space($key)`: Devuelve el valor de `$spacing-scale`.
   * `font-size($key)`: Devuelve el tamaño de `$typography-scale`.
   * `radius($key)`: Devuelve el borde de `$radii`.
   * `theme-var($name)`: Devuelve `var(--ds-#{$name})`.
2. **`_placeholders.scss`**: Definir placeholders reutilizables para uso justificado de `@extend`:
   * `%ds-reset`: `box-sizing: border-box; margin: 0; padding: 0; font-family: var(--ds-font-sans);`
   * `%ds-focus-ring`: Estado `:focus-visible` accesible con `outline: 2px solid var(--ds-action-primary); outline-offset: 2px;`
   * `%ds-interactive`: Transiciones suaves (`transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease; cursor: pointer;`).
   * `%ds-surface-card`: Fondo `var(--ds-bg-surface)`, borde `1px solid var(--ds-border-default)`, `border-radius: var(--ds-radius-md)`.
3. **`_mixins.scss`**:
   * `@mixin text-style($size, $weight: regular, $leading: normal)`
   * `@mixin flex-center($gap: 2)`
   * `@mixin elevation($level: sm)`
   * `@mixin respond-to($breakpoint)` (usando map de breakpoints `sm`, `md`, `lg`, `xl`)
   * `@mixin button-variant($bg-var, $text-var, $hover-var)`
4. **`_theme-generator.scss`**:
   * Usar `@each $theme-name, $tokens in $themes` para generar automáticamente:
     * `:root` (usando `light` como tema por defecto).
     * `[data-theme="#{$theme-name}"]` con todas las variables CSS `--ds-#{$token-name}: #{$value};`.
   * Generar también en `:root` las variables estáticas de tipografía, espaciado y radios recorriendo sus respectivos maps con `@each`.
   * **Cero CSS duplicado manualmente.**

### 3.4. Validador Automático WCAG AA (`build/wcag-validator.js`)
Crea un módulo Node.js exportable (para poder testearlo con Jest) y ejecutable por CLI:
1. Compila o lee los valores hexadecimales resueltos de cada tema (`light`, `dark`, `brand-alt`) desde el CSS generado o mediante la API de `sass.compile()`.
2. Implementa las funciones matemáticas oficiales de W3C:
   * `hexToRgb(hex)`
   * `getRelativeLuminance(rgb)`
   * `getContrastRatio(hex1, hex2)`
3. Verifica automáticamente los pares críticos en **todos los temas** presentes:
   * `text-primary` sobre `bg-canvas` (`>= 4.5`)
   * `text-primary` sobre `bg-surface` (`>= 4.5`)
   * `text-secondary` sobre `bg-surface` (`>= 4.5`)
   * `action-primary-text` sobre `action-primary` (`>= 4.5`)
   * `status-success-text` sobre `status-success-bg` (`>= 4.5`)
   * `status-warning-text` sobre `status-warning-bg` (`>= 4.5`)
   * `status-danger-text` sobre `status-danger-bg` (`>= 4.5`)
4. Imprime una tabla clara en consola con el ratio obtenido y estado (`PASS` / `FAIL`). Si algún par falla, imprime el error detallado y termina con `process.exit(1)` para detener el build de Webpack.

### 3.5. Pipeline de Webpack (`webpack.config.js`)
* Entrypoint: `./src/main.scss`.
* Output: `dist/scss-ds.min.css` y su sourcemap `dist/scss-ds.min.css.map` (`devtool: 'source-map'`).
* Usar `MiniCssExtractPlugin` y `CssMinimizerPlugin` para garantizar la minificación real.
* Eliminar el archivo `.js` vacío residual o mantenerlo limpio en `dist/`.

### 3.6. Storybook (`.storybook/`)
* En `.storybook/preview.js`, configurar `globalTypes.theme` con un menú desplegable en la barra superior de Storybook que permita cambiar entre `light`, `dark` y `brand-alt` en tiempo real.
* Agregar un `decorator` global que envuelva cada historia en un contenedor con `data-theme="${context.globals.theme}"` y fondo `var(--ds-bg-canvas)` + color `var(--ds-text-primary)`.
* Importar `../src/main.scss` (o el CSS compilado) para que los estilos se apliquen en vivo.

### 3.7. Componente Plantilla (`DemoChip`)
* `src/components/_demo-chip.scss`: Demuestra el uso idiomático de `@use '../core' as *;`, `@extend %ds-reset;`, `@mixin text-style(sm, medium);` y `theme-var(...)`.
* `stories/DemoChip.stories.js`: Demuestra cómo documentar un componente en Storybook con `argTypes`, `args`, variantes y documentación automática (`tags: ['autodocs']`).

---

## 4. Criterios de Verificación antes de Entregar
Antes de dar por terminada la Base Inicial, ejecuta y verifica que los siguientes comandos pasen sin errores:
1. `npm install`
2. `npm run build` → Debe validar WCAG AA en los 3 temas (`PASS`), generar `dist/scss-ds.min.css` y `dist/scss-ds.min.css.map`.
3. `npm test` → Debe pasar el test inicial en Jest.
4. `npm run build-storybook` → Debe compilar Storybook sin errores.
5. Inicializa el repositorio Git (`git init`), crea la rama `main` y haz el commit inicial: `chore: initial foundation (tokens, core DSL, webpack, WCAG validator, storybook)`.