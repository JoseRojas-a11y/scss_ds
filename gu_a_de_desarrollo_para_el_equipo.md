# Guía de Trabajo del Equipo — Proyecto 3: SCSS-DS

Esta guía define el reparto exacto del trabajo restante sobre la **Base Inicial** ya construida en la rama `main`. Está diseñada para que **los 4 integrantes trabajen en paralelo y de corrido, sin bloqueos ni necesidad de coordinar avances intermedios**.

---

## 1. Cuadro de Asignación General

| Integrante | Rama Git | Alcance Principal | Entregables Exactos | Archivos Permitidos (Cero Conflictos) |
| :--- | :--- | :--- | :--- | :--- |
| **Integrante 1** | `feat/ui-block-a` | **4 Componentes UI (Bloque A)** + Storybook | `Button`, `Input`, `Badge`, `Card` (SCSS + Historias interactivas) | `src/components/_button.scss`, `_input.scss`, `_badge.scss`, `_card.scss`<br>`stories/Button.stories.js`, `Input.stories.js`, `Badge.stories.js`, `Card.stories.js` |
| **Integrante 2** | `feat/ui-block-b` | **4 Componentes UI (Bloque B)** + Storybook | `Modal`, `Table`, `Tabs`, `Alert` (SCSS + Historias interactivas) | `src/components/_modal.scss`, `_table.scss`, `_tabs.scss`, `_alert.scss`<br>`stories/Modal.stories.js`, `Table.stories.js`, `Tabs.stories.js`, `Alert.stories.js` |
| **Integrante 3** | `feat/ui-block-c` | **4 Componentes UI (Bloque C)** + Storybook | `Navbar`, `Dropdown`, `Toast`, `Avatar` (SCSS + Historias interactivas) | `src/components/_navbar.scss`, `_dropdown.scss`, `_toast.scss`, `_avatar.scss`<br>`stories/Navbar.stories.js`, `Dropdown.stories.js`, `Toast.stories.js`, `Avatar.stories.js` |
| **Integrante 4** | `feat/qa-docs-deploy` | **QA, BDD, Prueba 4.ª Marca, Docs y Deploy** | Tests unitarios ($\ge 60\%$), `.feature` Gherkin, 4.ª marca en `_brands.scss`, Metamodelo UML, UC-001 + 3 HU, Comparativa SCSS vs CSS, Guion Demo, `README.md` y Deploy público | `tests/*`, `features/*`, `docs/*`, `README.md`, `src/tokens/_brands.scss` (solo añadir 4.ª marca) |

---

## 2. Reglas Obligatorias para Todo el Equipo (y sus IA de Desarrollo)

1. **Arranque inmediato:**
   ```bash
   git clone <URL_DEL_REPO>
   cd scss-ds
   npm install
   git checkout -b <TU_RAMA_ASIGNADA>
   ```
2. **No modificar archivos fuera de tu columna:** No edites `src/tokens/`, `src/core/` ni `webpack.config.js` (salvo el Integrante 4 para la 4.ª marca en `_brands.scss`).
3. **Uso idiomático del DSL (Criterio A de la Rúbrica):**
   * **Prohibido escribir CSS plano con colores fijos (hex/rgb).** Todos los colores, espacios y fuentes deben salir de `theme-var(...)`, `space(...)`, `font-size(...)` o `radius(...)`.
   * Cada componente **debe** importar `@use '../core' as *;` al inicio, utilizar al menos un `@extend %ds-...` justificado y al menos un `@mixin`.
   * Sigue exactamente el patrón de `src/components/_demo-chip.scss` y `stories/DemoChip.stories.js`.
4. **Registro del componente:** Para probar tus componentes localmente, agrégalos al final de `src/components/_index.scss` con `@forward 'nombre';`. Al abrir tu *Pull Request* hacia `main`, esa será la única línea compartida (fácil de fusionar).
5. **Commits sustantivos:** Realiza al menos **4 a 6 commits claros** en tu rama (por ejemplo, 1 commit por componente o por entregable documental) usando Conventional Commits (`feat:`, `test:`, `docs:`).

---

## 3. Detalle Minucioso por Integrante

### Integrante 1 — Bloque UI A (`feat/ui-block-a`)
**Objetivo:** Implementar 4 componentes fundamentales de interacción y visualización, completamente responsivos y compatibles con los 3 temas (`light`, `dark`, `brand-alt`).

* **Componente 1: `Button` (`_button.scss` + `Button.stories.js`)**
  * **Variantes:** `primary`, `secondary`, `outline`, `ghost`, `danger`.
  * **Tamaños:** `sm`, `md`, `lg`.
  * **Estados:** `:hover`, `:active`, `:focus-visible` (vía `@extend %ds-focus-ring`), `:disabled`.
  * **Storybook:** Controles para `label`, `variant`, `size`, `disabled` + historia de galería con todas las variantes.
