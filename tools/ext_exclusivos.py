#!/usr/bin/env python3
"""Lê "Estilos de Combate Exclusivos – OP RPG 2.0" e junta os cinco Estilos ao data.json/data.js.

Uso: python3 tools/ext_exclusivos.py ["Estilos de Combate Exclusivos.pdf"]
Mexe só no que é desse material (livro: "ec"); o resto do data.json fica como está.
A numeração impressa recomeça em cada Estilo, então "p" guarda a página do PDF com o prefixo: "EC5".
"""
import json, os, re, sys
import pdfplumber
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ext_base import num_pagina
from ext_tecnicas import tecnicas_da_pagina
from pdf_linhas import linhas_da_pagina

PDF = '/mnt/project-files/[studocu.com] - Estilos de Combate Exclusivos - OP RPG 2.0.pdf'
NOME = 'Estilos de Combate Exclusivos – OP RPG 2.0 (revisado em 19/03/2026)'
ATRS = {'Força': 'FOR', 'Destreza': 'DES', 'Constituição': 'CON', 'Sabedoria': 'SAB', 'Vontade': 'VON', 'Presença': 'PRE'}
AVA = ('AUMENTO NO VALOR DE ATRIBUTO (AVA)', 4)
# Estilo: primeira página, última, características com o nível (tabela de cada Estilo; ela é conferida com o texto abaixo)
ESTILOS = {
    'Black Leg': (4, 9, [('TÉCNICAS', 1), ('PERNAS FORTES E MÃOS GENTIS', 1), ('GODSPEED', 2), ('DIABLE JAMBE', 3), AVA,
                         ('WAY OF THE KICK', 5), ('SHOOT', 6), ('ATAQUE EXTRA', 7), ('ENFER DE FLAMMES', 10), ('OVERDRIVE', 11),
                         ('SPECTRE', 14), ('IFRIT JAMBE', 15), ('MESTRE BLACK LEG', 18), ('HELL MEMORIES', 19)]),
    'Esgrimista': (10, 14, [('TÉCNICAS', 1), ('MESTRE DO DUELO', 1), ('ERRO PLANEJADO', 2), ('RESPOSTA PARA TUDO', 3), AVA,
                            ('VERSATILIDADE DE COMBATE', 5), ('CONTINUE A ATACAR!', 6), ('ATAQUE EXTRA', 7), ('ESGRIMA APERFEIÇOADA', 10),
                            ('PODE SER O CÉU OU O INFERNO', 11), ('LUCKY!', 14), ('DANÇA DO COMBATE', 15), ('MESTRE ESGRIMISTA', 18), ('PREPARE TO DIE', 19)]),
    'Herói': (15, 22, [('JORNADA DO HERÓI', 1), ('TIPO DE HERÓI', 1), ('PROTAGONISMO', 2), ('ÚLTIMO A CHEGAR', 3), AVA, ('TRUNFO', 6),
                       ('SUPER HERO', 7), ('PLOT ARMOR', 11), ('RECUPERAÇÃO HEROICA', 14), ('HERÓI LENDÁRIO', 15), ('MESTRE HERÓI', 18), ('VERSUS', 19)]),
    'Solfista': (23, 29, [('TÉCNICAS', 1), ('A MÚSICA DE TODAS AS COISAS', 1), ('INSPIRAÇÃO', 2), ('REPERTÓRIO', 3), AVA, ('DANÇA DE LÂMINAS', 5),
                          ('ATRAPALHAR', 6), ('ATAQUE EXTRA', 7), ('CORTE TROVEJANTE', 10), ('MESTRE DO SOM', 11), ('MENTE IMPREVISÍVEL', 14),
                          ('MANTO DA INSPIRAÇÃO', 15), ('MESTRE SOLFISTA', 18), ('MAJESTADE INQUEBRÁVEL', 19)]),
    'Usuário Ínsito': (30, 35, [('CRESCIMENTO IMPREVISÍVEL', 1), ('AKUMA NO CHIKARA', 1), ('ESCOLHA DIABÓLICA', 2), ('TÉCNICA PRINCIPAL', 3), AVA,
                                ('ROMPANTE DIABÓLICO', 5), ('SOBRECARGA EXPLOSIVA', 6), ('ATAQUE EXTRA', 7), ('USO CONTROLADO', 10), ('ESCOLHA APRIMORADA', 11),
                                ('TRANSFORMAÇÃO DIABÓLICA', 14), ('SINGULARIDADE EXALTADA', 15), ('MESTRE USUÁRIO', 18), ('PODER SEM LIMITES', 19)]),
}
# músicas do Repertório (p24–26): Técnicas dadas pela característica, com o nível em que chegam
REPERTORIO = {'I Shot the Sheriff': 3, 'Fight the Power': 3, 'Respect': 3, 'Born to Run': 6, 'Purple Haze': 6,
              'The Sounds of Silence': 6, 'Beat It': 9, 'Dream On': 9, 'Hotel California': 9}


