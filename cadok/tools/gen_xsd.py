#!/usr/bin/env python3
"""Compila os XSDs oficiais do Documento 3040 (aplicativo SCR3040_Validador do BCB)
para o formato compacto usado em XSD_3040 no cadok.html.

Uso: python3 tools/gen_xsd.py <versão AAAA-MM>=<arquivo.xsd> [...] > xsd.json

Formato de saída, por versão:
  types:    {nome: {base, pattern, ws, enum, minLength, maxLength, totalDigits,
                    fractionDigits, minInclusive, maxInclusive, minExclusive, maxExclusive}}
  elements: {elemento: {attrs: {atributo: [tipo, obrigatório 0/1]},
                        children: {filho: [minOccurs, maxOccurs (-1 = ilimitado)]}}}
  root:     "Doc3040"
"""
import json
import sys
import xml.etree.ElementTree as ET

XS = "{http://www.w3.org/2001/XMLSchema}"
FACETS = ["length", "minLength", "maxLength", "totalDigits", "fractionDigits",
          "minInclusive", "maxInclusive", "minExclusive", "maxExclusive"]


def occurs(v, default=1):
    if v is None:
        return default
    return -1 if v == "unbounded" else int(v)


def simple_type(node):
    r = node.find(XS + "restriction")
    if r is None:
        return None
    t = {"base": r.get("base").replace("xs:", "")}
    pats = [p.get("value") for p in r.findall(XS + "pattern")]
    if pats:
        t["pattern"] = pats[0] if len(pats) == 1 else "|".join(f"(?:{p})" for p in pats)
        t["pattern"] = f"(?:{t['pattern']})" if not t["pattern"].startswith("(?:") else t["pattern"]
    ws = r.find(XS + "whiteSpace")
    if ws is not None:
        t["ws"] = ws.get("value")
    enums = [e.get("value") for e in r.findall(XS + "enumeration")]
    if enums:
        t["enum"] = enums
    for f in FACETS:
        n = r.find(XS + f)
        if n is not None:
            t[f] = n.get("value")
    return t


def collect_children(node, out, outer_min=1, outer_max=1):
    """Percorre sequence/choice/all e registra os elementos referenciados com suas cardinalidades."""
    for ch in node:
        tag = ch.tag.replace(XS, "")
        if tag in ("sequence", "choice", "all"):
            mn = occurs(ch.get("minOccurs")) * outer_min
            mx = occurs(ch.get("maxOccurs"))
            mx = -1 if (mx == -1 or outer_max == -1) else mx * outer_max
            if tag == "choice":
                mn = 0 if len([c for c in ch if c.tag == XS + "element"]) > 1 else mn
            collect_children(ch, out, mn, mx)
        elif tag == "element":
            name = ch.get("ref") or ch.get("name")
            mn = occurs(ch.get("minOccurs")) * outer_min
            mx = occurs(ch.get("maxOccurs"))
            mx = -1 if (mx == -1 or outer_max == -1) else mx * outer_max
            out[name] = [mn, mx]


def compile_xsd(path):
    root = ET.parse(path).getroot()
    types, complex_types, element_type = {}, {}, {}
    for st in root.iter(XS + "simpleType"):
        if st.get("name"):
            t = simple_type(st)
            if t:
                types[st.get("name")] = t
    for ct in root.findall(XS + "complexType"):
        complex_types[ct.get("name")] = ct
    for el in root.findall(XS + "element"):
        element_type[el.get("name")] = el.get("type")
    elements = {}
    for name, tname in element_type.items():
        ct = complex_types.get(tname)
        if ct is None:
            continue
        attrs = {}
        for a in ct.iter(XS + "attribute"):
            attrs[a.get("name")] = [a.get("type").replace("xs:", ""), 1 if a.get("use") == "required" else 0]
        children = {}
        collect_children(ct, children)
        elements[name] = {"attrs": attrs, "children": children}
    return {"types": types, "elements": elements, "root": "Doc3040"}


if __name__ == "__main__":
    out = {}
    for arg in sys.argv[1:]:
        ver, path = arg.split("=", 1)
        out[ver] = compile_xsd(path)
    json.dump(out, sys.stdout, ensure_ascii=False, separators=(",", ":"))
