"""Funções comuns para ler o cache de linhas (pdf_linhas.py)."""
import re

def eh_titulo(l, smin=9.0, smax=13):
    t = l['t'].strip()
    return (l['ball'] and smin <= l['s'] <= smax and t == t.upper() and re.search(r'[A-ZÀ-Ü]{3}', t)
            and not re.fullmatch(r'\d+', t))

def num_pagina(l):
    return l['ball'] and re.fullmatch(r'\d{1,3}', l['t'].strip()) and l['s'] >= 10.5

def linhas_intervalo(P, p1, p2, smin=0, smax=99):
    for pn in range(p1, p2 + 1):
        for l in P[pn - 1]['linhas']:
            if num_pagina(l) or not (smin <= l['s'] <= smax):
                continue
            yield pn, l

def secoes(P, p1, p2, smin=9.0, smax=13, corpo_min=8.9, corpo_max=10.6):
    """Divide o intervalo em seções pelo título em maiúsculas. Retorna [{titulo,p,linhas:[...]}]."""
    out = []
    for pn, l in linhas_intervalo(P, p1, p2):
        if eh_titulo(l, smin, smax):
            out.append({'titulo': l['t'].strip(), 'p': pn, 'linhas': []})
        elif out and corpo_min <= l['s'] <= corpo_max:
            out[-1]['linhas'].append(l)
    return out

def texto(linhas, recuo=100):
    """Junta linhas em parágrafos. Nova linha quando começa com negrito (subitem) ou com recuo de parágrafo."""
    partes = []
    for l in linhas:
        t = l['t'].strip()
        if not t:
            continue
        novo = (l['bi'] and re.match(r"^[A-ZÀ-Ü][^:]{1,60}:", t)) or l['x'] >= recuo
        if partes and not novo:
            if partes[-1].endswith('-') and not partes[-1].endswith(' -'):
                partes[-1] = partes[-1] + t
            else:
                partes[-1] += ' ' + t
        else:
            partes.append(t)
    s = '\n'.join(partes)
    s = re.sub(r'“\s+”', '', s)
    return s

def nivel_de(txt):
    m = re.search(r'(?:A partir do|No|Ao atingir o|Quando você atinge o|ao chegar no)\s+(\d+)º\s+nível', txt)
    return int(m.group(1)) if m else None

def achar(P, p, titulo, depois=0):
    """y da linha com o título exato na página p (o n-ésimo, se depois>0)."""
    ys = [l['y'] for l in P[p - 1]['linhas'] if l['t'].strip() == titulo]
    return ys[depois]

def itens_b(P, ini, fim, smin=7.5, smax=10.6, xmin=0, xmax=999, grupos_x=None):
    """Itens "Nome: texto" com o nome em negrito, entre ini=(p,y) e fim=(p,y).
    grupos_x: rótulos de grupo na margem esquerda (x < grupos_x) — cada item vai para o grupo mais próximo em y."""
    itens, rot = [], []
    for pn in range(ini[0], fim[0] + 1):
        for l in P[pn - 1]['linhas']:
            if (pn, l['y']) <= ini or (pn, l['y']) >= fim or num_pagina(l):
                continue
            if grupos_x and l['x'] < grupos_x and l['bi'] and l['s'] >= 9:
                if rot and rot[-1][0] == pn and l['y'] - rot[-1][2] < 16:
                    rot[-1] = (pn, rot[-1][1] + ' ' + l['t'].strip(), l['y'], rot[-1][3])
                else:
                    rot.append((pn, l['t'].strip(), l['y'], l['y']))
                continue
            if not (smin <= l['s'] <= smax and xmin <= l['x'] <= xmax):
                continue
            t = l['t'].strip()
            if l['b'] and l['b'].endswith(':') and len(l['b']) < 70:
                if itens and l['x'] > itens[0]['x'] + 5:
                    # subitem recuado (ex.: formas dos Orbes): fica dentro do item anterior
                    itens[-1]['texto'] += '\n• ' + t
                    continue
                itens.append({'nome': l['b'][:-1].strip(), 'p': pn, 'y': l['y'], 'x': l['x'], 'texto': t[len(l['b']):].strip()})
            elif itens:
                it = itens[-1]
                it['texto'] = (it['texto'][:-1] if it['texto'].endswith('-') and not it['texto'].endswith(' -') else it['texto'] + ' ') + t
            if itens and 'x' not in itens[-1]:
                itens[-1]['x'] = l['x']
    for it in itens:
        if rot:
            cand = [r for r in rot if r[0] == it['p']] or rot
            r = min(cand, key=lambda r: abs((r[2] + r[3]) / 2 - it['y']))
            it['grupo'] = r[1]
        del it['y'], it['x']
    return itens

