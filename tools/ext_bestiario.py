"""Bestiário: as fichas de inimigo que existem de verdade no LJ 2.1, no Guia do Narrador 2.0 e no Manual dos Inimigos
(Prévia 2.0, playtest de 13/04/2026; leitor manual_inimigos no fim deste arquivo).

Os dois livros têm poucas fichas completas (o grosso fica no Manual dos Inimigos, que não está no projeto):
  LJ p23  Cobra Bélica          LJ p146 Robô (do Engenheiro)       GN p91 Planta Carnívora Diabólica
  GN p119–120 armas de cerco (objetos com CR, PV e ataque)
Também lê a tabela "Estatísticas de Criatura por Nível de Desafio" (GN p124), usada para criar inimigo rápido.
Entrada: o texto de `pdftotext -layout` separado por página (lista, índice 0 = página 1).
"""
import re

CHAVES_CARAC = ('Classificação', 'Perícia', 'Invulnerabilidade', 'Resistência a Dano', 'Vulnerabilidade', 'Sentidos',
                'Salvaguarda', 'Tamanho', 'Categoria de Tamanho')
ROTULOS = r'(Características|Aspectos|Ações Poderosas|Ações|Poderosas|Reações)'


def _bloco(T, p, titulo):
    """Linhas do bloco: do título até a primeira linha sem recuo de bloco depois das ações."""
    ls = T[p - 1].split('\n')
    i = next(k for k, l in enumerate(ls) if l.strip().startswith(titulo))
    return ls[i:]


def _num(s):
    return int(s.replace('.', '')) if s else None


def _nome_item(s):
    """'Nome (pode ter: dois-pontos entre parênteses): texto' -> (nome, texto) ou None."""
    if not re.match(r'^[“"A-ZÀ-Ü]', s):
        return None
    d = 0
    for k, ch in enumerate(s[:140]):
        d += ch == '(' ; d -= ch == ')'
        if ch == ':' and d == 0:
            n = s[:k].strip()
            if n in ('Acerto', 'Efeito') or re.search(r'[.,;]$', n) or len(n) > 110:
                return None
            return n, s[k + 1:].strip()
    return None


def _itens(linhas, livre=False):
    """Junta 'Nome: texto' com as linhas de continuação. 'Acerto:'/'Efeito:' continuam o item anterior.
    livre=True: texto antes do primeiro 'Nome:' vira um item sem nome (introdução das Ações Lendárias)."""
    out = []
    for l in linhas:
        s = re.sub(r'\s{5,}\d{1,3}\s*$', '', l).strip()  # número de página no fim da linha
        if not s or re.fullmatch(r'\d{1,3}', s):
            continue
        m = _nome_item(s)
        if m:
            out.append({'n': m[0], 't': m[1]})
        elif out:
            out[-1]['t'] = (out[-1]['t'] + ('\n' if re.match(r'^(Acerto|Efeito):', s) else ' ') + s).strip()
        elif livre:
            out.append({'n': '', 't': s})
    for x in out:
        x['t'] = re.sub(r'(\w)- (\w)', r'\1\2', re.sub(r'[ \t]+', ' ', x['t']))
        x['t'] = re.sub(r' (Acerto|Efeito):', r'\n\1:', x['t'])
    return out


def _secao(it):
    n, t = it['n'], it['t']
    if n.startswith(CHAVES_CARAC):
        return 'carac'
    if re.search(r'Custo:\s*\d+\s*PP|Técnica de Combate', n + ' ' + t[:80]):
        return 'poderosas'
    if re.search(r'Ataque (Corpo a corpo|à Distância|com Arma)|Acerto:', t):
        return 'acoes'
    return 'aspectos'


