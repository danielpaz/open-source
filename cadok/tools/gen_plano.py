#!/usr/bin/env python3
"""Gera o bloco PLANO_COSIF do cadok.html a partir do PlanoContasCOSIF.csv oficial do BCB.
Uso: python3 tools/gen_plano.py PlanoContasCOSIF.csv cadok.html
Cada entrada: 9 primeiros dígitos da conta + natureza (N normal, R retificadora, D duplo
posicionamento) + ":AAAAMM-AAAAMM" quando a vigência difere de 202501 sem fim."""
import csv, sys, re
src, html = sys.argv[1], sys.argv[2]
NAT = {"Normal": "N", "Retificadora": "R", "Duplo posicionamento": "D"}
rows = list(csv.DictReader(open(src, encoding="utf-8-sig"), delimiter=";"))
ent = []
for r in sorted(rows, key=lambda r: r["COD_CONTA"]):
    c = r["COD_CONTA"].strip()
    e = c[:9] + NAT[r["NATUREZA"].strip()]
    ini, fim = r["DT_INI_VIGEN"].strip(), r["DT_FIM_VIGEN"].strip()
    if ini != "202501" or fim:
        e += f":{ini}-{fim}"
    ent.append(e)
block = ("/* PLANO_COSIF:BEGIN — gerado por tools/gen_plano.py a partir do PlanoContasCOSIF.csv "
         f"do BCB ({len(ent)} contas) */\nconst PLANO_COSIF_RAW = \"" + ",".join(ent) + "\";\n/* PLANO_COSIF:END */\n")
s = open(html, encoding="utf-8").read()
if "/* PLANO_COSIF:BEGIN" in s:
    s = re.sub(r"/\* PLANO_COSIF:BEGIN.*?/\* PLANO_COSIF:END \*/\n", lambda m: block, s, flags=re.S)
else:
    s = s.replace("function validateCosifOficial(", block + "function validateCosifOficial(", 1)
open(html, "w", encoding="utf-8").write(s)
print(len(ent), "contas;", len(block), "bytes")
