"""Extrai blocos de Técnica (caixas com Duração/Alcance/Requisito/Dano) de um cache de palavras."""
import re

LABELS = ('Duração', 'Alcance', 'Requisito', 'Dano')

def linhas(ws, tol=2.2):
    ws = sorted(ws, key=lambda w: (w[2], w[0]))
    out = []
    for w in ws:
        if out and abs(out[-1][0][2] - w[2]) <= tol:
            out[-1].append(w)
        else:
            out.append([w])
    for l in out:
        l.sort(key=lambda w: w[0])
    return out

def junta(ws):
    t = ''
    for i, w in enumerate(ws):
        if i and w[0] - ws[i-1][1] > 0.8:
            t += ' '
        t += w[6]
    return t

def tecnicas_da_pagina(ws, pagina):
    """ws: palavras [x0,x1,top,size,bold,italic,text]. Retorna lista de técnicas."""
    pequenos = [w for w in ws if w[3] <= 8.6]
    # títulos: linhas em negrito, maiúsculas, centralizadas (x0 > 200), sem palavras regulares
    tit = []
    for l in linhas(pequenos):
        t = junta(l)
        if all(w[4] for w in l) and l[0][0] > 150 and t == t.upper() and re.search(r'[A-ZÀ-Ü]{2}', t) and len(t) > 2 \
           and not t.startswith('ATAQUE COMBINADO') and not re.fullmatch(r'\d+º', t):
            tit.append((l[0][2], t, l))
    res = []
    for i, (y, nome, _) in enumerate(tit):
        y2 = tit[i+1][0] if i + 1 < len(tit) else 1e9
        bloco = [w for w in pequenos if y < w[2] < y2 - 1]
        labs = [w for w in bloco if w[4] and w[6] in LABELS and 195 < w[0] < 240]
        if not labs:
            continue
        ytop = min(w[2] for w in labs)
        info = {'nome': nome.title() if False else nome, 'p': pagina}
        for lab in labs:
            val = [w for w in bloco if abs(w[2] - lab[2]) <= 2.2 and w[0] > lab[1] + 2]
            info[{'Duração': 'dur', 'Alcance': 'alc', 'Requisito': 'req', 'Dano': 'dano'}[lab[6]]] = junta(val)
        g = [w for w in bloco if w[4] and re.fullmatch(r'\d+º', w[6]) and w[0] < 110]
        if g:
            info['grau'] = int(g[0][6][:-1])
        if any(w[6] == 'Auxiliar' and w[0] < 115 for w in bloco):
            info['aux'] = True
        pp = [w for w in bloco if w[4] and re.fullmatch(r'\d+', w[6]) and 115 < w[0] < 195 and w[2] > ytop - 25]
        # o custo é o número logo acima de "Pontos de Poder"; a descrição também pode citar PP em negrito
        rot = [w for w in bloco if w[4] and w[6] in ('Pontos', 'Ponto') and 115 < w[0] < 195 and w[2] > ytop - 5]
        if rot:
            perto = [w for w in pp if 0 < rot[0][2] - w[2] < 16 and w[1] > rot[0][0]]
            pp = perto or pp
        if pp:
            info['pp'] = int(pp[0][6])
        ac = [l for l in linhas(bloco) if junta(l).startswith('Ataque Combinado')]
        if ac:
            info['ac'] = junta(ac[0]).replace('Ataque Combinado', '').strip()
        # descrição: palavras à direita da coluna de grau, acima dos rótulos
        desc = [w for w in bloco if w[2] < ytop - 1 and w[0] > 108 and not (w[4] and re.fullmatch(r'\d+º|Grau|Técnica|Auxiliar', w[6]) and w[0] < 115)]
        txt = []
        for l in linhas(desc):
            t = junta(l)
            if txt and (l[0][0] > 140 or t.startswith('Alternativamente') or t.startswith('<')):
                txt.append('\n' + t)
            else:
                txt.append((' ' if txt else '') + t)
        info['desc'] = ''.join(txt).replace(' \n', '\n').strip()
        res.append(info)
    return res
