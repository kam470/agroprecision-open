import unittest
import datetime as dt
from scripts.refresh_market import annex_links, period, extract, combine, price

class MarketRefreshTests(unittest.TestCase):
    def test_dated_official_links(self):
        listing="https://www.dane.gov.co/index.php/test"
        good="https://www.dane.gov.co/files/operaciones/SIPSA/anex-SIPSASemanal-05dic11dic-2026.xlsx"
        page='<a href="'+good+'">x</a><a href="https://evil.example/files/operaciones/SIPSA/anex-SIPSASemanal-05dic11dic-2026.xlsx">x</a>'
        self.assertEqual(annex_links(page,listing,dt.date(2026,12,17)),[good])
        self.assertEqual(period(good),(dt.date(2026,12,5),dt.date(2026,12,11)))
        self.assertEqual(annex_links(page,listing,dt.date(2026,12,10)),[])
    def test_grouped_table_and_no_leak_between_products(self):
        rows=[["Productos y mercados","Precio mínimo","Precio máximo","Precio medio"],["Pollo entero fresco sin vísceras",None,None,None],["Plaza A",10000,13000,11500],["Pechuga de pollo",None,None,None],["Plaza B",10000,13000,11500],["Pollo entero congelado sin vísceras",None,None,None],["Plaza C","10.000","13.000","11.500"],["Precio nacional",10000,13000,11500]]
        self.assertEqual([(r["channel"],r["place"],r["mean"]) for r in extract(rows)],[("fresh","Plaza A",11500),("frozen","Plaza C",11500)])
    def test_separate_columns_and_invalid_prices(self):
        rows=[["Producto","Mercado","Mínimo","Máximo","Promedio"],["Pollo entero fresco sin vísceras","Plaza A",10000,13000,11500],[None,"Plaza B",10000,13000,14000],["Pollo entero congelado sin vísceras","Plaza C",10000,13000,11500]]
        self.assertEqual(len(extract(rows)),2)
        self.assertEqual(price("11.533"),11533)
        self.assertIsNone(price("n.d."))
    def test_real_annex_two_row_header(self):
        rows=[["Producto","Mercado mayorista","          Pesos por kilogramo",None,None,"Tendencia*",None],[None,None,"Mínimo","Máximo","Medio",None,None],["Pollo entero congelado sin vísceras","Barranquilla, Barranquillita",9100,9200,9167,"+",None],[None,"Cali, Santa Elena",11000,11400,11250,"+",None],["Pechuga de pollo","Cali, Santa Elena",15000,16000,15500,"+",None],[None,"Plaza X",10000,13000,11500,None,None],["Pollo entero fresco sin vísceras","Palmira (Valle del Cauca)",11200,11200,11200,"-",None]]
        self.assertEqual([(r["channel"],r["place"],r["mean"]) for r in extract(rows)],[("frozen","Barranquilla, Barranquillita",9167),("frozen","Cali, Santa Elena",11250),("fresh","Palmira (Valle del Cauca)",11200)])
    def test_incomplete_or_conflicting_data_does_not_publish(self):
        rows=[["Producto","Mercado","Mínimo","Máximo","Promedio"],["Pollo entero fresco sin vísceras","Plaza A",10000,13000,11500]]
        with self.assertRaises(ValueError):
            combine([rows])
        for prod in ["Pollo entero fresco sin vísceras","Pollo entero congelado sin vísceras"]:
            for name in ["Plaza X","Plaza Y","Plaza Z"]:
                rows.append([prod,name,10000,13000,11500])
        self.assertEqual(len(combine([rows])),7)
        rows.append(["Pollo entero fresco sin vísceras","Plaza A",10000,13000,12000])
        with self.assertRaises(ValueError):
            combine([rows])

if __name__=="__main__":
    unittest.main()
