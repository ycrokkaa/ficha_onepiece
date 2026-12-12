"""Bestiário: as fichas de inimigo que existem de verdade no LJ 2.1 e no Guia do Narrador 2.0.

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
    if not re.match(r'^[A-ZÀ-Ü]', s):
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


def _itens(linhas):
    """Junta 'Nome: texto' com as linhas de continuação. 'Acerto:'/'Efeito:' continuam o item anterior."""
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
