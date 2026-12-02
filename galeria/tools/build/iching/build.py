#!/usr/bin/env python3
"""Gera apps/iching.html a partir de template.html + pt.json/en.json/es.json.

Uso: python3 tools/build/iching/build.py apps/iching.html
Depois: python3 tools/tema.py apps/iching.html && python3 tools/galeria.py

Cada <lang>.json é uma lista de 64 entradas na ordem do rei Wen:
  [nome, julgamento, imagem, [linha1..linha6]]  (+ texto de "todas as linhas mudam" em 1 e 2)
Os textos são paráfrases livres, escritas para o galer.ia, a partir da tradução de James Legge (1882, domínio público).
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))

# Trigramas na ordem do Unicode (☰..☷); linhas de baixo para cima, 1 = yang
TRIG = ["qian", "dui", "li", "zhen", "xun", "kan", "gen", "kun"]
BITS = {"qian": (1,1,1), "dui": (1,1,0), "li": (1,0,1), "zhen": (1,0,0),
        "xun": (0,1,1), "kan": (0,1,0), "gen": (0,0,1), "kun": (0,0,0)}
# Tabela do rei Wen: linha = trigrama de cima, coluna = trigrama de baixo
ORD = ["qian", "zhen", "kan", "gen", "kun", "xun", "li", "dui"]
KW = [[1,25,6,33,12,44,13,10],[34,51,40,62,16,32,55,54],[5,3,29,39,8,48,63,60],[26,27,4,52,23,18,22,41],
      [11,24,7,15,2,46,36,19],[9,42,59,53,20,57,37,61],[14,21,64,56,35,50,30,38],[43,17,47,31,45,28,49,58]]

HAN = ("乾 坤 屯 蒙 需 訟 師 比 小畜 履 泰 否 同人 大有 謙 豫 隨 蠱 臨 觀 噬嗑 賁 剝 復 無妄 大畜 頤 大過 坎 離 "
       "咸 恆 遯 大壯 晉 明夷 家人 睽 蹇 解 損 益 夬 姤 萃 升 困 井 革 鼎 震 艮 漸 歸妹 豐 旅 巽 兌 渙 節 中孚 小過 既濟 未濟").split()
PIN = ["Qián","Kūn","Zhūn","Méng","Xū","Sòng","Shī","Bǐ","Xiǎo Chù","Lǚ","Tài","Pǐ","Tóng Rén","Dà Yǒu","Qiān","Yù",
       "Suí","Gǔ","Lín","Guān","Shì Kè","Bì","Bō","Fù","Wú Wàng","Dà Chù","Yí","Dà Guò","Kǎn","Lí","Xián","Héng",
       "Dùn","Dà Zhuàng","Jìn","Míng Yí","Jiā Rén","Kuí","Jiǎn","Xiè","Sǔn","Yì","Guài","Gòu","Cuì","Shēng","Kùn","Jǐng",
       "Gé","Dǐng","Zhèn","Gèn","Jiàn","Guī Mèi","Fēng","Lǚ","Xùn","Duì","Huàn","Jié","Zhōng Fú","Xiǎo Guò","Jì Jì","Wèi Jì"]

def meta():
    out = [None] * 64
    for r, up in enumerate(ORD):
        for c, lo in enumerate(ORD):
            n = KW[r][c]
            out[n-1] = {"b": "".join(map(str, BITS[lo] + BITS[up])), "u": TRIG.index(up), "l": TRIG.index(lo),
                        "h": HAN[n-1], "p": PIN[n-1]}
    assert all(out) and len({m["b"] for m in out}) == 64
    return out

def main(dest):
    dados = {"meta": meta()}
    for l in ("pt", "en", "es"):
        d = json.load(open(os.path.join(AQUI, f"{l}.json"), encoding="utf-8"))
        assert len(d) == 64 and all(len(x[3]) == 6 for x in d), l
        dados[l] = d
    tpl = open(os.path.join(AQUI, "template.html"), encoding="utf-8").read()
    js = json.dumps(dados, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")
    html = tpl.replace("/*DADOS*/null", js)
    # preserva os blocos injetados por tema.py / galeria.py se o destino já existir
    if os.path.exists(dest):
        antigo = open(dest, encoding="utf-8").read()
        for ini, fim in (("/* tema:inicio */", "/* tema:fim */"), ("<!-- galeria:inicio -->", "<!-- galeria:fim -->")):
            if ini in antigo and ini not in html:
                bloco = antigo[antigo.index(ini):antigo.index(fim) + len(fim)]
                alvo = "</style>" if ini.startswith("/*") else "</body>"
                html = html.replace(alvo, bloco + "\n" + alvo, 1)
    open(dest, "w", encoding="utf-8").write(html)
    print("ok", dest, len(html))

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "apps/iching.html")
