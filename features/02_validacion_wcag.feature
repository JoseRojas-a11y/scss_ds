# language: es
@wcag @accesibilidad @qa
Característica: Validación automática de contraste WCAG AA en el pipeline de build
  Como responsable de calidad y accesibilidad del sistema de diseño
  Quiero que el script "build/wcag-validator.js" verifique el contraste de todos los temas antes de empaquetar
  Para impedir que lleguen a producción combinaciones de texto y fondo ilegibles

  Antecedentes:
    Dado que el umbral mínimo exigido para texto normal WCAG AA es "4.5:1"
    Y que el validador compila dinámicamente los temas desde "src/core/_theme-generator.scss"

  @smoke
  Escenario: Aprobación del build cuando todos los temas cumplen WCAG AA
    Dado que los 4 temas activos ("light", "dark", "brand-alt", "brand-emerald") tienen definidos sus tokens semánticos
    Cuando se ejecuta el comando "npm run build"
    Entonces el validador debe evaluar los 7 pares críticos en cada uno de los 4 temas (28 comprobaciones en total)
    Y todas las comprobaciones deben reportar estado "PASS" con ratio mayor o igual a "4.5:1"
    Y Webpack debe generar "dist/scss-ds.min.css" y "dist/scss-ds.min.css.map" con código de salida "0"

  Esquema del escenario: Verificación individual de pares críticos por tema
    Dado el tema compilado "<tema>"
    Cuando se calcula la luminancia relativa W3C y el ratio de contraste entre "<fg>" y "<bg>"
    Entonces el ratio resultante debe ser mayor o igual a "4.5"
    Y el resultado reportado debe ser "PASS"

    Ejemplos:
      | tema          | fg                  | bg                |
      | light         | text-primary        | bg-canvas         |
      | light         | action-primary-text | action-primary    |
      | dark          | text-primary        | bg-surface        |
      | dark          | status-success-text | status-success-bg |
      | brand-alt     | action-primary-text | action-primary    |
      | brand-emerald | action-primary-text | action-primary    |
      | brand-emerald | status-danger-text  | status-danger-bg  |

  @negativo
  Escenario: Rechazo bloqueante del build cuando un tema incumple el ratio 4.5:1
    Dado un tema que asigna "--ds-text-primary: #cbd5e1" sobre "--ds-bg-canvas: #ffffff"
    Cuando se ejecuta el validador WCAG AA
    Entonces la comprobación "text-primary on bg-canvas" debe marcarse como "FAIL" con ratio menor a "4.5:1"
    Y el proceso CLI debe finalizar con "exitCode = 1" abortando la ejecución de Webpack

  @negativo
  Escenario: Rechazo bloqueante cuando falta un token semántico obligatorio
    Dado un tema incompleto que omite la variable "--ds-text-primary"
    Cuando se ejecuta "validateThemes" sobre dicho tema
    Entonces el validador debe marcar el token faltante como "MISSING" con estado "FAIL"
    Y el reporte global debe devolver "passed = false"