def criatura(T, p, titulo, nome, livro):
    ls = _bloco(T, p, titulo)
    hdr = next(k for k, l in enumerate(ls) if re.search(r'\bFOR\s+DES\s+CON', l))
    topo = ' '.join(ls[:hdr])
    g = lambda r: (re.search(r, topo, re.I) or [None, None])[1]
    c = {'id': 'b-' + re.sub(r'[^a-z0-9]+', '-', nome.lower().translate(str.maketrans('áâãàéêíóôõúç', 'aaaaeeiooouc'))).strip('-'),
         'nome': nome, 'livro': livro, 'p': p, 'tipo': 'criatura',
         'nd': g(r'Nível de Desafio:\s*([\d/]+)'), 'xp': _num(g(r'Experiência:\s*([\d\.]+)')),
         'cr': _num(g(r'Classe de Resistência:\s*(\d+)')), 'pv': _num(g(r'Pontos de Vida:\s*([\d\.]+)')),
         'pvDados': g(r'Pontos de Vida:\s*[\d\.]+\s*\(([^)]+)\)'), 'pp': _num(g(r'Pontos de Poder:\s*(\d+)')),
         'prof': g(r'Proficiência:\s*([+\-]\d+)'), 'cd': _num(g(r'Classe de Dificuldade:\s*(\d+)')),
         'desl': g(r'Deslocamento:\s*([\d,]+ metros)'), 'tamanho': g(r'Tamanho:\s*(.+?)(?:\s{2,}|$)')}
    outros = [f'{k} {v}' for k in ('Nado', 'Voo', 'Escalada', 'Escavação') for v in [g(k + r':\s*([\d,]+ metros)')] if v]
    c['outrosDesl'] = ', '.join(outros)
    cab = ls[hdr].split()
    c['atr'] = {k: int(v) for k, v in zip(cab, re.findall(r'(\d+)\s*\([+\-]?\d+\)', ls[hdr + 1]))}
    corpo = []
    for l in ls[hdr + 2:]:
        if corpo and (not l.strip() or re.match(r'^\S', l) and not re.match(ROTULOS, l.strip())):
            # fim do bloco: linha vazia ou texto corrido encostado na margem
            if not l.strip() and len(corpo) and corpo[-1].strip():
                break
            if l.strip():
                break
        corpo.append(re.sub(r'^\s{0,8}' + ROTULOS + r'(?=\s|$)', lambda m: ' ' * len(m.group(0)), l))
        # rótulo de coluna sozinho na linha
    corpo = [l for l in corpo if not re.fullmatch(r'\s*' + ROTULOS + r'?\s*', l)]
    for k in ('carac', 'aspectos', 'acoes', 'poderosas', 'reacoes'):
        c[k] = []
    for it in _itens(corpo):
        c[_secao(it)].append(it)
    if not c['tamanho']:
        c['tamanho'] = next((x['t'].rstrip('.') for x in c['carac'] if x['n'] == 'Categoria de Tamanho'), None)
    return c


def objetos_cerco(T, p1, p2):
    """Armas de cerco do GN (3.10): nome (Objeto X), CR, PV, invulnerabilidades, descrição e ataque."""
    txt = '\n'.join(T[p - 1] for p in range(p1, p2 + 1))
    pag = {}
    for p in range(p1, p2 + 1):
        for m in re.finditer(r'^\s*([A-ZÀ-Ü ]{4,}) \((Objeto [A-Za-zé]+)\)', T[p - 1], re.M):
            pag[m.group(1).strip()] = p
    out = []
    partes = re.split(r'^\s*([A-ZÀ-Ü ]{4,}) \((Objeto [A-Za-zé]+)\)\s*$', txt, flags=re.M)
    for k in range(1, len(partes) - 2, 3):
        nome, tam, corpo = partes[k].strip(), partes[k + 1], partes[k + 2]
        corpo = corpo.split('3.11 –')[0]
        g = lambda r: (re.search(r, corpo) or [None, None])[1]
        ls = [l for l in corpo.split('\n') if l.strip() and not re.fullmatch(r'\s*\d{1,3}\s*', l)]
        desc, ataque, nome_atk = [], [], []
        for l in ls[1:]:
            l = re.sub(r'\s{5,}\d{1,3}\s*$', '', l)
            m = re.match(r'^\s*(\S.*?)\s{3,}(\S.*)$', l)
            if m and l.index(m.group(2)) >= 20 and len(m.group(1)) < 24:
                nome_atk.append(m.group(1)); ataque.append(m.group(2))
            elif re.match(r'^\s{20,}\S', l):
                ataque.append(l.strip())
            elif re.fullmatch(r'\s{2,}\S.{0,22}', l) and not l.strip().endswith('.'):
                nome_atk.append(l.strip())
            elif l.strip():
                desc.append(l.strip())
        nome_atk = ' '.join(nome_atk)
        d = re.sub(r'^Descrição:\s*', '', ' '.join(desc)); d = re.sub(r'(\w)- (\w)', r'\1\2', re.sub(r'\s+', ' ', d))
        at = re.sub(r'\s+', ' ', ' '.join(ataque)).replace(' Acerto:', '\nAcerto:').strip()
        o = {'id': 'b-' + re.sub(r'[^a-z0-9]+', '-', nome.lower().translate(str.maketrans('áâãàéêíóôõúç', 'aaaaeeiooouc'))).strip('-'),
             'nome': nome.title().replace(' De ', ' de '), 'livro': 'gn', 'p': pag.get(nome, p1), 'tipo': 'objeto',
             'tamanho': tam.replace('Objeto ', ''), 'cr': int(g(r'Classe de Resistência:\s*(\d+)')),
             'pv': int(g(r'Pontos de Vida:\s*(\d+)')), 'nd': None, 'xp': None, 'atr': {},
             'carac': [{'n': 'Invulnerabilidade a Dano', 't': g(r'Invulnerabilidade a Dano:\s*(.+?)\s*$') or ''}],
             'aspectos': [{'n': 'Descrição', 't': d}], 'acoes': [{'n': nome_atk or 'Ataque', 't': at}] if at else [],
             'poderosas': [], 'reacoes': []}
        o['carac'][0]['t'] = re.search(r'Invulnerabilidade a Dano:\s*([^\n]+)', corpo).group(1).strip()
        out.append(o)
    return out


