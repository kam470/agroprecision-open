# Contribuir a AgroPrecision Open

Gracias por ayudar a construir una herramienta agropecuaria abierta. El alcance actual es la gestión de pollos de engorde; el proyecto se encuentra en fase de prototipo y no sustituye la evaluación profesional.

## Primeros pasos

- Clona el repositorio y abre la raíz del proyecto.
- Ejecuta `python -m http.server 8000 --bind 127.0.0.1` y abre http://127.0.0.1:8000/.
- Con Node.js 20 o superior, ejecuta `npm test`.
- Usa datos ficticios en capturas, pruebas y reportes públicos. No publiques información de fincas, clientes, credenciales ni copias reales de lotes.

## Reportar un problema

Abre una incidencia con la versión, navegador, módulo, pasos para reproducir, resultado esperado y observado. Indica si los valores son simulados o medidos. No adjuntes registros personales. Para un posible fallo de seguridad, evita publicar datos sensibles o detalles explotables; utiliza el canal privado de reporte del repositorio si está habilitado.

## Proponer un cambio

1. Describe el problema y el alcance en una incidencia o pull request.
2. Añade pruebas para cualquier cambio de cálculos, almacenamiento o validación.
3. Conserva compatibilidad con las copias JSON anteriores o documenta y prueba una migración.
4. Documenta unidades, supuestos y fuentes verificables. No sustituyas datos desconocidos por cero.
5. Para imágenes, aporta el archivo original, autor, licencia y enlace, y evita atribuir una genética comercial por su apariencia.
6. Ejecuta `npm test` antes de enviar. Las pruebas de navegador de GitHub Actions complementan las pruebas de cálculo.

## Prioridades

- Validar la interfaz en dispositivos reales y mejorar accesibilidad.
- Revisar indicadores productivos con registros de campo anonimizados y autorizados.
- Mejorar la actualización y trazabilidad de fuentes oficiales de mercado.
- Evaluar formulación nutricional y análisis económico con revisión profesional.
- Incorporar otras especies solo cuando existan fuentes y validación suficientes.

El código se distribuye bajo MIT. Las fotografías mantienen sus licencias individuales. Consulta [LICENSE](LICENSE) y [los créditos de imágenes](docs/IMAGE-CREDITS.md).
