#!/usr/bin/env python3
"""Lê um PDF dos livros do OP RPG e grava, por página, as linhas com fonte e posição.
Uso: python3 tools/pdf_linhas.py LIVRO.pdf saida.json
Cada linha: {"p": página, "x": x inicial, "y": topo, "s": tamanho, "t": texto,
             "b": trechos em negrito (lista de textos), "bi": linha começa em negrito}
"""
import json, sys, pdfplumber

def linhas_da_pagina(page):
    ws = page.extract_words(extra_attrs=['size', 'fontname'], keep_blank_chars=False)
    ws.sort(key=lambda w: (w['top'], w['x0']))
    grupos = []
    for w in ws:
        if grupos and abs(grupos[-1][0]['top'] - w['top']) <= 2.5 and abs(grupos[-1][0]['size'] - w['size']) < 3:
            grupos[-1].append(w)
        else:
            grupos.append([w])
    out = []
    for g in grupos:
        g.sort(key=lambda w: w['x0'])
        # separa colunas quando há um buraco grande na mesma linha
        partes = [[g[0]]]
        for w in g[1:]:
            if w['x0'] - partes[-1][-1]['x1'] > 40:
                partes.append([w])
            else:
                partes[-1].append(w)
        for pt in partes:
            txt = ''
            for i, w in enumerate(pt):
                if i and w['x0'] - pt[i-1]['x1'] > 0.8:
                    txt += ' '
                txt += w['text']
            bold = [w['text'] for w in pt if 'Bold' in w['fontname']]
            out.append({'x': round(pt[0]['x0'], 1), 'y': round(pt[0]['top'], 1), 'x1': round(pt[-1]['x1'], 1),
                        's': round(pt[0]['size'], 1), 't': txt,
                        'bi': 'Bold' in pt[0]['fontname'], 'ball': all('Bold' in w['fontname'] for w in pt),
                        'b': ' '.join(bold)})
    return out

def main(src, dst):
    pdf = pdfplumber.open(src)
    pages = []
    for i, p in enumerate(pdf.pages):
        pages.append({'p': i + 1, 'w': float(p.width), 'linhas': linhas_da_pagina(p)})
    json.dump(pages, open(dst, 'w', encoding='utf-8'), ensure_ascii=False)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
