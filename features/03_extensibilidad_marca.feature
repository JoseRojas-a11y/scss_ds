# language: es
@extensibilidad @criterio-exito
Característica: Extensibilidad multi-marca mediante edición exclusiva de _brands.scss
  Como arquitecto del DSL SCSS-DS
  Quiero incorporar una cuarta marca corporativa editando únicamente "src/tokens/_brands.scss"
  Para demostrar el nivel de abstracción y desacoplamiento del Lenguaje de Dominio Específico

  Antecedentes:
    Dado que todos los componentes en "src/components/" consumen variables semánticas vía "theme-var(...)"
    Y que el generador "src/core/_theme-generator.scss" itera dinámicamente sobre el mapa "$themes"

  @smoke
  Escenario: Incorporación de la 4.ª marca "brand-emerald" sin modificar componentes ni core
    Dado que se agrega la clave "'brand-emerald'" con sus 17 tokens semánticos en "src/tokens/_brands.scss"
    Y que no se modifica ningún archivo en "src/core/", "src/components/" ni "build/"
    Cuando se ejecuta "npm run build"
    Entonces el CSS compilado debe incluir el bloque "[data-theme='brand-emerald']" con las 17 variables "--ds-*"
    Y los componentes existentes deben adoptar la nueva identidad visual al aplicarse el atributo "data-theme='brand-emerald'"

  Escenario: Descubrimiento y validación automática de la 4.ª marca por el pipeline QA
    Dado que la marca "'brand-emerald'" existe en "src/tokens/_brands.scss"
    Cuando se ejecuta "npm run validate:wcag" y "npm test"
    Entonces "build/wcag-validator.js" debe descubrir automáticamente "brand-emerald" sin editar su código fuente
    Y las 7 comprobaciones WCAG AA de "brand-emerald" deben reportar estado "PASS"