def stats_por_nd(T, p=124):
    """Tabela 'Estatísticas de Criatura por Nível de Desafio' (GN p124)."""
    out = []
    for l in T[p - 1].split('\n'):
        m = re.match(r'^\s*(\d+/\d+|\d+)\s+\+(\d+)\s+(-|\d+)\s+(≤ ?\d+|\d+)\s+([\d\.]+)\s*-\s*([\d\.]+)\s+(≤ ?\+\d+|\+\d+)\s+([\d\.]+)\s*-\s*([\d\.]+)\s+(≤ ?\d+|\d+)', l)
        if m:
            g = m.groups()
            out.append({'nd': g[0], 'prof': int(g[1]), 'pp': None if g[2] == '-' else int(g[2]),
                        'cr': int(re.sub(r'\D', '', g[3])), 'pvMin': _num(g[4]), 'pvMax': _num(g[5]),
                        'atk': int(re.sub(r'[^\d]', '', g[6])), 'danoMin': _num(g[7]), 'danoMax': _num(g[8]),
                        'cd': int(re.sub(r'\D', '', g[9]))})
    return out


def bestiario(LT, GT):
    return [criatura(LT, 23, 'COBRA BÉLICA', 'Cobra Bélica', 'lj'),
            criatura(LT, 146, 'ROBÔ', 'Robô', 'lj'),
            criatura(GT, 91, 'Planta Carnívora Diabólica', 'Planta Carnívora Diabólica', 'gn')] + objetos_cerco(GT, 119, 120)


# ---------------- Manual dos Inimigos (Prévia 2.0, playtest) ----------------
# O layout é uma tabela: a coluna da esquerda (retângulos) diz a seção; o texto à direita é o conteúdo.
# Por isso este leitor usa o pdfplumber direto no PDF, e não o texto do pdftotext.
SEC_MI = {'Características': 'carac', 'Aspectos': 'aspectos', 'Ações': 'acoes', 'Ações Bônus': 'bonus', 'Reações': 'reacoes',
          'Ações Poderosas': 'poderosas', 'Ações Poderosa': 'poderosas', 'Ações Lendárias': 'lendarias'}
GRUPOS_MI = [(2, 'Marinheiros'), (13, 'Pacifistas'), (16, 'Cipher Pol'), (20, 'Piratas'), (31, 'Animais')]


def _linhas_w(ws, tol=3):
    ws = sorted(ws, key=lambda w: (round(w['top']), w['x0'])); out = []
    for w in ws:
        if out and abs(out[-1][0]['top'] - w['top']) <= tol:
            out[-1].append(w)
        else:
            out.append([w])
    return [' '.join(x['text'] for x in sorted(l, key=lambda w: w['x0'])) for l in out]


def _slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower().translate(str.maketrans('áâãàéêíóôõúüç', 'aaaaeeiooouuc'))).strip('-')


def _titulo_mi(t):
    t = t.strip()
    peq = {'de', 'da', 'do', 'das', 'dos', 'e', 'em'}
    out = []
    for i, w in enumerate(t.lower().split(' ')):
        if i and w in peq:
            out.append(w)
        elif re.fullmatch(r'(px|ii|iii|iv)', w):
            out.append(w.upper())
        else:
            out.append('-'.join(x[:1].upper() + x[1:] for x in w.split('-')))
    return ' '.join(out).replace('Mark Iii', 'Mark III')


