# Especificación de Requisitos — SCSS-DS

Este documento formaliza el Caso de Uso principal (`UC-001`) y las Historias de Usuario clave (`US-01`, `US-02`, `US-03`) siguiendo el formato estructurado del Laboratorio 09a, trazables directamente hacia las especificaciones Gherkin en `features/` y las pruebas automatizadas en `tests/`.

---

## 1. Caso de Uso Principal (`UC-001`)

| Campo | Descripción |
| :--- | :--- |
| **ID** | `UC-001` |
| **Nombre** | Compilar Sistema de Diseño Multi-Marca con Validación Automática WCAG AA |
| **Actores** | **Actor Primario:** Desarrollador Frontend / Arquitecto del Design System.<br>**Actor Secundario:** Pipeline de Build (`node build/wcag-validator.js` + Webpack 5 / GitHub Actions CI). |
| **Descripción** | El sistema compila las definiciones declarativas en Dart Sass (`src/tokens/`, `src/core/`, los 13 módulos de `src/components/`), verifica automáticamente que los 4 temas definidos cumplan contraste WCAG AA (`>= 4.5:1`) y genera el bundle CSS minificado de producción con sourcemap. |
| **Precondiciones** | 1. Node.js v20+ y las dependencias del proyecto (`npm install`) están instalados.<br>2. El archivo `src/tokens/_brands.scss` define el mapa maestro `$themes` con las marcas corporativas activas.<br>3. Todos los componentes están registrados mediante `@forward` en `src/components/_index.scss` usando sintaxis moderna (`@use`/`@forward`). |
| **Flujo Principal (Éxito)** | 1. El desarrollador o pipeline ejecuta `npm run build`.<br>2. El script `build/wcag-validator.js` invoca `sass.compile()` sobre `src/core/_theme-generator.scss`.<br>3. El validador extrae todos los bloques `[data-theme="<nombre>"]` y sus variables `--ds-*`.<br>4. Para cada tema encontrado (`light`, `dark`, `brand-alt`, `brand-emerald`), el validador calcula luminancia relativa y ratio de contraste sobre los 7 pares críticos (`CRITICAL_PAIRS`), totalizando 28 comprobaciones.<br>5. Todas las comprobaciones superan el umbral `>= 4.5:1`; el validador imprime la tabla de reporte con estado `PASS` y retorna código de salida `0`.<br>6. Webpack 5 compila `src/main.scss` (4 temas + 13 componentes / 131 clases `.ds-*`) usando `sass-loader` (`api: 'modern'`), `css-loader`, `MiniCssExtractPlugin` y `CssMinimizerPlugin`.<br>7. El pipeline emite `dist/scss-ds.min.css` (~30 KiB) y `dist/scss-ds.min.css.map`, eliminando cualquier artefacto `.js` residual mediante `RemoveEmptyJsPlugin`. |
| **Flujos Alternativos** | **FA-1: Contraste insuficiente (`< 4.5:1`) o token faltante:**<br>En el paso 4, si al menos un par obtiene un ratio `< 4.5:1` o un token aparece como `MISSING`, el validador marca el caso como `FAIL`, imprime en `stderr` el tema, par y ratio obtenido, y finaliza con `process.exit(1)`. Webpack **no se ejecuta** y el build queda bloqueado.<br><br>**FA-2: Clave inexistente en token o breakpoint:**<br>En los pasos 2 o 6, si un componente consulta una clave inexistente mediante `map-deep-get()`, `space()`, `font-size()`, `radius()` o `@include respond-to()`, Dart Sass lanza `@error` descriptivo detallando la clave faltante y las claves válidas disponibles, abortando la compilación.<br><br>**FA-3: Incorporación de una nueva marca corporativa:**<br>Antes del paso 1, el desarrollador añade una nueva entrada en `$themes` dentro de `src/tokens/_brands.scss` (ej. `brand-emerald`). En los pasos 2–6, tanto `_theme-generator.scss` como `wcag-validator.js` descubren y compilan automáticamente la nueva marca para los 12 componentes UI sin editar ningún otro archivo. |
| **Postcondiciones** | **En caso de éxito:** Existen los archivos `dist/scss-ds.min.css` y `dist/scss-ds.min.css.map` listos para distribución, con los 12+1 componentes y los 4 temas verificados bajo WCAG AA.<br>**En caso de fallo:** El proceso termina con código distinto de `0` y no se emite código CSS inválido a `dist/`. |
| **Reglas de Negocio** | **RN-01:** El contraste mínimo para texto normal es `4.5:1` (WCAG 2.x Nivel AA).<br>**RN-02:** Todo tema debe mapear los 17 tokens semánticos estándar.<br>**RN-03:** Está prohibido el uso de `@import` en todo `src/`.<br>**RN-04:** Los componentes en `src/components/` no pueden usar colores hex/rgb literales; deben usar `theme-var(...)`, `@extend %ds-*` y `@include`.<br>**RN-05:** Agregar una nueva marca solo debe requerir editar `src/tokens/_brands.scss`. |