def cap(s):
    peq = {'de', 'da', 'do', 'das', 'dos', 'e', 'a', 'o', 'no', 'na', 'em', 'com', 'por', 'para', 'ao', 'as', 'ou', 'the', 'of', 'to', 'la', 'en'}
    return ' '.join(w if i and w in peq else '-'.join(x[:1].upper() + x[1:] for x in w.split('-')) for i, w in enumerate(s.lower().split(' '))).replace('(ava)', '(AVA)').replace('(Ava)', '(AVA)')


def limpa(ls):
    return [l for l in ls if not (num_pagina(l) or l['s'] < 3 or l['t'].startswith('messages.'))]


def texto(ls):
    """Parágrafos: recuo, marcador (coluna recuada depois de fim de frase), subtítulo em negrito ou linha de tabela."""
    out, ant = [], None
    for l in ls:
        t = l['t'].strip()
        mesma = ant is not None and ant['pag'] == l['pag'] and abs(ant['y'] - l['y']) < 1.6 and l['x'] > ant['x1']
        item = 85 < l['x'] < 100 or 105.5 < l['x'] < 112
        if mesma:
            out[-1] += ' | ' + t; tab = True
        elif l.get('sub'):
            out.append('▸ ' + cap(t) + ':'); tab = True
        elif not out or tab or l['x'] > 112:
            out.append(t); tab = l['x'] > 112
        elif item and re.search(r'[;.:!?)]$', out[-1]) and (85 < l['x'] < 100 or 'bola' in l):
            out.append('• ' + t)
        elif 100 <= l['x'] <= 112 and re.search(r'[;.:]$', out[-1]):
            out.append(t)
        elif ant['x'] > 85 and l['x'] < 80 and re.search(r'[;.:]$', out[-1]) and ant['x'] < 100:
            out.append(t)
        else:
            out[-1] += ('' if out[-1].endswith('-') and not out[-1].endswith(' -') else ' ') + t
        ant = l
    return '\n'.join(out)


def caracteristicas(P, a, b, lista):
    alvo, out, falta = dict(lista), [], [n for n, _ in lista]
    for pn in range(a + 1, b + 1):
        for l in limpa(P[pn - 1]):
            t = l['t'].strip()
            l['pag'] = pn
            titulo = l['ball'] and 9 <= l['s'] <= 11 and t == t.upper() and re.search('[A-ZÀ-Ü]{3}', t)
            if titulo and falta and t in falta and l['x'] > 150:
                out.append({'nome': cap(t), 'p': f'EC{pn}', 'nivel': alvo[t], 'ls': []}); falta.remove(t); continue
            if l['s'] > 11.5:          # TÉCNICAS: acabaram as características
                if out and not falta:
                    break
                continue
            if out and 9 <= l['s'] <= 11:
                out[-1]['ls'].append(dict(l, sub=bool(titulo)))
        else:
            continue
        break
    assert not falta, falta
    for c in out:
        c['texto'] = texto(c.pop('ls'))
        m = re.search(r'(?:A partir do|No|Quando você atinge o)\s+(\d+)º?\s+nível', c['texto'])
        assert m and int(m.group(1)) == c['nivel'], (c['nome'], m and m.group(0))
    return out


# tabelas que perdem a divisão das colunas e sobras de rodapé (numeração da página, marca do site): conferidas na página
CONSERTOS = [
    ('Nível Tamanho do Objeto ou Construção |', 'Nível | Tamanho do Objeto ou Construção |'),
    ('dano 3 para cada nível', 'dano para cada nível'), ('pode gastar 3 1 dado heroico', 'pode gastar 1 dado heroico'),
    ('valor mínimo de 70.000.\n฿', 'valor mínimo de ฿ 70.000.'), ('messages.pdf_cover_qr_code_label', ' '),
    ('Companheiro CR | PV | Dano Deslocamento | Equipamento\nHealer 10 Metade do seu PV 1d4+1 9 metros 10 kits de primeiros socorros Tanker 19 Dobro do seu PV 1d6+3 6 metros | 1 escudo\nWarrior 16 Igual ao seu PV 1d10+5 15 metros | 1 arma corpo a corpo',
     'Companheiro | CR | PV | Dano | Deslocamento | Equipamento\nHealer | 10 | Metade do seu PV | 1d4+1 | 9 metros | 10 kits de primeiros socorros\nTanker | 19 | Dobro do seu PV | 1d6+3 | 6 metros | 1 escudo\nWarrior | 16 | Igual ao seu PV | 1d10+5 | 15 metros | 1 arma corpo a corpo'),
    ('descrito abaixo: Healer:', 'descrito abaixo:\nHealer:'), (' Tanker: Geralmente', '\nTanker: Geralmente'), (' Warrior: Geralmente', '\nWarrior: Geralmente'),
    ('▸ Kicker:\nNível |', 'Nível |'),
]


def conserta(estilos):
    usados = set()
    for e in estilos:
        for c in e['caracteristicas']:
            for a, b in CONSERTOS:
                if a in c['texto']:
                    usados.add(a); c['texto'] = c['texto'].replace(a, b)
    faltou = [a for a, _ in CONSERTOS if a not in usados]
    assert not faltou, faltou       # o PDF mudou: confira de novo