def manual_inimigos(caminho):
    import pdfplumber
    pdf = pdfplumber.open(caminho)
    blocos = []
    for pn, p in enumerate(pdf.pages, 1):
        ws = [w for w in p.extract_words() if not (w['text'] == str(pn) and w['x0'] > 500)]  # tira o número da página
        nds = [w for i, w in enumerate(ws) if w['text'].upper() == 'NÍVEL' and i + 2 < len(ws) and ws[i + 2]['text'].upper().startswith('DESAFIO')]
        fors = [w for w in ws if w['text'] == 'FOR']
        for nd in nds:
            tl = [l for l in _linhas_w([w for w in ws if nd['top'] - 40 < w['top'] < nd['top'] - 3]) if not re.fullmatch(r'\d{1,3}', l.strip())]
            f = min([w for w in fors if w['top'] > nd['top']], key=lambda w: w['top'])
            hdr = ' '.join(_linhas_w([w for w in ws if nd['top'] - 2 <= w['top'] < f['top'] - 2]))
            cab = _linhas_w([w for w in ws if abs(w['top'] - f['top']) < 3])[0].split()
            atr = ' '.join(_linhas_w([w for w in ws if f['top'] + 4 < w['top'] < f['top'] + 22]))
            blocos.append({'p': pn, 'y': nd['top'], 'titulo': tl[-1], 'hdr': hdr, 'cab': cab, 'atr': atr, 'secs': []})
        vistos, rows = set(), []
        for r in p.rects:
            if 69 < r['x0'] < 75 and 40 < r['width'] < 110 and r['height'] > 8:
                k = (round(r['top']), round(r['bottom']))
                if k not in vistos:
                    vistos.add(k); rows.append(r)
        for r in sorted(rows, key=lambda r: r['top']):
            lab = ' '.join(_linhas_w([w for w in ws if w['x0'] >= r['x0'] - 1 and w['x1'] <= r['x1'] + 1 and r['top'] - 1 <= w['top'] <= r['bottom']]))
            if lab.startswith('FOR') or lab not in SEC_MI:
                continue
            cont = _linhas_w([w for w in ws if w['x0'] > r['x1'] and r['top'] - 1 <= w['top'] <= r['bottom'] - 2])
            dono = [b for b in blocos if b['p'] == pn and b['y'] < r['top']] or blocos[-1:]
            dono[-1]['secs'].append((SEC_MI[lab], cont))
    out = []
    for b in blocos:
        h = b['hdr']
        g = lambda rx: (re.search(rx, h, re.I) or [None, None])[1]
        grupo = [n for p0, n in GRUPOS_MI if b['p'] >= p0][-1]
        nome = _titulo_mi(b['titulo'])
        c = {'id': 'mi-' + _slug(nome), 'nome': nome, 'livro': 'mi', 'p': b['p'], 'tipo': 'criatura', 'grupo': grupo,
             'nd': g(r'Nível de Desafio:\s*([\d/]+)'), 'xp': _num(g(r'Experiência:\s*([\d\.]+)')),
             'cr': _num(g(r'Classe de Resistência:\s*(\d+)')), 'pv': _num(g(r'Pontos de Vida:\s*([\d\.]+)')),
             'pvDados': g(r'Pontos de Vida:\s*[\d\.]+\s*\(([^)]+)\)'), 'pp': _num(g(r'Pontos de Poder:\s*(\d+)')),
             'prof': g(r'Proficiência:\s*([+\-]\d+)'), 'cd': _num(g(r'Classe de Dificuldade:\s*(\d+)')),
             'desl': g(r'Deslocamento:\s*([\d,]+ metros)'), 'tamanho': None,
             'outrosDesl': ', '.join(f'{k} {v}' for k in ('Nado', 'Voo', 'Escalada', 'Escavação') for v in [g(k + r':\s*([\d,]+ metros)')] if v),
             'atr': {k: int(v) for k, v in zip(b['cab'], re.findall(r'(\d+)\s*\([+\-−]?\d+\)', b['atr']))}}
        for k in ('carac', 'aspectos', 'bonus', 'acoes', 'reacoes', 'poderosas', 'lendarias'):
            c[k] = []
        for k, linhas in b['secs']:
            its = _itens(linhas, livre=True)
            c[k].extend(its)
        tam = next((x['t'].rstrip('.') for x in c['carac'] if x['n'] in ('Tamanho', 'Categoria de Tamanho')), None)
        c['tamanho'] = tam
        out.append(c)
    # nomes repetidos (ex.: duas variantes com o mesmo título): numera
    vis = {}
    for c in out:
        if c['id'] in vis:
            vis[c['id']] += 1; c['id'] += '-' + str(vis[c['id']])
        else:
            vis[c['id']] = 1
    return out
