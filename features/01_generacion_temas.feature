# language: es
@theming @dsl-core
Característica: Generación automática de temas desde mapas SCSS
  Como desarrollador del Sistema de Diseño SCSS-DS
  Quiero que los tokens estáticos y semánticos definidos en mapas SCSS se compilen en CSS Custom Properties
  Para garantizar consistencia multi-marca sin duplicar reglas CSS manualmente

  Antecedentes:
    Dado que el proyecto utiliza Dart Sass moderno con "@use" y "@forward"
    Y que los tokens base están centralizados en "src/tokens/"
    Y que el generador de temas reside en "src/core/_theme-generator.scss"

  @smoke
  Escenario: Emisión de variables estáticas y tema por defecto en :root
    Dado que el mapa "$themes" define la entrada por defecto "light"
    Y que existen los mapas "$font-families", "$typography-scale", "$spacing-scale", "$radii" y "$shadows"
    Cuando se compila el archivo "src/core/_theme-generator.scss"
    Entonces el bloque CSS ":root" debe incluir las variables estáticas "--ds-font-*", "--ds-text-*", "--ds-space-*", "--ds-radius-*" y "--ds-shadow-*"
    Y el bloque ":root" debe exponer los 17 tokens semánticos resueltos del tema "light"

  Escenario: Generación automática de selectores [data-theme] sin duplicación
    Dado que el mapa "$themes" contiene las marcas "light", "dark", "brand-alt" y "brand-emerald"
    Cuando el motor recorre "$themes" mediante el bucle "@each $theme-name, $tokens in $themes"
    Entonces el CSS compilado debe generar un selector "[data-theme='<tema>']" por cada entrada del mapa
    Y cada selector debe declarar las 17 variables semánticas "--ds-<token>" con valores hexadecimales válidos

  Escenario: Detección temprana de errores ante tokens inexistentes
    Dado que un componente invoca la función "map-deep-get($colors, 'neutral', 9999)"
    Cuando Dart Sass intenta compilar el archivo SCSS
    Entonces la compilación debe abortarse con un mensaje "@error" descriptivo indicando la clave faltante