def linhas_w(ws, xmin=0, xmax=999, smin=0, smax=99, tol=2.5):
    """Agrupa palavras [x0,x1,top,size,bold,italic,t] em linhas: [(y, x, [palavras])]."""
    sel = sorted([w for w in ws if xmin <= w[0] <= xmax and smin <= w[3] <= smax], key=lambda w: (w[2], w[0]))
    out = []
    for w in sel:
        if out and abs(w[2] - out[-1][0]) <= tol:
            out[-1][2].append(w)
        else:
            out.append([w[2], w[0], [w]])
    for l in out:
        l[2].sort(key=lambda w: w[0])
        l[1] = l[2][0][0]
    return out

def itens_w(W, ini, fim, xmin=140, xmax=999, smin=7.5, smax=8.5, grupos_x=None):
    """Como itens_b, mas a partir do cache de palavras (para tabelas com coluna de grupos à esquerda)."""
    itens, rot = [], []
    for pn in range(ini[0], fim[0] + 1):
        ws = W[pn - 1]
        if grupos_x:
            for y, x, pal in linhas_w(ws, 0, grupos_x, 9, 11):
                if not ((pn, y) > ini and (pn, y) < fim) or not all(w[4] for w in pal):
                    continue
                t = ' '.join(w[6] for w in pal)
                if rot and rot[-1][0] == pn and y - rot[-1][3] < 16:
                    rot[-1] = (pn, rot[-1][1] + ' ' + t, rot[-1][2], y)
                else:
                    rot.append((pn, t, y, y))
        for y, x, pal in linhas_w(ws, xmin, xmax, smin, smax):
            if not ((pn, y) > ini and (pn, y) < fim):
                continue
            t = ' '.join(w[6] for w in pal)
            nb = 0
            while nb < len(pal) and pal[nb][4]:
                nb += 1
            b = ' '.join(w[6] for w in pal[:nb])
            if nb and b.endswith(':') and len(b) < 70:
                itens.append({'nome': b[:-1].strip(), 'p': pn, 'y': y, 'y2': y, 'texto': ' '.join(w[6] for w in pal[nb:])})
            elif itens:
                it = itens[-1]
                it['y2'] = y
                it['texto'] = (it['texto'][:-1] if it['texto'].endswith('-') else it['texto'] + ' ') + t
    if rot:
        # rótulos centralizados verticalmente no grupo: parte os itens (por página) em blocos contíguos
        # cujo centro fica mais perto do centro de cada rótulo (busca exaustiva, poucos itens)
        from itertools import combinations
        for pn in sorted({it['p'] for it in itens}):
            its = [it for it in itens if it['p'] == pn]
            rs = [r for r in rot if r[0] == pn]
            if not rs:
                for it in its:
                    it['grupo'] = rot[-1][1]
                continue
            melhor = None
            for cortes in combinations(range(1, len(its)), len(rs) - 1):
                b = (0,) + cortes + (len(its),)
                custo = sum(abs((its[b[i]]['y'] + its[b[i + 1] - 1]['y2']) / 2 - (rs[i][2] + rs[i][3]) / 2) for i in range(len(rs)))
                if melhor is None or custo < melhor[0]:
                    melhor = (custo, b)
            b = melhor[1]
            for i in range(len(rs)):
                for it in its[b[i]:b[i + 1]]:
                    it['grupo'] = rs[i][1]
    for it in itens:
        del it['y'], it['y2']
    return itens
