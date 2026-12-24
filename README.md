# AgroPrecision Open

[![MIT license](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE) [![Tests](https://github.com/kam470/agroprecision-open/actions/workflows/ci.yml/badge.svg)](https://github.com/kam470/agroprecision-open/actions/workflows/ci.yml) [![Live demo](https://img.shields.io/badge/Demo-Online-24664b)](https://kam470.github.io/agroprecision-open/)

**Open-source agricultural management and decision-support software for small producers, students and researchers, with an initial focus on poultry production in Latin America.**

[Live demo / Probar la plataforma](https://kam470.github.io/agroprecision-open/) · [Contribute / Colaborar](CONTRIBUTING.md) · [MIT license / Licencia](LICENSE)

## Quick evaluation / Evaluación rápida

- [Try the public app](https://kam470.github.io/agroprecision-open/).
- [Reproduce a synthetic example with expected results](docs/DEMO.md).
- [Read the technical architecture and limitations](docs/ARCHITECTURE.md).
- [Review the proposed roadmap](ROADMAP.md).
- [Report a bug or share genuine feedback](https://github.com/kam470/agroprecision-open/issues/new/choose).

The synthetic example is a test fixture, not evidence of field use. Import only in a separate browser profile or after exporting a backup.

## About the project

AgroPrecision Open brings poultry flock records, growth benchmarks, nutrition analysis, health and biosecurity records, housing management and economic simulations into a lightweight browser application. It integrates official Colombian DANE–SIPSA wholesale market data through automated updates, with source dates and geographic filters.

The project aims to make agricultural management tools more accessible to small producers who may not have access to specialized proprietary software. It runs without a paid API or a backend account; farm records are stored locally in the browser and can be exported.

**Development status:** early-stage prototype (v0.5.4), actively maintained. The public demo has been deployed and its calculations are covered by automated tests. External adoption and field validation have not yet been established. Mobile layout improvements remain in progress. Economic scenarios are not guarantees, and the application does not replace professional agricultural or veterinary advice.

## Sobre el proyecto

AgroPrecision Open es una plataforma de código abierto para apoyar la gestión productiva de pequeños y medianos productores, estudiantes e investigadores agropecuarios. Su primera etapa está orientada a pollos de engorde. Integra registros de producción, referencias genéticas, análisis de nutrición, sanidad, bioseguridad, infraestructura y simulaciones de rentabilidad, con actualización automatizada de precios mayoristas oficiales de Colombia (DANE–SIPSA).

El objetivo es reducir barreras de acceso a herramientas de gestión agropecuaria, especialmente en América Latina. Es un prototipo en desarrollo activo, con demostración pública y pruebas automatizadas; aún no cuenta con adopción externa ni validación de campo demostradas.

## Colaboración y validación

AgroPrecision Open es un proyecto en desarrollo temprano. Buscamos retroalimentación técnica de productores, estudiantes, profesionales y desarrolladores; aún no afirmamos adopción externa ni validación productiva. Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para reproducir errores, proponer cambios y aportar fuentes. Los precios mayoristas importados son referencias de producto procesado, no cotizaciones de pollo en pie. Las recomendaciones económicas son escenarios, no garantías de rentabilidad.

## Qué funciona

- Configuración de múltiples lotes independientes y registro por día de edad, con peso medio, consumo real y bajas.
- Cálculo de aves vivas registradas, mortalidad, consumo acumulado, ganancia media diaria, biomasa viva estimada y conversión alimenticia aparente.
- Edición y eliminación de registros; almacenamiento local y exportación CSV/JSON.
- Validación de registros y pruebas automatizadas del motor de cálculo.
- Panel de crecimiento con objetivos de peso vivo diarios de Ross 308/308 FF y Cobb 500 (0–45 días, lotes mixtos, edición 2022), fuentes enlazadas, desviación y cumplimiento descriptivo.
- Elección opcional de línea genética por lote; si es desconocida no se calcula cumplimiento.
- Migración de v0.1/v0.2 a un almacén de múltiples lotes, manteniendo la clave original intacta.
- Registro opcional de fase del alimento, agua, temperatura y humedad, sin asumir valores omitidos.
- Libro de ingresos y egresos en COP por lote; exportación CSV y copias JSON completas con restauración validada.

- Catálogo de cuatro líneas comerciales y cinco razas tradicionales, con identidad genética por lote y vínculos a las fuentes originales.
- Fotografías externas opcionales de Wikimedia Commons con atribución y licencia; foto comercial genérica, nunca identificación visual de una línea.
- Biblioteca de cuatro materias primas con promedios de Feedipedia, conversión de materia seca a base tal cual, calculadora de mezcla ponderada y costo en COP con exportación JSON.

- Navegación por pantallas con menú fijo, scroll independiente y menú móvil.
- Sanidad por lote: observaciones, vacunaciones realizadas, tratamientos administrados y fechas de seguimiento; ocho fichas educativas enlazadas a ICA/MSD.
- Inspecciones de bioseguridad con tres estados y evidencia histórica; no equivalen a certificación.
- Ficha de galpón, inventario, plano simbólico proporcional y densidad calculada; cinco fotografías externas opcionales con créditos.

- Catálogo de razas con fotografías externas visibles y opción de ocultarlas; una sola foto general de engorde y tarjetas tipográficas diferenciadas para las líneas comerciales sin imagen verificada.
- Mercado y rentabilidad: referencias fechadas por plaza y presentación; cotizaciones locales guardadas por lote; estimación de beneficio, costo, equilibrio, margen y sensibilidad, con recomendaciones condicionadas.

## Demostración pública (GitHub Pages)

**Demostración publicada:** https://kam470.github.io/agroprecision-open/ . El despliegue de GitHub Pages se completó correctamente el 20 de diciembre de 2026 ([ejecución de publicación](https://github.com/kam470/agroprecision-open/actions/runs/50668603334)). GitHub Actions está configurado como fuente de publicación. El flujo comprueba las pruebas y publica únicamente los archivos estáticos de la aplicación, imágenes con licencia, referencias públicas de mercado y créditos. Se vuelve a desplegar en cambios de main y tras una actualización oficial de mercado exitosa. No se publican los registros de lotes del navegador. La dirección pública y localhost son orígenes distintos: para mover datos propios, exporta una copia JSON y restáurala únicamente en un navegador de confianza. No hay cuentas de usuario, sincronización ni almacenamiento centralizado.

## Ejecutar localmente

No necesita una cuenta, API de pago ni instalación de dependencias JavaScript. Con Python 3 instalado, en la raíz del repositorio:

```bash
python -m http.server 8000
```

Abre http://localhost:8000 en el navegador. En Windows puede usarse `py -m http.server 8000`. Para ejecutar las pruebas, instala Node.js 20+ y ejecuta `npm test`.

Para publicar la demostración oficial, sigue el flujo de GitHub Actions descrito en la sección de demostración pública. La disponibilidad del servicio depende de la configuración de la cuenta.

## Indicadores y límites

Las fórmulas usan gramos por ave, kilogramos de alimento consumido y días de edad. Mortalidad = bajas registradas / aves iniciales × 100. Ganancia diaria = diferencia entre peso promedio actual e inicial / días transcurridos. La conversión aparente divide el consumo registrado por la ganancia neta de biomasa viva; no ajusta la biomasa de bajas ni es necesariamente comparable con indicadores comerciales. No se calcula con días omitidos, peso final ausente, consumo cero o ganancia neta no positiva. El peso de una muestra se extrapola al número de aves vivas. Los indicadores de un lote incompleto son parciales.

El prototipo maneja varios lotes en un solo navegador. Los datos permanecen en localStorage bajo la clave agroprecision-open:v2; las versiones anteriores usaban agroprecision-open:v1, que se conserva sin modificación al migrar. Borrar datos del navegador los elimina. Exporta una copia JSON de todos los lotes antes de actualizar, eliminar un lote o restaurar una copia. La restauración valida datos y reemplaza todo el almacén después de confirmar; también acepta copias de v0.1/v0.2. No hay sincronización entre dispositivos ni usuarios. Si se usa otro puerto o nombre de host, el navegador puede tener otro almacén. No se recopilan datos de otros usuarios. No hay prescripciones veterinarias ni formulación nutricional automatizada. Las métricas necesitan validación técnica y de campo.

## Registros de ambiente, alimentación y economía

El agua se expresa en litros y el consumo en kg. La relación agua/alimento = suma del agua medida / suma del alimento de los mismos días que tienen registro de agua; se informa cuántos días tienen datos y no se calcula con denominador cero. No es un diagnóstico de hidratación. La temperatura (°C), humedad relativa (%) y fase corresponden al último día registrado; el usuario registra la fase del alimento realmente utilizado, sin imponer edades de cambio ni requerimientos nutricionales. No se imputan campos faltantes ni se configuran umbrales sanitarios. Los límites de entrada son comprobaciones físicas o de formato, no rangos recomendados de crianza.

Los movimientos son ingresos o egresos monetarios reales anotados por el usuario, en COP enteros. Saldo de caja registrado = ingresos − egresos registrados; egresos por ave inicial = egresos / aves iniciales. Estos cálculos son aritmética de registros, no una proyección de rentabilidad ni utilidad contable. No incluyen inventarios, depreciación, asignación de costos compartidos o transacciones omitidas. Los gastos de alimento se registran manualmente una sola vez, sin multiplicarlos automáticamente por el consumo. Los datos de las pruebas son sintéticos y no demuestran rendimiento de campo.

## Referencias técnicas y límites de comparación

- Aviagen, *Ross 308/308 FF Broiler: Performance Objectives* (2022), p. 3, metric as-hatched: https://en.aviagen.com/assets/Tech_Center/Ross_Broiler/RossxRoss308-BroilerPerformanceObjectives2022-EN.pdf#page=4
- Cobb, *Cobb500 Broiler Performance & Nutrition Supplement* (2022), p. 2, metric as-hatched: https://www.cobbgenetics.com/assets/Cobb-Files/2022-Cobb500-Broiler-Performance-Nutrition-Supplement.pdf#page=4

Los valores numéricos de peso vivo por ave de estas ediciones se transcribieron para las edades 0–45. No son datos de una granja ni garantizan rendimientos. El porcentaje descriptivo es 100 × peso medio medido / peso objetivo de la misma edad. No se extrapola fuera de las edades disponibles. No se compara la conversión aparente calculada por el software con el FCR comercial: sus bases no son equivalentes. Tampoco se estima grasa corporal, rendimiento de canal o estado sanitario a partir del peso. Los derechos sobre las publicaciones originales corresponden a sus titulares; la licencia del código no concede derechos sobre los documentos originales.

## Biblioteca genética y nutricional (v0.4)

Las fichas se documentan en src/catalog.mjs (Aviagen, Cobb, Hubbard, The Livestock Conservancy). Los lotes antiguos se conservan; cuando tienen una referencia Ross 308 o Cobb 500, se infiere únicamente esa identidad previamente seleccionada. Las demás fichas no tienen curva integrada; nunca se reutiliza la curva Ross 308 para Ross 308 AP. Las fotografías no se incluyen bajo la licencia MIT; se enlazan a los originales de Wikimedia Commons. Las razas muestran sus fotografías por defecto con opción de ocultarlas; las imágenes de instalaciones se cargan mediante solicitud explícita. Véase docs/IMAGE-CREDITS.md.

Las referencias de composición se almacenan en src/nutrition.mjs: Feedipedia, tablas de maíz de Centro/Sudamérica, harina de soya tipo 48, sorgo todos los tipos y salvado de trigo, consultadas el 2026-12-16. MS % tal cual, PB/FDN/FDA % MS, Ca y P total g/kg MS. Para aproximar el porcentaje tal cual, multiplicar el porcentaje MS por la fracción de materia seca; para minerales, convertir primero g/kg a %. Son productos de promedios tabulares y no mediciones del mismo lote. Los restantes nutrientes se dejan sin valor; el usuario introduce datos con fuente. La mezcla usa cantidades tal cual; composición = suma(kg × valor) / kg total. Si un ingrediente incluido carece de un valor, el nutriente no se calcula y se muestra cobertura de masa. El costo requiere precios de todos los ingredientes incluidos. No se calculan requisitos ni recomendaciones, no se garantiza una dieta equilibrada, no se optimiza ni se evalúa inocuidad. El borrador de mezcla no se persiste: exportar JSON antes de recargar.

## Sanidad, bioseguridad e infraestructura (v0.5)

Se mantiene el almacén local v2; los nuevos campos opcionales por lote (housing, healthEvents, biosecurityChecks) son compatibles con copias anteriores y se incluyen en la copia completa JSON. Los datos sanitarios no se publican ni se envían a servidores. Los eventos son registros de observaciones o intervenciones realizadas, no diagnóstico ni prescripción; no duplican el conteo de bajas. Las fechas de seguimiento no generan alertas automáticas. Las fichas de enfermedades citan páginas ICA y MSD en src/farm-library.mjs; las ilustraciones son esquemas originales y no fotografías clínicas. Las fotografías de instalaciones se cargan externamente bajo solicitud. Véase docs/IMAGE-CREDITS.md.

Fuentes: ICA, Newcastle (https://www.ica.gov.co/micrositios/newcastle); ICA, medidas de prevención de influenza aviar (https://www.ica.gov.co/noticias/ica-medidas-prevencion-influenza-aviar); ICA, Resolución 3652 de 2014 (https://www.ica.gov.co/normatividad/normas-ica/resoluciones-oficinas-nacionales/2014/2014r3652); Manual Veterinario MSD, páginas de Gumboro, Marek, coccidiosis, bronquitis infecciosa, salmonelosis y colibacilosis enlazadas en la biblioteca. Consulta: 2026-12-17. No se reproduce un protocolo legal completo ni se afirma conformidad normativa.

Área útil = largo útil × ancho útil; aves/m² = aves vivas registradas / área útil; kg/m² = biomasa viva estimada / área útil; aves por equipo = aves vivas / unidades registradas, solo si el divisor es positivo. No se estima capacidad óptima ni se indican límites de densidad. Una ficha describe el área asignada al lote activo; no agrega otros lotes que pudieran compartir el galpón. El esquema es proporcional a las dimensiones, con iconos simbólicos limitados, y no es un plano de construcción. Las inspecciones de bioseguridad se guardan con tres estados, sin convertir observaciones en aprobación oficial. No hay alertas clínicas automatizadas, sincronización o formulación de mínimo costo.

## Mercado y rentabilidad (v0.5.1)

Las referencias iniciales en data/market-prices.json corresponden a la semana 5–11 de diciembre de 2026, publicadas por ¿A cómo? (Radicampo) a partir de DANE–SIPSA. El anexo oficial no se pudo cotejar directamente en el entorno de desarrollo. Se mantiene el origen explícito, la plaza, el tipo de producto y el período; no se muestra como cotización de pollo vivo ni como precio del día. Fuente: Departamento Administrativo Nacional de Estadística: www.dane.gov.co. El botón Actualizar desde GitHub consulta solo el archivo público de mercado y conserva la referencia anterior en caso de error. Las 24 filas de la referencia inicial pueden verificarse por presentación en https://acomo.radicampo.com/precios/pollo-entero-congelado-sin-visceras/ y https://acomo.radicampo.com/precios/pollo-entero-fresco-sin-visceras/. El flujo GitHub Actions Update weekly DANE market references intenta actualizar el anexo oficial los viernes y sábados a las 18:30 de Colombia y admite ejecución manual. scripts/refresh_market.py valida dominio, fecha, nombres exactos de los dos productos, cabeceras, rangos de precios y cobertura mínima antes de reemplazar el JSON. Si el DANE cambia el formato, no responde o la extracción no puede validarse, la ejecución falla y conserva la última referencia. Las pruebas del analizador son sintéticas; la primera descarga real aún debe comprobarse. No implica actualización en tiempo real. No se procesan datos de lotes ni se usa una API de pago. Las cotizaciones de comprador o alimento deben ser introducidas con fecha, lugar y origen; no se automatiza un precio en pie inexistente en esa serie.

El simulador es independiente del libro de caja para impedir doble conteo. Se ingresan costos completos del ciclo: aves, kg de alimento × precio, otros costos y gastos de venta/procesamiento. Kg comerciales = aves previstas × peso vivo, multiplicado por el rendimiento comercial explícito si se vende producto procesado. Beneficio estimado = ventas + otros ingresos − costos; margen = beneficio / ingresos; retorno = beneficio / costos si positivos; equilibrio = máximo de cero y (costos − otros ingresos) / kg comerciales. El precio objetivo para margen del 10% usa ingresos requeridos = costos / 0,9. Sensibilidad hipotética: precio de venta −10% y alimento +10%; ahorro por precio de compra del alimento −5% con igual cantidad y calidad; negociación de venta +5% sin costos adicionales. Ninguna cifra es una predicción; los costos reales y las condiciones de comercialización deben confirmarse. No se recomienda restringir alimentación ni medidas de bienestar o sanidad. Los escenarios y cotizaciones quedan en localStorage por lote y en las copias JSON.

## Consulta territorial y catálogo (v0.5.2)

El selector incluye los 32 departamentos y Bogotá D.C. Los municipios se derivan de las plazas publicadas mediante un mapa explícito de nombres (src/market-geo.mjs), con El Tambo (Cauca) como opción sin cotización cuando no hay datos; no es un directorio completo de municipios. Los nombres sin clasificación no se asignan por aproximación. El municipio es el nombre reportado por SIPSA, que puede diferir de la localización física de una plaza metropolitana. Referencia: DANE DIVIPOLA https://www.datos.gov.co/Mapas-Nacionales/DIVIPOLA-C-digos-municipios/gdxc-w37w. Los filtros separan departamento, municipio, presentación y plaza; no se inventan precios donde faltan datos. Se amplió el respaldo fechado al 11 de diciembre de 2026 a las 24 cotizaciones (13 fresco, 11 congelado) publicadas por Radicampo. El lector del anexo oficial ahora reconoce el encabezado de dos filas con Mercado mayorista y Pesos por kilogramo; una actualización validada reemplaza el respaldo con la fuente oficial. La consulta mantiene fecha y fuente visibles.

El catálogo añade Sussex y Leghorn con fotografías independientes y referencias de The Livestock Conservancy. Cada raza tradicional usa su propia fotografía. La foto genérica de engorde se reserva para el encabezado. Las fichas comerciales usan una representación tipográfica propia, no una foto ni un logo oficial; se enlaza al fabricante. Las imágenes usan rutas originales de Wikimedia y mantienen créditos/licencias en docs/IMAGE-CREDITS.md. 

## Interfaz y fotografías (v0.5.3)

Nuevo sistema visual adaptable, navegación con iconos y menú móvil, y catálogo con búsqueda sin distinción de acentos, filtros por tipo/aptitud y asignación explícita de genética al lote. Los cálculos y el esquema de almacenamiento no cambian. El catálogo utiliza seis fotografías con atribución original: cinco razas distintas y una fotografía genérica de engorde. El flujo Prepare licensed breed photos genera WebP locales, redimensionados y sin metadatos, desde el manifiesto de fuentes verificadas; el catálogo usa la imagen local primero, con enlace y alternativa de carga original. Las imágenes conservan sus licencias individuales. Las líneas comerciales sin fotografía verificada mantienen tarjetas tipográficas y enlaces del fabricante. El flujo Browser UI checks utiliza Chromium para probar navegación, filtros, persistencia y adaptación móvil, y guarda capturas de escritorio y celular; no prueba una granja real ni certifica la aplicación.

## Pesajes y uniformidad (v0.5.4)

Muestras de pesos individuales por edad con media, mediana, rango, desviación estándar muestral, coeficiente de variación y porcentaje dentro de ±10% de la media. Se conservan por lote en la copia JSON v2 sin modificar el registro diario; exportación individual CSV, edición y eliminación. La muestra no puede superar las aves vivas registradas a esa edad. Los días incompletos se identifican, y no se aplican umbrales universales de aceptación. Nuevas pruebas de cálculo, validación y persistencia. Ajustes de tamaños intrínsecos en el catálogo móvil, pendientes de confirmar mediante CI.

## Roadmap propuesto

1. Avicultura: piloto de campo, validación de pesajes y uniformidad, y validación de sanidad e infraestructura; fotografías clínicas con licencias verificadas.
2. Validar los módulos de costos, registros ambientales y comparador de peso; nutrición con fuentes verificadas.
3. Modelo de datos compartido para bovinos, porcinos y otras especies.
4. Registros ambientales y sensores, integración con agricultura de precisión.

El orden puede cambiar con evidencia del piloto y las contribuciones de la comunidad.

## Contribuir

Abre un issue con el problema, datos de ejemplo no sensibles, unidades, resultado esperado y contexto productivo. Para cambios de código, crea una rama, añade pruebas y abre un pull request. Consulta [CONTRIBUTING.md](CONTRIBUTING.md).

## English overview

AgroPrecision Open is an early-stage, local-first open-source prototype for livestock production records, initially focused on broiler flocks. It provides daily measurements, transparent productivity indicators, CSV/JSON export and automated unit tests. It also supports multiple locally stored flocks, optional environmental observations, cash-flow records in COP, and validated backup restoration. Future modules may support other species and precision agriculture. Field validation and adoption are not yet established.

License: MIT for project code; source publications remain the property of their respective rights holders.
