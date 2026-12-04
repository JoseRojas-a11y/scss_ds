# language: es
@extensibilidad @criterio-exito
Característica: Extensibilidad multi-marca mediante edición exclusiva de _brands.scss
  Como arquitecto del DSL SCSS-DS
  Quiero incorporar una cuarta marca corporativa editando únicamente "src/tokens/_brands.scss"
  Para demostrar el nivel de abstracción y desacoplamiento del Lenguaje de Dominio Específico sobre los 12 componentes UI

  Antecedentes:
    Dado que los 12 componentes UI ("Button", "Input", "Badge", "Card", "Modal", "Table", "Tabs", "Alert", "Navbar", "Dropdown", "Toast", "Avatar") y "DemoChip" consumen variables semánticas vía "theme-var(...)"
    Y que ninguno contiene colores hexadecimales ni rgb literales
    Y que el generador "src/core/_theme-generator.scss" itera dinámicamente sobre el mapa "$themes"

  @smoke
  Escenario: Incorporación de la 4.ª marca "brand-emerald" sin modificar componentes ni core
    Dado que se agrega la clave "'brand-emerald'" con sus 17 tokens semánticos en "src/tokens/_brands.scss"
    Y que no se modifica ningún archivo en "src/core/", "src/components/" ni "build/"
    Cuando se ejecuta "npm run build"
    Entonces el CSS compilado debe incluir el bloque "[data-theme='brand-emerald']" con las 17 variables "--ds-*"
    Y los 12 componentes UI existentes deben adoptar automáticamente la paleta esmeralda al aplicarse "data-theme='brand-emerald'"

  Escenario: Descubrimiento y validación automática de la 4.ª marca por el pipeline QA
    Dado que la marca "'brand-emerald'" existe en "src/tokens/_brands.scss"
    Cuando se ejecuta "npm run validate:wcag" y "npm run test:coverage"
    Entonces "build/wcag-validator.js" debe descubrir automáticamente "brand-emerald" sin editar su código fuente
    Y las 7 comprobaciones WCAG AA de "brand-emerald" deben reportar estado "PASS" completando 28 de 28 validaciones aprobadas
