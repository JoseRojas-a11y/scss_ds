# SCSS-DS (Design System Multi-Marca)

**Storybook Público (GitHub Pages):** https://joserojas-a11y.github.io/scss_ds/

> El despliegue público se genera automáticamente desde `storybook-static/` mediante [.github/workflows/deploy-storybook.yml](.github/workflows/deploy-storybook.yml) al fusionar cambios en la rama `main` (requiere tener habilitado **GitHub Pages → Source: GitHub Actions** en el repositorio). Como alternativa rápida, también puedes publicar `storybook-static/` en Vercel o Netlify (`npx netlify-cli deploy --prod --dir=storybook-static`).

Sistema de Diseño Corporativo Multi-Marca construido con **Dart Sass (SCSS)** como DSL declarativo sobre CSS, **Webpack 5**, **Storybook 8**, **Jest** y un validador automático de contraste **WCAG AA** (`>= 4.5:1`).

---

## Requisitos

- **Node.js** v20+ (LTS)
- **npm** v10+
- **Git**

## Arranque en Máquina Limpia

```bash
git clone https://github.com/JoseRojas-a11y/scss_ds.git
cd scss_ds
npm install
npm run build
npm run test:coverage
npm run storybook
```

1. `npm run build` valida los **28 pares críticos WCAG AA** en los **4 temas** y compila los **13 módulos** (`131 clases .ds-*`) en `dist/scss-ds.min.css` (~30 KiB) + `dist/scss-ds.min.css.map`.
2. `npm run test:coverage` ejecuta todas las suites de Jest (`29 tests`) y verifica la cobertura sobre `build/wcag-validator.js` (>90%, superando el umbral exigido del 60%).
3. `npm run storybook` levanta el catálogo interactivo en `http://localhost:6006` con selector global de tema (`light`, `dark`, `brand-alt`, `brand-emerald`) y vista uniforme **All Variants** en todos los componentes.

---

## Scripts Disponibles

| Script | Descripción |
| :--- | :--- |
| `npm run build` | Ejecuta el validador WCAG AA y compila `src/main.scss` a `dist/scss-ds.min.css` + `dist/scss-ds.min.css.map`. |
| `npm run build:dev` | Compila en modo desarrollo con `--watch`. |
| `npm run validate:wcag` | Ejecuta únicamente `node build/wcag-validator.js` sobre todos los temas de `src/tokens/_brands.scss`. |
| `npm test` | Ejecuta las pruebas unitarias e integración en Jest. |
| `npm run test:coverage` | Ejecuta Jest con reporte detallado de cobertura. |
| `npm run storybook` | Inicia Storybook 8 en el puerto `6006`. |
| `npm run build-storybook` | Genera el sitio estático de Storybook en `storybook-static/`. |

---

## Catálogo de Componentes (12 UI + Plantilla)

| Bloque | Integrante | Componentes Implementados (`src/components/` + `stories/`) |
| :--- | :--- | :--- |
| **Base** | Fundación | `DemoChip` (`_demo-chip.scss`) |
| **Bloque UI A** | Integrante 1 | `Button`, `Input`, `Badge`, `Card` |
| **Bloque UI B** | Integrante 2 | `Modal`, `Table`, `Tabs`, `Alert` |
| **Bloque UI C** | Integrante 3 | `Navbar`, `Dropdown`, `Toast`, `Avatar` |

Todos los componentes importan `@use '../core' as *;`, utilizan `@extend %ds-*`, `@mixin` y tokens semánticos `theme-var(...)` sin colores fijos, y cuentan con historia `AllVariants` en Storybook.

---

## Temas Corporativos Soportados (`src/tokens/_brands.scss`)

- `light` (tema por defecto en `:root`)
- `dark`
- `brand-alt`
- `brand-emerald` (4.ª marca incorporada tocando únicamente `$themes` en `src/tokens/_brands.scss`)

### Agregar un Nuevo Tema / Marca

Agrega una nueva entrada en el mapa `$themes` dentro de `src/tokens/_brands.scss` definiendo los 17 tokens semánticos requeridos. Tanto `:root` / `[data-theme="<nombre>"]` como `build/wcag-validator.js` lo detectarán y validarán automáticamente sin modificar otros archivos.

---

## Arquitectura y Documentación Formal

- `src/tokens/` — Paletas escalonadas (`_colors.scss`), tipografía modular (`_typography.scss`), espaciado/radios/sombras (`_spacing.scss`) y temas semánticos (`_brands.scss`).
- `src/core/` — Funciones DSL (`_functions.scss`), placeholders (`_placeholders.scss`), mixins (`_mixins.scss`) y generador automático de CSS Custom Properties (`_theme-generator.scss`).
- `src/components/` — Los 13 componentes SCSS registrados en `_index.scss`.
- `build/wcag-validator.js` — Validador bloqueante WCAG AA (`>= 4.5:1`) integrado al pipeline de build.
- `tests/` — Pruebas unitarias AAA/FIRST ([`wcag-validator.test.js`](tests/wcag-validator.test.js), [`theme-build.test.js`](tests/theme-build.test.js)).
- `features/` — Especificaciones BDD en Gherkin:
  - [`01_generacion_temas.feature`](features/01_generacion_temas.feature)
  - [`02_validacion_wcag.feature`](features/02_validacion_wcag.feature)
  - [`03_extensibilidad_marca.feature`](features/03_extensibilidad_marca.feature)
- `docs/` — Documentación técnica formal:
  - [`01_fundamentacion_y_metamodelo.md`](docs/01_fundamentacion_y_metamodelo.md) (Bases DSL, comparativa SCSS vs. CSS con métricas reales y Metamodelo UML en Mermaid)
  - [`02_especificacion_requisitos.md`](docs/02_especificacion_requisitos.md) (Caso de uso `UC-001`, Historias de Usuario `US-01`..`US-03` y matriz de trazabilidad)
  - [`03_guion_demo.md`](docs/03_guion_demo.md) (Guion cronometrado de defensa en vivo y lecciones aprendidas)