* **Componente 2: `Input` (`_input.scss` + `Input.stories.js`)**
  * **Elementos:** `<label>`, `<input>`, texto de ayuda y mensaje de error.
  * **Estados:** `default`, `focus`, `error` (usando tokens `status-danger-*`), `disabled`.
  * **Storybook:** Controles para `label`, `placeholder`, `state`, `helperText`, `disabled`.
* **Componente 3: `Badge` (`_badge.scss` + `Badge.stories.js`)**
  * **Variantes:** `neutral`, `primary`, `success`, `warning`, `danger` (usando tokens semánticos de estado).
  * **Tamaños:** `sm`, `md`, opción `pill` (borde completo).
  * **Storybook:** Controles para `text`, `variant`, `size`, `pill`.
* **Componente 4: `Card` (`_card.scss` + `Card.stories.js`)**
  * **Estructura:** Contenedor (vía `@extend %ds-surface-card`), `header`, `body`, `footer`, opción de imagen superior y variante `elevated` (usando `@include elevation(md)`).
  * **Storybook:** Controles para `title`, `subtitle`, `content`, `elevated`, `showFooter`.

**Verificación antes del PR:** Ejecutar `npm run build` y `npm run storybook`, comprobar los 4 componentes en los 3 temas desde la barra superior de Storybook.

---

### Integrante 2 — Bloque UI B (`feat/ui-block-b`)
**Objetivo:** Implementar 4 componentes de estructura de datos, navegación interna y retroalimentación.

* **Componente 5: `Modal` (`_modal.scss` + `Modal.stories.js`)**
  * **Estructura:** Backdrop semitransparente, diálogo centrado (`@extend %ds-surface-card` + `@include elevation(lg)`), header con botón de cierre, body con scroll si excede altura y footer de acciones.
  * **Tamaños:** `sm`, `md`, `lg`.
  * **Storybook:** Historia interactiva (con pequeño script Vanilla JS para abrir/cerrar el modal al hacer clic).
* **Componente 6: `Table` (`_table.scss` + `Table.stories.js`)**
  * **Estructura:** Contenedor responsive con scroll horizontal, `thead` diferenciado (`bg-subtle`), filas con hover, variante `striped` y `compact`.
  * **Storybook:** Tabla con datos de ejemplo y controles para `striped`, `compact`, `hoverable`.
* **Componente 7: `Tabs` (`_tabs.scss` + `Tabs.stories.js`)**
  * **Estructura:** Lista de pestañas (`role="tablist"`), indicador activo con `action-primary`, panel de contenido (`role="tabpanel"`).
  * **Storybook:** Cambio real entre 3 pestañas usando Vanilla JS en la historia para demostrar interactividad.
* **Componente 8: `Alert` (`_alert.scss` + `Alert.stories.js`)**
  * **Variantes:** `info`, `success`, `warning`, `danger` (usando tokens `status-*-bg` y `status-*-text`).
  * **Estructura:** Título, descripción y botón opcional de cierre.
  * **Storybook:** Controles para `variant`, `title`, `message`, `dismissible`.

**Verificación antes del PR:** Ejecutar `npm run build` y `npm run storybook`, comprobar interactividad y contraste en los 3 temas.

---

### Integrante 3 — Bloque UI C (`feat/ui-block-c`)
**Objetivo:** Implementar 4 componentes de navegación global, menús contextuales y notificaciones.

* **Componente 9: `Navbar` (`_navbar.scss` + `Navbar.stories.js`)**
  * **Estructura:** Marca/logo a la izquierda, enlaces de navegación al centro, acciones a la derecha. Responsive usando `@include respond-to(md)`.
  * **Storybook:** Controles para `brandName`, `sticky` y vista de enlaces activos.
* **Componente 10: `Dropdown` (`_dropdown.scss` + `Dropdown.stories.js`)**
  * **Estructura:** Botón disparador + menú flotante (`@include elevation(md)`), ítems con estado hover/focus, separador y opción `danger`.
  * **Storybook:** Apertura y cierre interactivo con Vanilla JS.
* **Componente 11: `Toast` (`_toast.scss` + `Toast.stories.js`)**
  * **Variantes:** `neutral`, `success`, `warning`, `danger`.
  * **Estructura:** Notificación compacta con borde lateral de acento, mensaje y botón de cierre.
  * **Storybook:** Controles para `variant`, `message` y posición (`top-right`, `bottom-right`).
