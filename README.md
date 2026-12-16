# AgroPrecision Open

**Estado: prototipo de campo (0.2.0).** Plataforma de código abierto para apoyar el registro productivo de pequeños y medianos productores, estudiantes e investigadores agropecuarios. La primera versión está orientada a pollos de engorde. No se afirma que el software tenga usuarios, validación de campo ni adopción demostrada.

## Qué funciona

- Configuración de un lote y registro por día de edad, con peso medio, consumo real y bajas.
- Cálculo de aves vivas registradas, mortalidad, consumo acumulado, ganancia media diaria, biomasa viva estimada y conversión alimenticia aparente.
- Edición y eliminación de registros; almacenamiento local y exportación CSV/JSON.
- Validación de registros y pruebas automatizadas del motor de cálculo.
- Panel de crecimiento con objetivos de peso vivo diarios de Ross 308/308 FF y Cobb 500 (0–45 días, lotes mixtos, edición 2022), fuentes enlazadas, desviación y cumplimiento descriptivo.
- Elección opcional de línea genética por lote; si es desconocida no se calcula cumplimiento.
- Conserva el almacenamiento local de v0.1.0 sin sustituir mediciones por objetivos.

## Ejecutar localmente

No necesita una cuenta, API de pago ni instalación de dependencias JavaScript. Con Python 3 instalado, en la raíz del repositorio:

```bash
python -m http.server 8000
```

Abre http://localhost:8000 en el navegador. En Windows puede usarse `py -m http.server 8000`. Para ejecutar las pruebas, instala Node.js 20+ y ejecuta `npm test`.

También se puede publicar gratuitamente como sitio estático con GitHub Pages: en Settings > Pages, elige Deploy from a branch, rama `main`, carpeta `/ (root)`. La disponibilidad del servicio depende de la configuración de la cuenta.

## Indicadores y límites

Las fórmulas usan gramos por ave, kilogramos de alimento consumido y días de edad. Mortalidad = bajas registradas / aves iniciales × 100. Ganancia diaria = diferencia entre peso promedio actual e inicial / días transcurridos. La conversión aparente divide el consumo registrado por la ganancia neta de biomasa viva; no ajusta la biomasa de bajas ni es necesariamente comparable con indicadores comerciales. No se calcula con días omitidos, peso final ausente, consumo cero o ganancia neta no positiva. El peso de una muestra se extrapola al número de aves vivas. Los indicadores de un lote incompleto son parciales.

El prototipo maneja un lote en un solo navegador. Los datos permanecen en localStorage; borrar datos del navegador los elimina. JSON permite conservar una copia con configuración y registros; la importación aún no está implementada. No se recopilan datos de otros usuarios. No hay prescripciones veterinarias ni formulación nutricional automatizada. Las métricas necesitan validación técnica y de campo.

## Referencias técnicas y límites de comparación

- Aviagen, *Ross 308/308 FF Broiler: Performance Objectives* (2022), p. 3, metric as-hatched: https://en.aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf#page=4
- Cobb, *Cobb500 Broiler Performance & Nutrition Supplement* (2022), p. 2, metric as-hatched: https://www.cobbgenetics.com/assets/Cobb-Files/2022-Cobb500-Broiler-Performance-Nutrition-Supplement.pdf#page=4

Los valores numéricos de peso vivo por ave de estas ediciones se transcribieron para las edades 0–45. No son datos de una granja ni garantizan rendimientos. El porcentaje descriptivo es 100 × peso medio medido / peso objetivo de la misma edad. No se extrapola fuera de las edades disponibles. No se compara la conversión aparente calculada por el software con el FCR comercial: sus bases no son equivalentes. Tampoco se estima grasa corporal, rendimiento de canal o estado sanitario a partir del peso. Los derechos sobre las publicaciones originales corresponden a sus titulares; la licencia del código no concede derechos sobre los documentos originales.

## Roadmap propuesto

1. Avicultura: piloto de campo, retroalimentación, importación de datos y múltiples lotes.
2. Reportes de costos, registro ambiental y validación del comparador de peso.
3. Modelo de datos compartido para bovinos, porcinos y otras especies.
4. Registros ambientales y sensores, integración con agricultura de precisión.

El orden puede cambiar con evidencia del piloto y las contribuciones de la comunidad.

## Contribuir

Abre un issue con el problema, datos de ejemplo no sensibles, unidades, resultado esperado y contexto productivo. Para cambios de código, crea una rama, añade pruebas y abre un pull request. Consulta [CONTRIBUTING.md](CONTRIBUTING.md).

## English overview

AgroPrecision Open is an early-stage, local-first open-source prototype for livestock production records, initially focused on broiler flocks. It provides daily measurements, transparent productivity indicators, CSV/JSON export and automated unit tests. Future modules may support other species and precision agriculture. Field validation, adoption and multi-flock support are not yet established.

License: MIT for project code; source publications remain the property of their respective rights holders.