def extrai(src):
    pdf = pdfplumber.open(src)
    P = [linhas_da_pagina(p) for p in pdf.pages]
    W = [[[round(w['x0'], 1), round(w['x1'], 1), round(w['top'], 1), round(w['size'], 1), 1 if 'Bold' in w['fontname'] else 0, 0, w['text']]
          for w in p.extract_words(extra_attrs=['size', 'fontname']) if not w['text'].startswith('messages')] for p in pdf.pages]
    estilos = []
    for nome, (a, b, lista) in ESTILOS.items():
        L1 = [l['t'] for l in P[a - 1]]
        campo = lambda r: next((re.sub('^' + r + r'\s*:\s*', '', t) for t in L1 if re.match(r + r'\s*:', t)), '')
        atrs = lambda t: [v for k, v in ATRS.items() if k in t]
        eqs = [re.sub(r'^Equipamentos?:\s*', '', t) for t in L1 if t.startswith('Equipamento')]
        e = {'nome': nome, 'livro': 'ec', 'p': f'EC{a}', 'dv': int(re.search(r'1d(\d+)', campo('Dado de Vida')).group(1)), 'pv1': campo('PV no 1º Nível'),
             'equipProf': eqs[0], 'salvaguardas': atrs(campo('Salvaguardas')), 'pericias': campo('Perícias'), 'primario': atrs(campo('Atributo Primário')),
             'armaFavorita': campo('Arma Favorita'), 'hbInata': re.findall(r'“([^”]+)”', campo('Habilidade Básica Inata')), 'equipInicial': eqs[1]}
        kit = campo('Kit de Ferramentas')
        if kit:
            e['equipProf'] += ' Kit de Ferramentas: ' + kit
        e['caracteristicas'] = caracteristicas(P, a, b, lista)
        ts = []
        for pn in range(a + 1, b + 1):
            for t in tecnicas_da_pagina(W[pn - 1], pn):
                t.update(nome=cap(t['nome']), p=f'EC{pn}', estilo=nome, tipo='auxiliar' if t.get('aux') else 'combate')
                t['nome'] = next((r for r in REPERTORIO if r.lower() == t['nome'].lower()), t['nome'])
                if t['nome'] in REPERTORIO:
                    t['repertorio'] = REPERTORIO[t['nome']]
                ts.append(t)
        e['tecnicas'] = [t for t in ts if 'repertorio' not in t]
        if nome == 'Solfista':
            e['repertorio'] = [t for t in ts if 'repertorio' in t]
        cd = next(l['t'] for pn in range(a, b) for l in P[pn] if l['t'].startswith('CD das técnicas'))
        e['cdAtr'], e['cdTexto'] = atrs(cd), cd
        estilos.append(e)
    conserta(estilos)
    pre = {}
    ls = P[2]
    for nome in ESTILOS:
        for l in ls:
            m = re.match(nome + r'\s+(.*\d\d)$', l['t']) or (l['t'].strip() == nome and next((re.match('(.*)', x['t']) for x in ls if re.search(r'\d\d$', x['t']) and abs(x['y'] - l['y']) < 3), None))
            if m:
                pre[nome] = m.group(1)
    # antecedente Berço Animalesco (Hito-Hito no Mi), no mesmo formato dos antecedentes do LJ
    ls = [dict(l, pag=32) for l in limpa(P[31])]
    i = next(k for k, l in enumerate(ls) if l['t'] == 'BERÇO ANIMALESCO'); j = next(k for k, l in enumerate(ls) if l['t'] == 'ESCOLHA DIABÓLICA')
    berco = {'nome': 'Berço Animalesco', 'livro': 'ec', 'p': 'EC32', 'texto': texto([dict(l, sub=l['ball'] and l['t'] == l['t'].upper()) for l in ls[i + 1:j]]).replace('• ', '').replace('Escolha duas', 'Escolha 2')}
    return estilos, pre, berco


def junta(DATA, src=PDF):
    est, pre, berco = extrai(src)
    DATA['fonte']['ec'] = NOME
    DATA['estilos'] = [e for e in DATA['estilos'] if e.get('livro') != 'ec'] + est
    DATA['multiestiloPre'].update(pre)
    DATA['antecedentes'] = [a for a in DATA['antecedentes'] if a.get('livro') != 'ec'] + [berco]


def grava(DATA):
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    js = json.dumps(DATA, ensure_ascii=False, separators=(',', ':'))
    open(f'{repo}/data.json', 'w', encoding='utf-8').write(js)
    open(f'{repo}/data.js', 'w', encoding='utf-8').write('/* gerado por tools/extrair.py — não editar à mão */\nwindow.OP_DATA=' + js + ';\n')


if __name__ == '__main__':
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    D = json.load(open(f'{repo}/data.json', encoding='utf-8'))
    junta(D, sys.argv[1] if len(sys.argv) > 1 else PDF)
    grava(D)
    for e in D['estilos'][-5:]:
        print(e['nome'], len(e['caracteristicas']), 'características', len(e['tecnicas']), 'técnicas', e['cdAtr'], D['multiestiloPre'][e['nome']])
