# SCSS-DS (Design System Multi-Marca)

Sistema de Diseño Corporativo Multi-Marca construido con **Dart Sass (SCSS)** como DSL declarativo sobre CSS, **Webpack 5**, **Storybook 8**, **Jest** y un validador automático de contraste **WCAG AA**.

## Requisitos

- Node.js v20+ (LTS)
- npm v10+

## Instalación

```bash
npm install
```

## Scripts Disponibles

- `npm run build` — Ejecuta el validador WCAG AA y compila `src/main.scss` a `dist/scss-ds.min.css` + `dist/scss-ds.min.css.map`.
- `npm run build:dev` — Compila en modo desarrollo con `--watch`.
- `npm run validate:wcag` — Ejecuta únicamente la validación de contraste WCAG AA sobre todos los temas definidos en `src/tokens/_brands.scss`.
- `npm test` — Ejecuta las pruebas unitarias con Jest.
- `npm run test:coverage` — Ejecuta Jest con reporte de cobertura.
- `npm run storybook` — Inicia Storybook en `http://localhost:6006` con selector global de temas (`light`, `dark`, `brand-alt`).
- `npm run build-storybook` — Genera el build estático de Storybook en `storybook-static/`.

## Arquitectura

- `src/tokens/` — Paletas escalonadas (`_colors.scss`), tipografía modular (`_typography.scss`), espaciado/radios/sombras (`_spacing.scss`) y temas semánticos (`_brands.scss`).
- `src/core/` — Funciones DSL (`_functions.scss`), placeholders (`_placeholders.scss`), mixins (`_mixins.scss`) y generador automático de CSS Custom Properties (`_theme-generator.scss`).
- `src/components/` — Componentes SCSS registrados en `_index.scss` (incluye `_demo-chip.scss` como plantilla de referencia).
- `build/wcag-validator.js` — Compila los temas con Dart Sass y verifica los pares críticos contra WCAG AA (`>= 4.5:1`), abortando el build si algún par falla.
- `stories/` — Historias interactivas en Storybook (HTML + Vanilla JS).
- `tests/` — Pruebas unitarias en Jest.

## Agregar un Nuevo Tema / Marca

Agrega una nueva entrada en el map `$themes` dentro de `src/tokens/_brands.scss` definiendo los 17 tokens semánticos requeridos. Tanto `:root` / `[data-theme="<nombre>"]` como el validador WCAG AA lo detectarán automáticamente sin modificar otros archivos.
