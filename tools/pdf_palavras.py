#!/usr/bin/env python3
"""Grava todas as palavras do PDF com posição e fonte (cache para o extrator).
Uso: python3 tools/pdf_palavras.py LIVRO.pdf saida.json"""
import json, sys, pdfplumber
pdf = pdfplumber.open(sys.argv[1])
out = []
for i, p in enumerate(pdf.pages):
    ws = p.extract_words(extra_attrs=['size', 'fontname'])
    out.append([[round(w['x0'], 1), round(w['x1'], 1), round(w['top'], 1), round(w['size'], 1),
                 1 if 'Bold' in w['fontname'] else 0, 1 if ('Italic' in w['fontname'] or 'It' in w['fontname'][-3:]) else 0, w['text']] for w in ws])
json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