---

## 2. Historias de Usuario (`US-01`, `US-02`, `US-03`)

### `US-01` — Generación automática de temas corporativos desde mapas SCSS
**Como** desarrollador frontend del sistema de diseño,
**Quiero** que los tokens tipográficos, de espaciado y semánticos definidos en mapas SCSS se transformen automáticamente en CSS Custom Properties dentro de `:root` y `[data-theme="..."]`,
**Para** evitar duplicación manual de CSS y garantizar consistencia visual en los 12 componentes UI del catálogo.

#### Criterios de Aceptación (`US-01`)
1. **Escenario 1 (Tokens estáticos y tema por defecto en `:root`):**
   - **Given** que existen los mapas en `src/tokens/` y el tema `'light'` en `$themes`,
   - **When** se compila `src/core/_theme-generator.scss` con Dart Sass,
   - **Then** el bloque `:root` debe declarar las variables `--ds-font-*`, `--ds-text-*`, `--ds-space-*`, `--ds-radius-*`, `--ds-shadow-*` y los 17 tokens resueltos de `light`.
2. **Escenario 2 (Iteración automática sobre marcas y compilación de componentes):**
   - **Given** que `$themes` contiene las 4 marcas (`light`, `dark`, `brand-alt`, `brand-emerald`) y `src/components/_index.scss` registra los 13 módulos,
   - **When** se compila `src/main.scss`,
   - **Then** cada marca genera su bloque `[data-theme='<nombre>']` con los 17 tokens hexadecimales válidos y se emiten los estilos de todos los componentes (`Button` a `Avatar`).

---

### `US-02` — Bloqueo automático del build ante fallos de contraste WCAG AA
**Como** responsable de calidad y accesibilidad web,
**Quiero** que el script `build/wcag-validator.js` calcule automáticamente el ratio de contraste de cada tema compilado y detenga el build si algún par crítico incumple `>= 4.5:1`,
**Para** prevenir despliegues con problemas de legibilidad para personas con baja visión.

#### Criterios de Aceptación (`US-02`)
1. **Escenario 1 (Validación exitosa en todos los temas):**
   - **Given** que los 4 temas activos cumplen un ratio `>= 4.5:1` en los 7 pares críticos (`text-primary on bg-canvas`, `text-primary on bg-surface`, `text-secondary on bg-surface`, `action-primary-text on action-primary`, `status-success-text on status-success-bg`, `status-warning-text on status-warning-bg`, `status-danger-text on status-danger-bg`),
   - **When** se ejecuta `npm run build`,
   - **Then** la consola muestra estado `PASS` para los 28 pares evaluados y Webpack genera `dist/scss-ds.min.css`.
2. **Escenario 2 (Rechazo bloqueante ante contraste bajo o token omitido):**
   - **Given** un tema con una combinación de texto `#cbd5e1` sobre fondo `#ffffff` (ratio `< 4.5:1`) o con un token faltante,
   - **When** se ejecuta el validador WCAG AA,
   - **Then** el par afectado reporta estado `FAIL` y el comando retorna `exitCode = 1` sin generar `dist/`.

---

### `US-03` — Extensibilidad del DSL con una 4.ª marca (`brand-emerald`)
**Como** arquitecto de frontend multi-marca,
**Quiero** poder incorporar una cuarta marca corporativa (`brand-emerald`) editando únicamente el mapa `$themes` en `src/tokens/_brands.scss`,
**Para** comprobar que la abstracción del DSL desacopla completamente los 12 componentes UI de las identidades de marca.

#### Criterios de Aceptación (`US-03`)
1. **Escenario 1 (Cero cambios en core y componentes):**
   - **Given** que los 12 componentes UI consumen variables vía `theme-var(...)` y no contienen colores fijos,
   - **When** se añade `'brand-emerald'` en `src/tokens/_brands.scss` sin editar `src/core/`, `src/components/` ni `build/wcag-validator.js`,
   - **Then** `npm run build` genera automáticamente `[data-theme='brand-emerald']` y `validate:wcag` valida y aprueba sus 7 pares críticos (`PASS`).

---

## 3. Matriz de Trazabilidad

| Requisito | Archivo BDD Gherkin | Suite de Pruebas Unitarias / Integración |
| :--- | :--- | :--- |
| `UC-001` / `US-01` | `features/01_generacion_temas.feature` | `tests/theme-build.test.js` (compilación de 13 componentes, variantes, `:root`, 4 temas, reglas DSL) |
| `UC-001` / `US-02` | `features/02_validacion_wcag.feature` | `tests/wcag-validator.test.js` (luminancia, ratios, fallos, tokens faltantes y CLI `run()`) |
| `UC-001` / `US-03` | `features/03_extensibilidad_marca.feature` | `tests/theme-build.test.js` + `tests/wcag-validator.test.js` |
