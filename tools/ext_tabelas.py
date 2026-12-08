"""Tabelas lidas do texto com layout (pdftotext -layout), uma página por bloco separado por \\f.

Cada função recebe a lista de páginas (índice 0 = página 1) e devolve dados com a página de origem.
"""
import re

ORD = r'(\d+)º'

def _pg(T, p):
    return T[p - 1].split('\n')

def _apos(T, p, titulo, n=40):
    """Linhas depois da linha que contém o título (na página p e na seguinte)."""
    ls = _pg(T, p) + (_pg(T, p + 1) if p < len(T) else [])
    for i, l in enumerate(ls):
        if titulo in l:
            return ls[i + 1:i + 1 + n]
    raise ValueError(f'título {titulo!r} não achado na p{p}')

def avanco(T, p=13):
    """Tabela Avanço de Personagem: XP mínimo, nível, proficiência e estágio (p13–14)."""
    rows, prof, estagio = [], None, None
    # a proficiência/estágio aparece na linha do meio de cada bloco de 4 níveis
    for l in _apos(T, p, 'AVANÇO DE PERSONAGEM', 40):
        m = re.match(r'^\s*([\d\.]+)\s+(\d{1,2})\b(.*)$', l)
        if not m:
            continue
        resto = m.group(3)
        mp = re.search(r'\+(\d)', resto)
        if mp:
            prof = int(mp.group(1))
            estagio = re.sub(r'^\s*\+\d\s*', '', resto).strip()
            estagio = re.sub(r'\s{3,}\d+$', '', estagio).strip()
        rows.append({'xp': int(m.group(1).replace('.', '')), 'nivel': int(m.group(2))})
        if mp:
            for r in rows[-3:]:
                r['prof'], r['estagio'] = prof, estagio
        if len(rows) == 20:
            break
    for r in rows:
        if 'prof' not in r:
            ant = [x for x in rows if x['nivel'] < r['nivel'] and 'prof' in x]
            pos = [x for x in rows if x['nivel'] > r['nivel'] and 'prof' in x]
            ref = ant[-1] if ant and (r['nivel'] - 1) % 4 else (pos[0] if pos else ant[-1])
            r['prof'], r['estagio'] = ref['prof'], ref['estagio']
    return rows

def faixas_dado(T, p, titulo):
    """Tabelas "1º ao 5º  1d4   11º ao 15º  1d8" → [{de,ate,dado}]."""
    out = []
    for l in _apos(T, p, titulo, 4):
        for a, b, d in re.findall(ORD + r' ao ' + ORD + r'\s+(\d+d\d+)', l):
            out.append({'de': int(a), 'ate': int(b), 'dado': d})
    return sorted(out, key=lambda r: r['de'])

def heavy_point(T, p=221):
    """Físico Animalesco: PV fixos por nível (p221)."""
    out = {}
    for l in _apos(T, p, 'FÍSICO ANIMALESCO', 8):
        for n, v in re.findall(ORD + r'\s+(\d+)', l):
            out[int(n)] = int(v)
    return [out[k] for k in sorted(out)]

TOK_LP = r'(-|\d+ Aspecto Inato|\d+ Manifestaç\w+ de Poder|Técnica de \d+º Grau(?: \+ Auxiliar)?)'

def tipos_lp(T, p=211):
    """Tipos de Usuários (Logia e Paramecia), 4 colunas (p211–212)."""
    cols = ['simples', 'avancado', 'simplesDesperto', 'avancadoDesperto']
    out = {c: [] for c in cols}
    for l in _apos(T, p, 'TIPOS DE USUÁRIOS (LOGIA E PARAMECIA)', 16):
        m = re.match(r'^\s*(\d+º|-)\s+(.*)$', l)
        if not m:
            continue
        toks = re.findall(TOK_LP, m.group(2))
        if len(toks) != 4:
            continue
        nivel = 0 if m.group(1) == '-' else int(m.group(1)[:-1])
        for c, t in zip(cols, toks):
            if t != '-':
                out[c].append({'nivel': nivel, 'ganho': t})
        if nivel == 20:
            break
    return out

def colunas(T, p, titulo, nomes, n=20):
    """Tabela "Níveis | col1 | col2…" com colunas separadas por 3+ espaços. Nível '-' vira 0 (ganho inicial)."""
    out = {c: [] for c in nomes}
    for l in _apos(T, p, titulo, n):
        m = re.match(r'^\s*(\d+º|-)\s{2,}(.*)$', l)
        if not m:
            if out[nomes[0]] and not l.strip() == '':
                break
            continue
        toks = re.split(r'\s{2,}', m.group(2).strip())
        if len(toks) != len(nomes):
            continue
        nivel = 0 if m.group(1) == '-' else int(m.group(1)[:-1])
        for c, t in zip(nomes, toks):
            if t != '-':
                out[c].append({'nivel': nivel, 'ganho': t})
    return out

def tipos_zoan(T, p=217):
    return colunas(T, p, 'TIPOS DE USUÁRIOS (ZOAN COMUM E ANCESTRAL)', ['comum', 'ancestral'])

def tipos_mitica(T, p=225):
    return colunas(T, p, 'TIPOS DE USUÁRIOS (ZOAN MÍTICA)', ['mitica', 'miticaDesperto'])