* **Componente 12: `Avatar` (`_avatar.scss` + `Avatar.stories.js`)**
  * **Variantes:** Imagen o iniciales de texto, indicador de estado (`online`, `offline`, `busy`).
  * **Tamaños:** `sm`, `md`, `lg`, `xl`.
  * **Storybook:** Controles para `initials`, `size`, `status`, `shape` (`circle`, `rounded`).

**Verificación antes del PR:** Ejecutar `npm run build` y `npm run storybook`, comprobar los 4 componentes en los 3 temas.

---

### Integrante 4 — Calidad, BDD, Documentación Formal y Despliegue (`feat/qa-docs-deploy`)
**Objetivo:** Cubrir todos los requisitos de ingeniería de software, pruebas automatizadas, demostración del DSL y documentación académica exigidos por la rúbrica.

1. **Pruebas Unitarias Automatizadas (`tests/`):**
   * Ampliar `tests/wcag-validator.test.js` y crear `tests/theme-build.test.js`.
   * Seguir estrictamente la estructura **AAA (Arrange, Act, Assert)** y principios **FIRST**.
   * Cubrir al menos **$\ge 60\%$ del módulo crítico** (cálculo de luminancia, ratio WCAG AA, detección de fallos de contraste y verificación de que el CSS compilado contiene los 3 temas y cero errores).
   * Verificar ejecutando `npm run test:coverage`.
2. **Especificación BDD en Gherkin (`features/`):**
   * Crear al menos 3 archivos `.feature` siguiendo el formato del Laboratorio 09a:
     * `features/01_generacion_temas.feature` (compilación automática de temas desde maps).
     * `features/02_validacion_wcag.feature` (rechazo de build ante contraste `< 4.5:1` y aprobación en `>= 4.5:1`).
     * `features/03_extensibilidad_marca.feature` (criterio de éxito del DSL: agregar 4.ª marca tocando solo `_brands.scss`).
3. **Prueba de Fuego del DSL (4.ª Marca):**
   * Agregar una 4.ª marca llamada `brand-uni` (o `brand-emerald`) **únicamente** en `src/tokens/_brands.scss` (sin tocar ningún componente) y verificar con `npm run build` que se genera automáticamente y pasa WCAG AA.
4. **Documentación Formal (`docs/`):**
   * **`docs/01_fundamentacion_y_metamodelo.md`**:
     * Bases teóricas y fundamentación de los DSL declarativos.
     * Justificación de SCSS frente a CSS puro para *theming* multi-marca.
     * **Demostración de Abstracción:** Comparativa lado a lado de código (SCSS con `@each`/maps vs. CSS puro equivalente), mostrando reducción de líneas de código y mantenibilidad.
     * **Metamodelo del DSL:** Diagrama UML de clases (en formato Mermaid) con metaclases (`DesignSystem`, `Theme`, `TokenMap`, `Component`, `Mixin`, `Placeholder`), metasociaciones, restricciones (ej. `contrastRatio >= 4.5`) y tabla de mapeo al 100% hacia la sintaxis concreta de SCSS.
   * **`docs/02_especificacion_requisitos.md`**:
     * **Caso de Uso Principal (`UC-001`):** ID, Nombre, Actor, Precondiciones, Flujo Principal, Flujos Alternativos y Postcondiciones (formato exacto del Laboratorio 09a).
     * **3 Historias de Usuario (`US-01`, `US-02`, `US-03`):** En formato *Como / Quiero / Para* con criterios de aceptación en formato `Given / When / Then`.
   * **`docs/03_guion_demo.md`**:
     * Guion paso a paso (con tiempos estimados) para la defensa en vivo, indicando qué demuestra cada integrante y cerrando con lecciones aprendidas concretas.
5. **Reproducibilidad y Despliegue Público:**
   * Actualizar `README.md` con instrucciones verificadas en máquina limpia (`git clone` → `npm install` → `npm run build` → `npm test` → `npm run storybook`).
   * Desplegar `storybook-static/` en una URL pública (Vercel, Netlify o GitHub Pages) y colocar el enlace en la parte superior del `README.md`.

---

## 4. Cierre e Integración Final (Pull Requests)
1. Cada integrante sube su rama (`git push origin <TU_RAMA>`) y abre un **Pull Request** hacia `main`.
2. Otro integrante revisa el PR y lo aprueba.
3. Al fusionar las 4 ramas, el único archivo que puede requerir ajuste de 1 minuto es `src/components/_index.scss` (asegurándose de conservar los `@forward` de los 12 componentes).
4. Ejecutar una última vez en `main`: `npm run build && npm run test:coverage && npm run build-storybook` y actualizar el despliegue público.