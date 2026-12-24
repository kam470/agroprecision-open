# Reproducible demo / Demostración reproducible

AgroPrecision Open v0.5.4 is an early-stage poultry management prototype. This example is **entirely synthetic**. It is not an observation from a farm, a recommended feeding or housing plan, or evidence of profitability.

## Try it

1. Open the [public demo](https://kam470.github.io/agroprecision-open/) in a separate browser profile or private window to avoid replacing your records.
2. Download [demo-flock.json](../examples/demo-flock.json) (use GitHub's raw/download control).
3. Open **Historial y copias → Restaurar copia**, select the file and confirm only if the browser contains no records you need to keep. Import replaces all existing local lots.
4. Open the dashboard, individual weighings, infrastructure, economy and market/profitability screens. The sample includes two daily measurements and a separate full-cycle hypothetical sale scenario.

### Expected results (not field data)

| Metric / Indicador | Expected value |
|---|---:|
| Live birds / Aves vivas | 10 |
| Age / Edad | 9 days |
| Mean weight / Peso promedio | 300 g |
| Recorded feed / Consumo registrado | 1.1 kg |
| Mean daily gain / Ganancia diaria | 50 g |
| Apparent feed conversion on net live biomass gain | 1.1 |
| Mortality / Mortalidad | 0% |
| Individual sample at day 9 / Pesajes individuales | 270, 300, 300, 330 g |
| Sample mean / Media de muestra | 300 g |
| Sample uniformity / Uniformidad ±10% | 100% |
| Sample CV / Coeficiente de variación | 8.16% (rounded) |
| Estimated live biomass / Biomasa viva | 3 kg |
| Housing area / Área útil | 4 m² |
| Observed density / Densidad | 2.5 birds/m² |
| Cash balance / Saldo de caja | −32,200 COP |
| Hypothetical cycle revenue / Ingresos proyectados | 200,000 COP |
| Hypothetical cycle cost / Costos proyectados | 150,000 COP |
| Hypothetical cycle profit / Beneficio proyectado | 50,000 COP |
| Break-even live price / Precio de equilibrio | 6,000 COP/kg |

The full-cycle scenario does not use the cash ledger as additional cost. It is a separate calculation based on explicitly fictional assumptions. Market references are wholesale prices of processed poultry; they are not used as this fictional farm-gate quote.

## Verify locally

With Node.js 20 or later, run `npm test` from the repository root. The example fixture is included in the automated test suite; it validates backup compatibility and the expected calculations above. To run the app, use `python -m http.server 8000 --bind 127.0.0.1`.

## Español

Abre la demostración en un perfil separado o ventana privada. Descarga el JSON y restáuralo desde Historial y copias. La restauración reemplaza todos los lotes existentes; no la uses sobre datos reales sin respaldo. Las cifras son inventadas exclusivamente para verificar el funcionamiento del programa, no para sustentar una recomendación productiva. El saldo de caja y el beneficio proyectado corresponden a cálculos distintos.
