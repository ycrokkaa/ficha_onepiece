#!/usr/bin/env python3
"""Extrai os dados do Livro do Jogador 2.1 e do Guia do Narrador 2.0 para data.json e data.js.

Uso:
  python3 tools/pdf_linhas.py   "OP RPG - Livro do Jogador 2.1 - Padrão.pdf" /tmp/lj-linhas.json
  python3 tools/pdf_palavras.py "OP RPG - Livro do Jogador 2.1 - Padrão.pdf" /tmp/lj-palavras.json
  python3 tools/pdf_linhas.py   "OP RPG - Guia do Narrador 2.0 - Padrão.pdf" /tmp/gn-linhas.json
  python3 tools/pdf_palavras.py "OP RPG - Guia do Narrador 2.0 - Padrão.pdf" /tmp/gn-palavras.json
  pdftotext -layout LJ.pdf /tmp/lj-layout.txt ; pdftotext -layout GN.pdf /tmp/gn-layout.txt
  python3 tools/extrair.py /tmp [Manual-dos-Inimigos.pdf]   (gera data.json e data.js na raiz do repositório)

Cada item guarda "p" (página do livro). Páginas do PDF = páginas impressas nos dois livros.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from ext_base import secoes, texto, nivel_de, eh_titulo, linhas_intervalo
from ext_tecnicas import tecnicas_da_pagina
from ext_bestiario import bestiario, stats_por_nd, manual_inimigos

D = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
LJ = json.load(open(f'{D}/lj-linhas.json', encoding='utf-8'))
LJW = json.load(open(f'{D}/lj-palavras.json', encoding='utf-8'))
GN = json.load(open(f'{D}/gn-linhas.json', encoding='utf-8'))
GNW = json.load(open(f'{D}/gn-palavras.json', encoding='utf-8'))

def cap(s):
    """Título em maiúsculas -> Capitalizado (mantém preposições minúsculas)."""
    peq = {'de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'no', 'na', 'em', 'com', 'por', 'para', 'ao', 'à', 'sem'}
    out = []
    for i, w in enumerate(s.lower().split(' ')):
        if i and w in peq:
            out.append(w)
        else:
            out.append('-'.join(x[:1].upper() + x[1:] for x in w.split('-')))
    return ' '.join(out)

def sec_filtradas(P, p1, p2, xmax=None, xmin=None, smin=9.0, smax=13, ignora=()):
    """Seções, juntando à anterior os títulos que não batem com a posição esperada (títulos de tabela)."""
    res = []
    for pn, l in linhas_intervalo(P, p1, p2):
        tit = eh_titulo(l, smin, smax)
        if tit and (xmax is None or l['x'] <= xmax) and (xmin is None or l['x'] >= xmin) and l['t'].strip() not in ignora:
            res.append({'titulo': l['t'].strip(), 'p': pn, 'linhas': []})
        elif res and tit:
            res[-1]['linhas'].append(dict(l, t='▸ ' + cap(l['t'].strip()) + ':', bi=True, x=200))
        elif res and 8.9 <= l['s'] <= 10.6:
            res[-1]['linhas'].append(l)
    return res

DATA = {'fonte': {'lj': 'OP RPG – Livro do Jogador 2.1', 'gn': 'OP RPG – Guia do Narrador 2.0'}}

# ---------------- Habilidades Básicas (p. 38–40) ----------------
hb = []
for s in sec_filtradas(LJ, 38, 40, xmax=80):
    if s['titulo'].startswith('3.2') or 'REGRA OPCIONAL' in s['titulo']:
        continue
    hb.append({'nome': cap(s['titulo']), 'p': s['p'], 'texto': texto(s['linhas'])})
DATA['habilidadesBasicas'] = hb

# ---------------- Estilos de Combate (p. 41–112) ----------------
EST = [('Atirador', 41), ('Aventureiro', 49), ('Brutamontes', 55), ('Carateca Homem-Peixe', 61), ('Ciborgue', 66),
       ('Espadachim', 72), ('Guerrilheiro', 79), ('Lutador', 85), ('Ninja', 90), ('Okama Kenpo', 96),
       ('Rokushiki', 101), ('Samurai', 107), (None, 113)]
ATRS = {'Força': 'FOR', 'Destreza': 'DES', 'Constituição': 'CON', 'Sabedoria': 'SAB', 'Vontade': 'VON', 'Presença': 'PRE'}

def campo(linhas, rotulo):
    for l in linhas:
        m = re.match(rotulo + r'\s*:\s*(.*)', l['t'])
        if m:
            return m.group(1).strip()
    return ''

def atrs_de(txt):
    return [v for k, v in ATRS.items() if k in txt]

tec_todas = []
for pn in range(1, len(LJW) + 1):
    tec_todas += tecnicas_da_pagina(LJW[pn - 1], pn)

estilos = []
for (nome, a), (_, b) in zip(EST, EST[1:]):
    p1 = LJ[a - 1]['linhas']
    dv = campo(p1, 'Dado de Vida')
    info = {
        'nome': nome, 'p': a,
        'dv': int(re.search(r'1d(\d+)', dv).group(1)),
        'pv1': campo(p1, r'PV no 1º Nível'),
        'equipProf': campo(p1, r'Equipamentos?'),
        'salvaguardas': atrs_de(campo(p1, 'Salvaguardas')),
        'pericias': campo(p1, 'Perícias'),
        'primario': atrs_de(campo(p1, 'Atributo Primário')),
        'armaFavorita': campo(p1, 'Arma Favorita'),
        'hbInata': re.findall(r'“([^”]+)”', campo(p1, 'Habilidade Básica Inata')),
    }
    eq = [l['t'] for l in p1 if l['t'].startswith('Equipamento')]
    info['equipInicial'] = re.sub(r'^Equipamentos?:\s*', '', eq[-1]) if len(eq) > 1 else ''
    # características: seções a partir de "CARACTERÍSTICAS DE COMBATE"
    secs = sec_filtradas(LJ, a, b - 1, smin=9.0, smax=10.6, xmin=150)
    carac, dentro = [], False
    for s in secs:
        t = s['titulo']
        if not dentro:
            # a página de características começa com título grande; detectamos pela primeira seção com nível
            if s['p'] > a and (nivel_de(texto(s['linhas'])) or t == 'TÉCNICAS'):
                dentro = True
            else:
                continue
        if t in ('TÉCNICAS DE COMBATE', 'TÉCNICAS AUXILIARES') or t.startswith('ESTILO DE') or t.startswith('NÍVEL') \
           or (t.startswith('TÉCNICAS') and t != 'TÉCNICAS'):
            break
        txt = texto(s['linhas'])
        if not txt:
            continue
        carac.append({'nome': cap(t), 'p': s['p'], 'nivel': nivel_de(txt) or 1, 'texto': txt})
    limpo = []
    for c in carac:
        if limpo and (c['nome'] == limpo[-1]['nome'] or (c['nivel'] == 1 and limpo[-1]['nivel'] >= 18)):
            if c['nome'] == limpo[-1]['nome']:
                limpo[-1]['texto'] += '\n' + c['texto']
            continue
        limpo.append(c)
    info['caracteristicas'] = limpo
    ts = [dict(t, estilo=nome) for t in tec_todas if a <= t['p'] < b]
    for t in ts:
        t['nome'] = cap(t['nome'])
        t['tipo'] = 'auxiliar' if t.get('aux') else 'combate'
    info['tecnicas'] = ts
    # CD das técnicas: "CD das Técnicas = 8 + Bônus de Proficiência + seu modificador de X"
    for pn in range(a, b):
        for l in LJ[pn - 1]['linhas']:
            if l['t'].startswith('CD das Técnicas'):
                info['cdAtr'] = atrs_de(l['t']) or info['primario']
                info['cdTexto'] = l['t']
    estilos.append(info)
DATA['estilos'] = estilos

# pré-requisitos de multiestilo (p. 113)
pre = {}
ls113 = LJ[112]['linhas']
for l in ls113:
    for e, _ in EST[:-1]:
        if l['t'].strip() == e or l['t'].startswith(e + ' '):
            resto = l['t'][len(e):].strip() or ' '.join(m['t'] for m in ls113 if m is not l and abs(m['y'] - l['y']) < 2.5)
            if re.search(r'\d\d', resto):
                pre[e] = resto.strip()
DATA['multiestiloPre'] = pre

# técnicas de exemplo fora dos estilos (Akuma no Mi, p. 190–229)
DATA['tecnicasExemplo'] = [dict(t, nome=cap(t['nome']), tipo='auxiliar' if t.get('aux') else 'combate')
                           for t in tec_todas if t['p'] >= 190]
# Técnicas que os Treinamentos com Arma dão (p. 183–186)
DATA['tecnicasTreino'] = [dict(t, nome=cap(t['nome']), tipo='auxiliar' if t.get('aux') else 'combate')
                          for t in tec_todas if 183 <= t['p'] <= 186]
for t in DATA['tecnicasTreino']:
    t['desc'] = t['desc'].removeprefix('– ')
# a caixa desta tem os rótulos fora do lugar de sempre, então o leitor não a encontra
DATA['tecnicasTreino'].append({'nome': 'My Little Friend', 'p': 184, 'dur': 'Instantâneo', 'alc': 'Até 15 metros, Cone', 'grau': 3, 'pp': 5,
    'req': 'Escopeta (30 munições esféricas) ou metralhadora (60 munições perfurantes), Ação Poderosa', 'dano': '6d6 de dano Contundente ou Perfurante', 'ac': 'Possível', 'tipo': 'combate',
    'desc': 'Ao assumir uma postura intimidadora, você realiza 3 rajadas de tiro para todas as direções. Toda criatura dentro da área da Técnica deve fazer uma Salvaguarda de Destreza. Sofrendo todo o dano se falhar ou metade desse dano se obtiver sucesso.\nSalvaguardas utilizam o mesmo cálculo do seu Estilo de Combate. Caso possua mais de 1 Estilo de Combate, escolha qual deles será utilizado para determinar a CD.'})


# ---------------- grandes blocos por título grande (espécies, profissões, maestrias) ----------------
def por_nome_grande(P, p1, p2, smin, smax=40):
    out = []
    for pn, l in linhas_intervalo(P, p1, p2):
        t = l['t'].strip()
        if l['ball'] and smin <= l['s'] <= smax and t == t.upper() and re.search('[A-ZÀ-Ü]{3}', t):
            out.append({'nome': cap(t), 'p': pn, 'linhas': []})
        elif out:
            if eh_titulo(l, 9.0, 13):
                out[-1]['linhas'].append(dict(l, t='▸ ' + cap(t) + ':', bi=True, x=200))
            elif 8.9 <= l['s'] <= 10.6:
                out[-1]['linhas'].append(l)
    return out

def campos_bold(linhas, nomes):
    d = {}
    for n in nomes:
        v = campo(linhas, n)
        if v:
            d[n] = v
    return d

especies = []
for b in por_nome_grande(LJ, 16, 31, 30):
    f = campos_bold(b['linhas'], ['Ajuste de Atributo', 'Preconceito', 'Pontos de Vida Base', 'Tamanho', 'Peso', 'Deslocamento', 'Nado', 'Voo'])
    pv = re.search(r'(\d+) Pontos de Vida', f.get('Pontos de Vida Base', ''))
    desl = re.search(r'([\d,]+) metros', f.get('Deslocamento', ''))
    nado = re.search(r'([\d,]+) metros?', f.get('Nado', ''))
    corpo = [l for l in b['linhas'] if not any(l['t'].startswith(k + ':') for k in f)]
    especies.append({'nome': b['nome'], 'p': b['p'], 'pvBase': int(pv.group(1)) if pv else None,
                     'desl': float(desl.group(1).replace(',', '.')) if desl else None,
                     'nado': float(nado.group(1).replace(',', '.')) if nado else None,
                     'campos': f, 'texto': texto(corpo)})
DATA['especies'] = especies
variacoes = []
for s2 in sec_filtradas(LJ, 32, 32, xmax=80):
    if s2['titulo'].startswith('2.3'):
        continue
    variacoes.append({'nome': cap(s2['titulo']), 'p': s2['p'], 'texto': texto(s2['linhas'])})
DATA['variacoesRaras'] = variacoes

profissoes = []
for b in por_nome_grande(LJ, 135, 158, 20):
    profissoes.append({'nome': b['nome'], 'p': b['p'], 'texto': texto(b['linhas'])})
DATA['profissoes'] = profissoes

maestrias = []
for b in por_nome_grande(LJ, 118, 129, 14, 20):
    maestrias.append({'nome': b['nome'], 'p': b['p'], 'texto': texto(b['linhas'])})
DATA['maestrias'] = maestrias

# ---------------- Singularidades e Defeitos (p. 162–169) ----------------
def lista_categoria(p1, p2, cat_x=150):
    out, cat = [], ''
    for pn, l in linhas_intervalo(LJ, p1, p2):
        t = l['t'].strip()
        if eh_titulo(l, 9.0, 13):
            if l['x'] > cat_x and l['s'] >= 10:
                cat = cap(t)
                continue
            out.append({'nome': cap(t), 'p': pn, 'cat': cat, 'linhas': []})
        elif out and 8.9 <= l['s'] <= 10.6:
            out[-1]['linhas'].append(l)
    for o in out:
        o['texto'] = texto(o.pop('linhas'))
    return out
DATA['singularidades'] = lista_categoria(162, 165)
DATA['defeitos'] = lista_categoria(166, 169)

# ---------------- Antecedentes (p. 170–175) ----------------
antecedentes = []
for s2 in sec_filtradas(LJ, 170, 175, xmin=200):
    antecedentes.append({'nome': cap(s2['titulo']), 'p': s2['p'], 'texto': texto(s2['linhas'])})
DATA['antecedentes'] = antecedentes

# ---------------- Treinamentos (p. 177–188) ----------------
trein, cat = [], ''
for pn, l in linhas_intervalo(LJ, 177, 188):
    t = l['t'].strip()
    if eh_titulo(l, 9.0, 13):
        if l['x'] < 150 or t.startswith('TREINAMENTO') or t in ('TEMPO DE TREINAMENTO', 'NECESSIDADE DE UM TUTOR', 'TIPOS DE TREINAMENTOS'):
            if t.startswith('TREINAMENTO'):
                cat = cap(t)
            continue
        trein.append({'nome': cap(t), 'p': pn, 'cat': cat, 'linhas': []})
    elif trein and 8.9 <= l['s'] <= 10.6:
        trein[-1]['linhas'].append(l)
for t in trein:
    ls = t.pop('linhas')
    head = [l for l in ls if l['t'].startswith('Tempo de Treinamento') or l['t'] == 'Requisito']
    vals = [l['t'] for l in ls if not l['bi'] and len(l['t']) < 40][:4] if head else []
    if len(vals) == 4:
        t['tempo'], t['pt'], t['tutor'], t['req'] = vals
        try:
            t['pt'] = int(t['pt'])
        except ValueError:
            pass
        corpo = [l for l in ls if l not in head and l['t'] not in vals]
    else:
        corpo = ls
    t['texto'] = texto(corpo)
DATA['treinamentos'] = trein

# ---------------- Haki (p. 235–242) ----------------
haki, tipo, est = [], '', ''
for pn, l in linhas_intervalo(LJ, 235, 242):
    t = l['t'].strip()
    if eh_titulo(l, 9.0, 13):
        if t.startswith('HAKI D'):
            tipo = cap(t); continue
        if t.startswith('ESTÁGIO'):
            est = cap(t.replace('ESTÁGIO ', '')); continue
        if t in ('TALENTOS',) or l['x'] < 150:
            continue
        haki.append({'nome': cap(t), 'p': pn, 'haki': tipo or 'Haki do Armamento', 'estagio': est, 'linhas': []})
    elif haki and 8.9 <= l['s'] <= 10.6:
        haki[-1]['linhas'].append(l)
for h in haki:
    h['texto'] = texto(h.pop('linhas'))
    m = re.search(r'Requisito:\s*([^\n]*?)(\d+)\s*PA', h['texto'])
    if m:
        h['pa'] = int(m.group(2))
        h['req'] = m.group(1).strip(' ,;e')
DATA['hakiTalentos'] = haki

# ---------------- Condições (p. 269–273) ----------------
cond = []
for s2 in sec_filtradas(LJ, 269, 272, xmax=80):
    if re.match(r'\d+\.\d', s2['titulo']):
        continue
    cond.append({'nome': cap(s2['titulo']), 'p': s2['p'], 'texto': texto(s2['linhas'])})
for c in cond:
    m = re.search(r'Custo em PP[^|]*\|\s*(\d+)\s*Pontos? de Poder', c['texto'])
    if m:
        c['pp'] = int(m.group(1))
        c['texto'] = re.sub(r'Custo em PP[^|]*\|\s*\d+\s*Pontos? de Poder\.?\s*', '', c['texto']).strip()
DATA['condicoes'] = cond

# ---------------- Efeitos de Técnica (p. 196–207) ----------------
efeitos, cat = [], ''
for pn, l in linhas_intervalo(LJ, 196, 207):
    t = l['t'].strip()
    if eh_titulo(l, 9.5, 13):
        if t in ('CONTROLE', 'OFENSIVO', 'SUPORTE', 'REDUÇÃO NO CUSTO'):
            cat = cap(t); continue
        if l['x'] < 200 or t in ('AUMENTO NO CUSTO',):
            if efeitos and l['x'] >= 150:
                efeitos[-1]['linhas'].append(dict(l, t='▸ ' + cap(t) + ':', bi=True, x=200))
            continue
        efeitos.append({'nome': cap(t), 'p': pn, 'cat': cat, 'linhas': []})
    elif efeitos and 8.9 <= l['s'] <= 10.6:
        efeitos[-1]['linhas'].append(l)
for e in efeitos:
    e['texto'] = texto(e.pop('linhas'))
    for rot, k in (('Custo Efeito', 'custo'), ('Redução', 'reducao'), ('Exigência', 'exige')):
        m = re.search(rot + r':\s*([^\n]+)', e['texto'])
        if m:
            e[k] = m.group(1).strip()
    m = re.search(r'Em Duração Prolongada \(([^)]*)\)', e['texto'])
    if m:
        e['prolongada'] = m.group(1)
    m = re.match(r'\s*([+-]?\d+)\s*PP', e.get('custo') or e.get('reducao') or '')
    if m:
        e['pp'] = int(m.group(1)) if 'custo' in e else -abs(int(m.group(1)))
DATA['efeitosTecnica'] = efeitos

# ---------------- Manifestações de Poder especiais e exemplos (p. 209–210) ----------------
mps, modo = [], ''
for pn, l in linhas_intervalo(LJ, 209, 211):
    t = l['t'].strip()
    if eh_titulo(l, 9.5, 13):
        modo = 'especial' if 'ESPECIAIS' in t else ('exemplo' if 'EXEMPLOS' in t else '')
        if t.startswith('6.10'):
            break
        continue
    if not modo or not (8.9 <= l['s'] <= 10.6):
        continue
    m = re.match(r'^([A-ZÀ-Ü][^:]{2,60}):\s*(.*)', t)
    if l['bi'] and m and l['x'] < 100:
        mps.append({'nome': m.group(1).strip(), 'p': pn, 'tipo': modo, 'linhas': [dict(l, t=m.group(2))]})
    elif mps:
        mps[-1]['linhas'].append(l)
for m in mps:
    m['texto'] = texto(m.pop('linhas'))
DATA['manifestacoes'] = mps


# ---------------- Equipamentos de aventura (p. 245–250) ----------------
equip, cat = [], ''
for pn, l in linhas_intervalo(LJ, 245, 250):
    t = l['t'].strip()
    if eh_titulo(l, 9.5, 13) and l['x'] > 150:
        cat = cap(t); continue
    m = re.match(r'^(.+?)\s*\(([^)]+)\)\s*\|\s*(.+)$', t)
    if l['ball'] and m:
        equip.append({'nome': m.group(1).strip(), 'raridade': m.group(2), 'peso': m.group(3).strip(), 'cat': cat, 'p': pn, 'linhas': []})
    elif equip and l['s'] >= 8.9 and t != '฿':
        equip[-1]['linhas'].append(l)
for e in equip:
    tx = texto(e.pop('linhas'))
    m = re.search(r'Preço:\s*([\d\.]+)', tx)
    e['preco'] = int(m.group(1).replace('.', '')) if m else None
    e['texto'] = re.sub(r'^Preço:[^\n]*\n?', '', tx).replace('Descrição: ', '')
DATA['equipamentos'] = equip

# ---------------- Armas (p. 252–254): cartões com Propriedade / Preço / Peso / Dano ----------------
def armas_da_pagina(ws, pn):
    heads = sorted({round(w[2]) for w in ws if w[4] and w[6] == 'Propriedade'})
    cats = [(w[2], w) for w in ws if w[4] and w[3] >= 9.5 and w[0] > 200 and w[6].isupper() and len(w[6]) > 2]
    out = []
    for i, y in enumerate(heads):
        y2 = heads[i + 1] if i + 1 < len(heads) else 2000
        catw = [c for c in cats if c[0] < y]
        bloco = [w for w in ws if y + 2 < w[2] < y2 - 3 and w[6] not in ('฿', '✠')]
        # um título de categoria no meio do bloco encerra o bloco
        corte = [w[2] for w in bloco if w[4] and w[3] >= 9.5 and w[0] > 200 and w[6].isupper() and len(w[6]) > 3]
        if corte:
            bloco = [w for w in bloco if w[2] < min(corte) - 1]
        nome = ' '.join(w[6] for w in sorted([w for w in bloco if w[3] >= 9.5 and w[0] < 150], key=lambda w: (round(w[2]), w[0])))
        # a linha 1 (propriedade/preço/peso/dano) é a primeira com algo na coluna de preço/peso
        prim = min((w[2] for w in bloco if w[3] < 9.5 and 360 <= w[0] < 450), default=min((w[2] for w in bloco), default=y))
        linha1 = [w for w in bloco if w[3] < 9.5 and abs(w[2] - prim) < 6]
        tudo = ' '.join(w[6] for w in sorted(linha1, key=lambda w: w[0]))
        m = re.match(r'^(.*?)\s*(-|[\d\.]{3,})\s+([\d,]+\s*kg|-)\s*(.*)$', tudo)
        prop = (m.group(1) if m else tudo).strip() or '-'
        desc = [w for w in bloco if w[3] < 9.5 and w[2] - prim >= 6]
        dl = {}
        for w in desc:
            dl.setdefault(round(w[2] / 2.5), []).append(w)
        dtx = []
        for k in sorted(dl):
            ln = ' '.join(w[6] for w in sorted(dl[k], key=lambda w: w[0]))
            if dtx and not ln.startswith(('Expertise:', 'Dano:')):
                dtx[-1] += ' ' + ln
            else:
                dtx.append(ln)
        out.append({'nome': nome.replace(' /', '/').strip(), 'p': pn, 'cat': cap(' '.join(c[1][6] for c in catw[-1:]) if catw else ''),
                    'prop': prop, 'preco': int(m.group(2).replace('.', '')) if m and m.group(2) != '-' else None,
                    'peso': m.group(3) if m else '', 'dano': m.group(4).strip() if m else '',
                    'texto': '\n'.join(dtx)})
    return out
armas = []
for pn in range(252, 255):
    armas += armas_da_pagina(LJW[pn - 1], pn)
DATA['armas'] = armas


# marciais: o livro não dá dado; o dano é o do ataque desarmado (p251 "extensões do corpo"; desarmado p290)
for a in DATA['armas']:
    a['dano'] = re.sub(r'^-\s+', '', a['dano'])
    if a['cat'].startswith('Marciais'):
        a['danoNota'] = 'Dado do ataque desarmado (p251, p290)'
# condições: "Ponto de Origem" é regra de área (p269), não condição; "Não pode ser reproduzido" fica sem custo
DATA['condicoes'] = [c for c in DATA['condicoes'] if c['nome'] != 'Ponto de Origem']
for c in DATA['condicoes']:
    if c.get('pp') is None and 'Não pode ser reproduzido' in c.get('texto', ''):
        c['reproduzivel'] = False

# ---------------- Tabelas (texto com layout) ----------------
from ext_tabelas import (avanco, faixas_dado, heavy_point, tipos_lp, tipos_zoan, tipos_mitica, criacao_points,
                         ponto_virtual, animal_vinculado, ficha_criatura, secoes_por_grau)
from ext_base import itens_b, itens_w, achar
LT = open(f'{D}/lj-layout.txt', encoding='utf-8').read().split('\f')
GT = open(f'{D}/gn-layout.txt', encoding='utf-8').read().split('\f')
DATA['avanco'] = {'p': 13, 'linhas': avanco(LT)}
def epicos(T, p=116):
    out = []
    for l in T[p - 1].split('\n'):
        m = re.match(r'^\s*([\d\.]{7,})\s+(\d{2})\s+(\d+)\s+(.+?)\s*$', l)
        if m:
            out.append({'xp': int(m.group(1).replace('.', '')), 'nivel': int(m.group(2)), 'pp': int(m.group(3)), 'carac': m.group(4)})
    return out
DATA['epicos'] = {'p': 116, 'linhas': epicos(LT)}
DATA['ataqueDesarmado'] = {'p': 38, 'fonte': 'Corpo de Guerreiro', 'faixas': faixas_dado(LT, 38, 'ATAQUE DESARMADO')}

def secs(P, p1, p2, **kw):
    return [dict(s, texto=texto(s['linhas'])) for s in secoes(P, p1, p2, **kw)]

def sec_txt(P, p, titulo, n=0):
    ss = [s for s in secs(P, p, p) if s['titulo'] == titulo]
    return ss[n]['texto'] if len(ss) > n else ''

ak = {}
ak['tiposLP'] = {'p': 211, **tipos_lp(LT)}
ak['tiposZoan'] = {'p': 217, **tipos_zoan(LT)}
ak['tiposMitica'] = {'p': 225, **tipos_mitica(LT)}
ak['graus'] = secoes_por_grau(secs(LJ, 194, 195))
ak['pontoVirtual'] = {'p': 208, 'base': 6, 'maxEfeitos': 12, 'linhas': ponto_virtual(LT)}
ak['criacaoPoints'] = {'p': 220, 'linhas': criacao_points(LT)}
ak['forcaAnimal'] = {'p': 220, 'faixas': faixas_dado(LT, 220, 'FORÇA ANIMAL')}
ak['heavyPoint'] = {'p': 221, 'pv': heavy_point(LT)}
ak['aspectosInatos'] = [{'tipo': cap(t), 'p': 211, 'texto': sec_txt(LJ, 211, t)} for t in ('LOGIA', 'PARAMECIA', 'ZOAN')]
ak['aspectosInatos'][0]['texto'] += '\nIntangibilidade: ' + sec_txt(LJ, 211, 'INTANGIBILIDADE')
ak['usuarios'] = [{'nome': cap(s['titulo']), 'p': s['p'], 'texto': s['texto']} for s in secs(LJ, 212, 226)
                  if s['titulo'].startswith(('USUÁRIO ', 'DE USUÁRIO', 'ESTÁGIO DESPERTO', 'DESPERTAR ', 'REQUISITO'))
                  or s['titulo'] in ('CARACTERÍSTICAS DA ZOAN MÍTICA', 'TÉCNICAS E POINTS', 'FORMAS', 'FORMA ORIGINAL',
                                     'FORMA HÍBRIDA', 'FORMA ANIMAL', 'POINTS', 'CRIANDO POINTS', 'TRAÇOS REALÇADOS',
                                     'MANTER A CONSCIÊNCIA', 'MESCLANDO TÉCNICAS COM TRAÇOS REALÇADOS')]
ak['usuarios'] = [u for u in ak['usuarios'] if u['texto'] and u['p'] not in (224,) and not (u['p'] == 226 and u['nome'] == 'Aspecto Inato')]
ak['mpExemplos'] = itens_b(LJ, (209, achar(LJ, 209, 'EXEMPLOS DE MANIFESTAÇÕES DE PODER')),
                           (209, achar(LJ, 209, 'MANIFESTAÇÕES DE PODER ESPECIAIS')), smin=9)
ak['mpEspeciais'] = itens_b(LJ, (209, achar(LJ, 209, 'MANIFESTAÇÕES DE PODER ESPECIAIS')),
                            (210, achar(LJ, 210, 'USOS COTIDIANOS DAS SUAS HABILIDADES')), smin=9, xmax=110)
ak['tracosComuns'] = itens_b(LJ, (217, achar(LJ, 217, 'TRAÇOS COMUNS')), (218, 0))
ak['predador'] = {'p': 218, 'texto': sec_txt(LJ, 218, 'CARNÍVOROS E HERBÍVOROS').split('Predador:', 1)[-1].strip()}
ak['tracosEspecificos'] = itens_w(LJW, (218, achar(LJ, 218, 'Grupos')), (219, achar(LJ, 219, 'TRAÇOS ANCESTRAIS')), grupos_x=140)
ak['tracosAncestrais'] = itens_b(LJ, (219, achar(LJ, 219, 'TRAÇOS ANCESTRAIS')), (219, achar(LJ, 219, 'FORMAS')), smin=9)
pts = []
for s in secs(LJ, 220, 223):
    if s['titulo'].endswith(' POINT') and s['titulo'] != 'ARM POINT: HEAVY GONG':
        pts.append({'nome': cap(s['titulo']).replace('Point', 'Point'), 'p': s['p'], 'texto': s['texto'],
                    'tecnicas': [t for t in tec_todas if s['p'] <= t['p'] <= s['p'] + 1
                                 and t['nome'].startswith(s['titulo'] + ':')]})
ak['pointsModelo'] = pts
DATA['akuma'] = ak

DATA['animalVinculado'] = {'p': 135, 'animais': animal_vinculado(LT),
                           'texto': sec_txt(LJ, 135, 'VÍNCULO ANIMAL'),
                           'regras': [s for s in secs(LJ, 135, 135) if s['titulo'] == 'VÍNCULO ANIMAL'] and
                           itens_w(LJW, (135, achar(LJ, 135, 'TREINAMENTO ANIMAL')), (135, achar(LJ, 135, 'ADESTRAR ANIMAIS')), xmin=0, smax=10.6)}
DATA['criaturas'] = [ficha_criatura(LT, 23, 'COBRA BÉLICA')]

# ---------------- Guia do Narrador: calculadoras do escudo ----------------
def limites_xp(T, p=45):
    out = []
    for l in T[p - 1].split('\n') + T[p].split('\n'):
        m = re.match(r'^\s*(\d+)º\s+([\d\.]+)\s+([\d\.]+)\s+([\d\.]+)\s+([\d\.]+)\s*$', l)
        if m:
            out.append([int(x.replace('.', '')) for x in m.groups()])
    return [{'nivel': r[0], 'facil': r[1], 'media': r[2], 'dificil': r[3], 'mortal': r[4]} for r in out[:20]]

def multiplicadores(T, p=46):
    out = []
    for l in T[p - 1].split('\n'):
        for a, b, mult in re.findall(r'(\d+)(?:\s*[–-]\s*(\d+)|\s+ou mais)?\s+x\s*([\d,]+)', l):
            out.append({'de': int(a), 'ate': int(b) if b else (int(a) if 'ou mais' not in l.split(a, 1)[1][:10] else None),
                        'mult': float(mult.replace(',', '.'))})
    return sorted(out, key=lambda r: r['de'])

def xp_por_nd(T, p=126):
    out = []
    for l in T[p - 1].split('\n'):
        if re.match(r'^\s*(\d+/\d+|\d+)\s{3,}(0 ou 10|[\d\.]+)\b', l):
            for nd, xp in re.findall(r'(\d+/\d+|\d+)\s{3,}(0 ou 10|[\d\.]+)', l):
                out.append({'nd': nd, 'xp': 10 if xp == '0 ou 10' else int(xp.replace('.', ''))})
    return sorted(out, key=lambda r: eval(r['nd']))

DATA['narrador'] = {'limitesXP': {'p': 45, 'linhas': limites_xp(GT)},
                    'multiplicadores': {'p': 46, 'linhas': multiplicadores(GT)},
                    'xpPorND': {'p': 126, 'linhas': xp_por_nd(GT)},
                    'statsPorND': {'p': 124, 'linhas': stats_por_nd(GT)}}
DATA['bestiario'] = bestiario(LT, GT)
# Manual dos Inimigos (prévia/playtest): 2º argumento, ou o arquivo na pasta do projeto
MI = sys.argv[2] if len(sys.argv) > 2 else '/mnt/project-files/OP RPG - Manual dos Inimigos - Playtest.pdf'
if os.path.exists(MI):
    DATA['bestiario'] += manual_inimigos(MI)
    DATA['fonte']['mi'] = 'OP RPG – Manual dos Inimigos (Prévia 2.0, playtest de 13/04/2026)'
else:
    print('AVISO: Manual dos Inimigos não encontrado; o bestiário fica só com o LJ e o Guia')

# ---------------- Regras (cartões do Guia) ----------------
REGRAS_LJ = [(8, 14), (34, 37), (160, 161), (176, 176), (189, 190), (191, 230), (231, 234), (244, 244), (251, 251),
             (255, 257), (258, 297), (298, 325)]
REGRAS_GN = [(44, 47), (103, 122)]
def regras(P, faixas, livro):
    out, capitulo = [], ''
    for p1, p2 in faixas:
        for s in secs(P, p1, p2, smax=20):
            t = s['titulo']
            if re.match(r'^\d+\.\d+\s*[–-]', t):
                capitulo = re.sub(r'\s*[–-]\s*', ' – ', cap(t), count=1)
            if not s['texto'] or len(s['texto']) < 40:
                continue
            out.append({'livro': livro, 'cap': capitulo, 'titulo': cap(t) if not re.match(r'^\d', t) else capitulo,
                        'p': s['p'], 'texto': s['texto']})
    return out
DATA['regras'] = regras(LJ, REGRAS_LJ, 'lj') + regras(GN, REGRAS_GN, 'gn')

# material extra: Estilos de Combate Exclusivos (livro 'ec')
import ext_exclusivos
if os.path.exists(ext_exclusivos.PDF):
    ext_exclusivos.junta(DATA)
else:
    print('AVISO: PDF dos Estilos Exclusivos não encontrado; rode tools/ext_exclusivos.py com o caminho dele')

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js = json.dumps(DATA, ensure_ascii=False, separators=(',', ':'))
open(f'{REPO}/data.json', 'w', encoding='utf-8').write(js)
open(f'{REPO}/data.js', 'w', encoding='utf-8').write('/* gerado por tools/extrair.py — não editar à mão */\nwindow.OP_DATA=' + js + ';\n')
print({k: (len(v) if isinstance(v, (list, dict)) else v) for k, v in DATA.items()})
print('data.js', len(js) // 1024, 'KB')
