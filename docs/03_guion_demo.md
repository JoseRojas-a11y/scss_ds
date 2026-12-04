# Guion de Demostración en Vivo — Proyecto SCSS-DS

**Duración total estimada:** 12 minutos (4 integrantes × ~3 min cada uno).
**Objetivo:** Demostrar el funcionamiento integral del DSL declarativo **SCSS-DS**, los 12 componentes UI (+ `DemoChip`) con su galería `All Variants` en Storybook, la validación bloqueante WCAG AA, la prueba de fuego de la 4.ª marca (`brand-emerald`) y el despliegue público de Storybook.

---

## 1. Cronograma y Reparto de Tiempos

| Tiempo | Responsable | Sección de la Demo | Evidencia Principal |
| :--- | :--- | :--- | :--- |
| `00:00 – 01:30` | **Integrante 4** | Contexto del problema, arquitectura DSL y Metamodelo UML | `docs/01_fundamentacion_y_metamodelo.md`, `src/tokens/`, `src/core/` |
| `01:30 – 04:00` | **Integrante 1** | Bloque UI A (`Button`, `Input`, `Badge`, `Card`) en Storybook | Historias interactivas + `All Variants` + cambio de tema `light` / `dark` / `brand-alt` / `brand-emerald` |
| `04:00 – 06:30` | **Integrante 2** | Bloque UI B (`Modal`, `Table`, `Tabs`, `Alert`) en Storybook | `Modal` escalado en tipografía/tamaños `sm`/`md`/`lg` + scroll, `Table` con badges y hover, `Tabs` interactivo y `Alert` |
| `06:30 – 09:00` | **Integrante 3** | Bloque UI C (`Navbar`, `Dropdown`, `Toast`, `Avatar`) en Storybook | `Navbar` sticky/responsive, `Dropdown` teclado/alineación, `Toast` 4 esquinas, `Avatar` tamaños/estados/grupo |
| `09:00 – 12:00` | **Integrante 4** | Prueba de fuego (4.ª marca `brand-emerald`), ruptura WCAG en vivo, Jest coverage y cierre | Terminal (`npm run build`, `npm run test:coverage`), BDD Gherkin, Storybook desplegado |

---

## 2. Guion Detallado Paso a Paso

### Bloque 0 — Checklist Previo (2 minutos antes de empezar)
- Verificar rama `main` integrada con los 4 PR aprobados y árbol limpio (`git status`).
- Tener abiertas dos pestañas en el navegador:
  1. Storybook local (`npm run storybook` en `http://localhost:6006`).
  2. URL pública desplegada en GitHub Pages (`https://joserojas-a11y.github.io/scss_ds/`).
- Tener una terminal lista en la raíz del repositorio.

### Parte 1 — Introducción DSL y Bloque UI A (`00:00 – 04:00`)
1. **Integrante 4** abre `src/core/_theme-generator.scss` y muestra cómo 47 líneas de SCSS con `@each` generan 134 líneas de custom properties sin CSS duplicado.
2. **Integrante 1** recorre en Storybook **Button**, **Input**, **Badge** y **Card** (incluyendo sus vistas `All Variants`):
   - En **Button**: muestra las 5 variantes (`primary`, `secondary`, `outline`, `ghost`, `danger`), 3 tamaños (`sm`, `md`, `lg`) y estado `disabled`.
   - En **Input**: alterna `state` en **Controls** entre `default`, `focus`, `error` y `disabled` mostrando los cambios inmediatos.
   - En **Badge** y **Card**: alterna `pill`, `elevated`, `showImage` y `showFooter`, cambiando de tema desde la barra superior (`light` → `dark` → `brand-alt` → `brand-emerald`).

### Parte 2 — Bloque UI B (`04:00 – 06:30`)
1. **Integrante 2** presenta en Storybook **Modal**, **Table**, **Tabs** y **Alert**:
   - En **Modal**: abre `All Variants` para mostrar el escalado real de tipografía (`1rem` → `1.563rem` → `1.953rem` en títulos y `0.8rem` → `1rem` → `1.25rem` en cuerpo), botones y anchos (`20rem` / `32rem` / `44rem`), y prueba `WithScroll` + `FullViewportOverlay`.
   - En **Table**: alterna `striped`, `compact` y `hoverable` demostrando el indicador lateral en hover sobre filas pares e impares.
   - En **Tabs**: alterna `variant` (`underline` / `pills`), `fullWidth`, navegación con flechas y pestañas deshabilitadas.
   - En **Alert**: muestra `All Variants` (`info`, `success`, `warning`, `danger`) y el cierre/restauración interactiva.

