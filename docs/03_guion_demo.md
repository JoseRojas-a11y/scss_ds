# Guion de Demostración en Vivo — Proyecto SCSS-DS

**Duración total estimada:** 12 minutos (4 integrantes × ~3 min cada uno).
**Objetivo:** Demostrar el funcionamiento integral del DSL declarativo **SCSS-DS**, sus 12+1 componentes multi-marca, la validación bloqueante WCAG AA, la prueba de fuego de la 4.ª marca (`brand-emerald`) y el despliegue público de Storybook.

---

## 1. Cronograma y Reparto de Tiempos

| Tiempo | Responsable | Sección de la Demo | Evidencia Principal |
| :--- | :--- | :--- | :--- |
| `00:00 – 01:30` | **Integrante 4** | Contexto del problema, arquitectura DSL y Metamodelo UML | `docs/01_fundamentacion_y_metamodelo.md`, `src/tokens/`, `src/core/` |
| `01:30 – 04:00` | **Integrante 1** | Bloque UI A (`Button`, `Input`, `Badge`, `Card`) en Storybook | Historias en vivo + cambio dinámico `light` / `dark` / `brand-alt` |
| `04:00 – 06:30` | **Integrante 2** | Bloque UI B (`Modal`, `Table`, `Tabs`, `Alert`) en Storybook | Interactividad Vanilla JS (abrir modal, cambiar pestañas, estados) |
| `06:30 – 09:00` | **Integrante 3** | Bloque UI C (`Navbar`, `Dropdown`, `Toast`, `Avatar`) en Storybook | Responsividad (`@include respond-to(md)`), elevación y menús |
| `09:00 – 12:00` | **Integrante 4** | Prueba de fuego (4.ª marca `brand-emerald`), ruptura WCAG en vivo, Jest coverage y cierre | Terminal (`npm run build`, `npm run test:coverage`), BDD Gherkin, Storybook desplegado |

---

## 2. Guion Detallado Paso a Paso

### Bloque 0 — Checklist Previo (2 minutos antes de empezar)
- Verificar rama `main` integrada con los 4 PR aprobados y árbol limpio (`git status`).
- Tener abiertas dos pestañas en el navegador:
  1. Storybook local (`npm run storybook` en `http://localhost:6006`).
  2. URL pública desplegada en GitHub Pages (`https://joserojas-a11y.github.io/scss_ds/`).
- Tener una terminal lista en la raíz `scss-ds/`.

### Parte 1 — Introducción DSL y Bloque UI A (`00:00 – 04:00`)
1. **Integrante 4** abre `src/core/_theme-generator.scss` y muestra cómo 46 líneas de SCSS con `@each` generan todo el theming sin CSS duplicado.
2. **Integrante 1** muestra en Storybook los componentes **Button**, **Input**, **Badge** y **Card**, alternando en el selector superior de Storybook entre `light`, `dark` y `brand-alt` y enseñando en el código de `_button.scss` el uso de `@use '../core' as *;`, `@extend %ds-focus-ring;` y `theme-var(...)`.

### Parte 2 — Bloque UI B (`04:00 – 06:30`)
1. **Integrante 2** presenta en Storybook **Modal** (apertura/cierre interactivo y backdrop), **Table** (modo `striped` y `compact`), **Tabs** (cambio de paneles con estado activo) y **Alert** (variantes semánticas `info`, `success`, `warning`, `danger`).
2. Señala en `_alert.scss` y `_modal.scss` cómo los colores provienen estrictamente de `status-*-bg`/`status-*-text` y `@include elevation(lg)`.

### Parte 3 — Bloque UI C (`06:30 – 09:00`)
1. **Integrante 3** demuestra en Storybook **Navbar** (redimensionando el viewport para activar `@include respond-to(md)`), **Dropdown** (apertura/cierre contextual), **Toast** (posiciones y variantes) y **Avatar** (iniciales y estados `online`/`busy`/`offline`).

### Parte 4 — Prueba de Fuego DSL, WCAG en Vivo, QA y Cierre (`09:00 – 12:00`)
1. **Demostración de la 4.ª marca (`brand-emerald`):**
   - **Integrante 4** abre `src/tokens/_brands.scss` y muestra las 19 líneas de `'brand-emerald'`.
   - Ejecuta en terminal:
     ```bash
     npm run build
     ```
   - Muestra en consola la tabla con **28/28 comprobaciones `PASS`** en los 4 temas y los archivos generados `dist/scss-ds.min.css` + `dist/scss-ds.min.css.map`.
2. **Prueba en vivo de bloqueo WCAG AA (simulación controlada):**
   - Cambia temporalmente en `brand-emerald` el token `'text-primary'` a `map.get($colors, 'neutral', 300)` (`#cbd5e1` sobre `#f0fdfa`).
   - Ejecuta `npm run validate:wcag` y muestra cómo el validador detecta el ratio insuficiente (`< 4.5:1`), imprime `FAIL` y aborta con código de salida `1`.
   - Revierte el cambio con `git checkout -- src/tokens/_brands.scss` y re-ejecuta `npm run validate:wcag` para restaurar el estado verde.
3. **Pruebas Automatizadas y Cobertura:**
   - Ejecuta:
     ```bash
     npm run test:coverage
     ```
   - Muestra las 2 suites en verde (`tests/wcag-validator.test.js` y `tests/theme-build.test.js`) con cobertura superior al `90%` sobre `build/wcag-validator.js` (superando ampliamente el mínimo exigido del `60%`).
4. **Cierre Documental y Despliegue:**
   - Muestra brevemente `features/01..03*.feature`, el diagrama Mermaid del metamodelo en `docs/01_fundamentacion_y_metamodelo.md` y la URL pública de Storybook funcionando.

---

## 3. Lecciones Aprendidas Concretas

1. **Aislamiento arquitectónico para trabajo paralelo sin conflictos:** Separar la estructura de archivos por capas (`tokens/`, `core/`, `components/`, `tests/`, `docs/`) y reservar un único punto de registro (`src/components/_index.scss`) permitió que 4 desarrolladores trabajaran simultáneamente en ramas separadas sin colisiones en lógica ni estilos.
2. **La validación automática como contrato del DSL:** Integrar `build/wcag-validator.js` antes de Webpack convirtió la accesibilidad WCAG AA de una recomendación subjetiva en un invariante verificable en cada compilación.
3. **Sintaxis moderna de Dart Sass (`@use`/`@forward`):** Erradicar `@import` y reemplazar funciones deprecadas (como `if(...)` por `@if/@else` en `_functions.scss`) evitó advertencias de compilación y encapsuló correctamente los namespaces de tokens.
4. **Control de artefactos y compatibilidad de entorno:** Limpiar los `.js` vacíos en Webpack (`RemoveEmptyJsPlugin`) mantuvo `dist/` enfocado únicamente en CSS + sourcemap, mientras que fijar la caché nativa y el flujo automatizado en GitHub Actions aseguró builds reproducibles tanto en local como en CI.