def criacao_points(T, p=220):
    out = []
    for l in _apos(T, p, 'CRIAÇÃO DE POINTS', 8):
        m = re.match(r'^\s*(\d+)º\s+(\d+)º Point\s+(-|\d+ PP)\s+(\d+) PP', l)
        if m:
            out.append({'nivel': int(m.group(1)), 'point': int(m.group(2)),
                        'maxTracos': None if m.group(3) == '-' else int(m.group(3).split()[0]),
                        'maxTecnica': int(m.group(4))})
    return out

def ponto_virtual(T, p=208):
    out = []
    for l in _apos(T, p, 'MODIFICADORES DE PONTO VIRTUAL', 8):
        m = re.match(r'^\s*([A-ZÀ-Ü][\wçõã ]+?)\s{2,}([+-]\d+) Pontos? Virtua\w+\s+(\d+) Pontos', l)
        if m:
            out.append({'requisito': m.group(1).strip(), 'ajuste': int(m.group(2)), 'total': int(m.group(3))})
    return out

def animal_vinculado(T, p=135):
    out = []
    for l in _apos(T, p, 'ANIMAL VINCULADO', 8):
        m = re.match(r'^\s*(.+?)\s{2,}(\d+)\s+(\d+)\s+(\d+)\s+(\w+)\s+([\d,]+ metros)\s+(-|[\d,]+ metros)\s+(-|[\d,]+ metros)', l)
        if m:
            out.append({'nome': re.sub(r'\s*/\s*', '/', m.group(1).strip()), 'p': p,
                        'FOR': int(m.group(2)), 'DES': int(m.group(3)), 'CON': int(m.group(4)),
                        'tamanho': m.group(5), 'desloc': m.group(6), 'voo': m.group(7), 'nado': m.group(8)})
    return out

ATR6 = ['FOR', 'DES', 'CON', 'SAB', 'PRE', 'VON']

def ficha_criatura(T, p, titulo):
    """Bloco de criatura (ND, XP, CR, PV, atributos, aspectos e ações) em texto simples."""
    ls = _apos(T, p, titulo, 60)
    txt = '\n'.join(ls)
    g = lambda r: (re.search(r, txt) or [None, None])[1]
    c = {'nome': titulo.title(), 'p': p,
         'nd': g(r'Nível de Desafio:\s*([\d/]+)'), 'xp': g(r'Experiência:\s*([\d\.]+)'),
         'cr': int(g(r'Classe de Resistência:\s*(\d+)') or 0),
         'pv': int(g(r'Pontos de Vida:\s*(\d+)') or 0), 'pvDados': g(r'Pontos de Vida:\s*\d+\s*\(([^)]+)\)'),
         'prof': g(r'Proficiência:\s*([+\-]\d+)'), 'desloc': g(r'Deslocamento:\s*([\d,]+ metros)'),
         'nado': g(r'Nado:\s*([\d,]+ metros)'), 'tamanho': g(r'Tamanho:\s*([^\n]+?)\s{2,}')}
    hdr = [i for i, l in enumerate(ls) if re.search(r'\bFOR\s+DES\s+CON', l)]
    if hdr:
        cab = ls[hdr[0]].split()
        vals = re.findall(r'(\d+)\s*\(([+\-]?\d+)\)', ls[hdr[0] + 1])
        c['atr'] = {k: int(v[0]) for k, v in zip(cab, vals)}
        corpo, fim = [], None
        for l in ls[hdr[0] + 2:]:
            if re.match(r'^\s*[A-ZÀ-Ü]{4,}( [A-ZÀ-Ü]+)*\s*$', l) and corpo:
                break
            corpo.append(l)
        # tira os rótulos de coluna (Características / Aspectos / Ações) da margem esquerda
        lim = []
        for l in corpo:
            l = re.sub(r'^\s{0,6}(Características|Aspectos|Ações|Reações)\b', lambda m: ' ' * len(m.group(0)), l)
            if l.strip():
                lim.append(l.strip())
        c['texto'] = '\n'.join(lim)
    return c

def secoes_por_grau(sec):
    """Limites de criação das Técnicas por grau (secoes de 'TÉCNICA DE Nº GRAU' p194–195)."""
    out = []
    for s in sec:
        m = re.match(r'TÉCNICA DE (\d)º GRAU', s['titulo'])
        a = re.match(r'TÉCNICA AUXILIAR( DESPERTA)?$', s['titulo'])
        if not (m or a):
            continue
        t = s['texto']
        g = lambda r: (re.search(r, t) or [None, None])[1]
        item = {'grau': int(m.group(1)) if m else ('auxDesperta' if a.group(1) else 'aux'), 'p': s['p'],
                'nivel': int(g(r'(?:adquiridas|Recebida) no (\d+)º nível') or 0) or None,
                'requisito': g(r'Requisito:\s*([^\n]+)'),
                'maxPP': int(g(r'Máximo de Pontos:\s*Até (\d+)') or 0),
                'danoUnico': g(r'Dano Máximo:\s*(\d+d\d+) em um único'),
                'danoArea': g(r'ou (\d+d\d+) em múltiplos'),
                'esfera': g(r'Emanação:\s*Até ([\d,]+) metros'),
                'cone': g(r'Cone:\s*Até ([\d,]+) metros'),
                'linha': g(r'Linha:\s*([^\n(]+)')}
        if a:
            item['niveis'] = [int(x) for x in re.findall(r'(\d+)º', g(r'adquiridas no ([^\n]*?) nível de personagem') or '')]
        out.append(item)
    return out