### Parte 3 — Bloque UI C (`06:30 – 09:00`)
1. **Integrante 3** demuestra en Storybook **Navbar**, **Dropdown**, **Toast** y **Avatar**:
   - En **Navbar**: alterna `sticky` (mostrando el scroll interno), `showActions` (manteniendo el menú centrado) y `MovilMenuAbierto`.
   - En **Dropdown**: muestra apertura/cierre por clic y teclado (`Esc`, flechas), alineación `start`/`end` y opción destructiva `danger`.
   - En **Toast**: cambia `variant` y `position` (`top-right`, `bottom-right`, `top-left`, `bottom-left`) y lanza toasts dinámicos en `Interactivo`.
   - En **Avatar**: abre `All Variants` mostrando los 4 tamaños (`sm`–`xl`), estados (`online`/`busy`/`offline`), iniciales vs. imagen y `.ds-avatar-group`.

### Parte 4 — Prueba de Fuego DSL, WCAG en Vivo, QA y Cierre (`09:00 – 12:00`)
1. **Demostración de la 4.ª marca (`brand-emerald`):**
   - **Integrante 4** abre `src/tokens/_brands.scss` y muestra las 19 líneas de `'brand-emerald'`.
   - Ejecuta en terminal:
     ```bash
     npm run build
     ```
   - Muestra en consola la tabla con **28/28 comprobaciones `PASS`** en los 4 temas y los archivos generados `dist/scss-ds.min.css` (~30 KiB) + `dist/scss-ds.min.css.map`.
   - En Storybook, cambia el selector superior de temas a **Brand Emerald** para evidenciar que los 12 componentes adoptan la nueva marca sin haber modificado su SCSS.
2. **Prueba en vivo de bloqueo WCAG AA (simulación controlada):**
   - Cambia temporalmente en `brand-emerald` el token `'text-primary'` a `map.get($colors, 'neutral', 300)` (`#cbd5e1` sobre `#f0fdfa`).
   - Ejecuta `npm run validate:wcag` y muestra cómo el validador detecta el ratio insuficiente (`< 4.5:1`), imprime `FAIL` y aborta con código de salida `1`.
   - Revierte el cambio con `git checkout -- src/tokens/_brands.scss` y re-ejecuta `npm run validate:wcag` para restaurar el estado verde.
3. **Pruebas Automatizadas y Cobertura:**
   - Ejecuta:
     ```bash
     npm run test:coverage
     ```
   - Muestra las **2 suites en verde** (`tests/wcag-validator.test.js` y `tests/theme-build.test.js`, **29 tests**) verificando luminancia, ratios, ausencia de `@import`, cero colores fijos en los 13 componentes, exportación uniforme de `AllVariants` y cobertura superior al **90%** sobre `build/wcag-validator.js` (superando ampliamente el mínimo del `60%`).
4. **Cierre Documental y Despliegue:**
   - Muestra brevemente `features/01..03*.feature`, el diagrama Mermaid del metamodelo en `docs/01_fundamentacion_y_metamodelo.md` y la URL pública de Storybook funcionando.

---

## 3. Lecciones Aprendidas Concretas

1. **Riesgo real en archivos compartidos de registro (`src/components/_index.scss`):** Al fusionar los PRs de los bloques A, B y C, una resolución descuidada de conflictos en `_index.scss` eliminó los `@forward` del Bloque B, dejando 4 componentes sin CSS. Como respuesta de ingeniería, se añadió una prueba de regresión automática en `tests/theme-build.test.js` que garantiza que los 13 componentes y sus variantes clave estén presentes en el CSS compilado en cada build.
2. **Validación WCAG AA como contrato bloqueante del DSL:** Ejecutar `build/wcag-validator.js` antes de Webpack convirtió el contraste accesible (`>= 4.5:1`) en un invariante automático aplicable incluso a marcas futuras como `brand-emerald`.
3. **Evitar `@media` que anulen variantes explícitas del componente:** En la primera iteración de `Modal`, una regla `@media (max-width: 640px)` con `max-width: none` anulaba las variantes `sm`/`md`/`lg` en paneles estrechos de Storybook; reconstruir `Modal` con un mapa `$modal-sizes` que escala tipografía, espaciados, botones y ancho sin anulaciones condicionales resolvió el problema de raíz.
4. **Sintaxis moderna de Dart Sass (`@use`/`@forward`) y cero colores literales:** Verificar mediante Jest que los 13 componentes no usen `@import` ni colores `#hex`/`rgb()` aseguró que el cambio entre los 4 temas funcione al 100% sin excepciones.
