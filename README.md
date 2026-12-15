# AgroPrecision Open

**Estado: prototipo inicial (0.1.0).** Plataforma de código abierto para apoyar el registro productivo de pequeños y medianos productores, estudiantes e investigadores agropecuarios. La primera versión está orientada a pollos de engorde. No se afirma que el software tenga usuarios, validación de campo ni adopción demostrada.

## Qué funciona

- Configuración de un lote y registro por día de edad, con peso medio, consumo real y bajas.
- Cálculo de aves vivas registradas, mortalidad, consumo acumulado, ganancia media diaria, biomasa viva estimada y conversión alimenticia aparente.
- Edición y eliminación de registros; almacenamiento local y exportación CSV/JSON.
- Validación de registros y pruebas automatizadas del motor de cálculo.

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

## Roadmap propuesto

1. Avicultura: piloto de campo, retroalimentación, importación de datos y múltiples lotes.
2. Reportes de costos y comparación con objetivos de peso documentados por línea genética.
3. Modelo de datos compartido para bovinos, porcinos y otras especies.
4. Registros ambientales y sensores, integración con agricultura de precisión.

El orden puede cambiar con evidencia del piloto y las contribuciones de la comunidad.

## Contribuir

Abre un issue con el problema, datos de ejemplo no sensibles, unidades, resultado esperado y contexto productivo. Para cambios de código, crea una rama, añade pruebas y abre un pull request. Consulta [CONTRIBUTING.md](CONTRIBUTING.md).

## English overview

AgroPrecision Open is an early-stage, local-first open-source prototype for livestock production records, initially focused on broiler flocks. It provides daily measurements, transparent productivity indicators, CSV/JSON export and automated unit tests. Future modules may support other species and precision agriculture. Field validation, adoption and multi-flock support are not yet established.

License: MIT (proposed; repository owner should confirm before publishing).
