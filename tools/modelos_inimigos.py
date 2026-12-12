#!/usr/bin/env python3
"""Gera os modelos de importação de inimigos em modelos/ (JSON, .xlsx e texto) a partir do data.json.
O exemplo é uma ficha real do Manual dos Inimigos (Sargento, prévia 2.0, p3), para mostrar cada campo preenchido.
Uso: python3 tools/modelos_inimigos.py
"""
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(f'{REPO}/data.json', encoding='utf-8'))
B = {b['id']: b for b in D['bestiario']}
ex = B.get('mi-sargento') or B['b-cobra-belica']
ATR = ['FOR', 'DES', 'CON', 'SAB', 'VON', 'PRE']
SECS = [('carac', 'caracteristicas', 'Características'), ('aspectos', 'aspectos', 'Aspectos'), ('acoes', 'acoes', 'Ações'),
        ('bonus', 'acoesBonus', 'Ações Bônus'), ('reacoes', 'reacoes', 'Reações'), ('poderosas', 'acoesPoderosas', 'Ações Poderosas'),
        ('lendarias', 'acoesLendarias', 'Ações Lendárias')]
prof = int(str(ex.get('prof') or '0').replace('+', ''))
fonte = f"Exemplo: {ex['nome']} (Manual dos Inimigos, prévia 2.0, p{ex['p']})"
modelo = {'nome': ex['nome'], 'tipo': 'criatura', 'nd': ex['nd'], 'cr': ex['cr'], 'pv': ex['pv'], 'dadosPV': ex.get('pvDados') or '',
          'pp': ex.get('pp') or '', 'proficiencia': prof, 'cd': ex.get('cd') or '', 'deslocamento': ex.get('desl') or '',
          'outrosDeslocamentos': ex.get('outrosDesl') or '', 'tamanho': ex.get('tamanho') or '', 'atributos': {a: ex['atr'].get(a, 10) for a in ATR}}
for k, n, _ in SECS:
    modelo[n] = [{'nome': x['n'], 'texto': x['t']} for x in ex.get(k, [])]
modelo['notas'] = fonte
os.makedirs(f'{REPO}/modelos', exist_ok=True)
json.dump({'formato': 'ficha-op-inimigos', 'versao': 1,
           'como_usar': 'Uma entrada por inimigo em "inimigos". Obrigatórios: nome e pv. nd: 0, 1/8, 1/4, 1/2 ou 1 a 30. tipo: criatura ou objeto. Listas: [{"nome": ..., "texto": ...}].',
           'inimigos': [modelo]}, open(f'{REPO}/modelos/inimigos-modelo.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# .xlsx: aba Inimigos (uma linha por inimigo) + aba Como preencher
COLS = [('Nome', modelo['nome'], 'Obrigatório.'), ('Tipo', 'criatura', 'criatura ou objeto.'), ('ND', modelo['nd'], '0, 1/8, 1/4, 1/2 ou 1 a 30. O XP sai da tabela do Guia (p126).'),
        ('CR', modelo['cr'], 'Número.'), ('PV', modelo['pv'], 'Obrigatório. Número (pode escrever "77 (9d12+18)").'), ('Dados de PV', modelo['dadosPV'], 'Opcional, ex.: 9d12+18.'),
        ('PP', modelo['pp'], 'Número ou vazio.'), ('Proficiência', prof, 'Número (+2 ou 2).'), ('CD', modelo['cd'], 'Número.'),
        ('Deslocamento', modelo['deslocamento'], 'Texto, ex.: 9 metros.'), ('Outros deslocamentos', modelo['outrosDeslocamentos'], 'Texto, ex.: Nado 9 metros, Voo 12 metros.'),
        ('Tamanho', modelo['tamanho'], 'Texto.')] + [(a, modelo['atributos'][a], 'Número de 1 a 40. Vazio = 10.') for a in ATR] + \
       [(t, '\n'.join(f"{x['nome']}: {x['texto']}" for x in modelo[n]), 'Um item por linha: "Nome: texto". Linhas que começam com Acerto: ou Efeito: continuam o item de cima. Alt+Enter quebra a linha na célula.') for _, n, t in SECS] + \
       [('Notas', fonte, 'Texto livre.')]
wb = Workbook(); ws = wb.active; ws.title = 'Inimigos'
for i, (h, v, _) in enumerate(COLS, 1):
    c = ws.cell(row=1, column=i, value=h); c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='7A1D1D')
    c2 = ws.cell(row=2, column=i, value=v); c2.alignment = Alignment(wrap_text=True, vertical='top')
    ws.column_dimensions[c.column_letter].width = 46 if len(str(v)) > 60 else 14
ws.freeze_panes = 'B2'
w2 = wb.create_sheet('Como preencher')
w2.append(['Coluna', 'Como preencher']); w2['A1'].font = w2['B1'].font = Font(bold=True)
for h, _, d in COLS:
    w2.append([h, d])
w2.append([]); w2.append(['', 'Não mude os nomes das colunas da 1ª linha. Cada linha da aba Inimigos é um inimigo. Colunas extras são ignoradas (o site avisa).'])
w2.column_dimensions['A'].width = 22; w2.column_dimensions['B'].width = 110
wb.save(f'{REPO}/modelos/inimigos-modelo.xlsx')

# texto (Docs / bloco de notas)
L = ['# Modelo de inimigo em texto: copie para o Google Docs ou o bloco de notas, troque os valores e separe inimigos com ---',
     '# Os campos vêm antes das seções. Seções entre colchetes, um item por linha ("Nome: texto").', '',
     f"Nome: {modelo['nome']}", 'Tipo: criatura', f"ND: {modelo['nd']}", f"CR: {modelo['cr']}", f"PV: {modelo['pv']} ({modelo['dadosPV']})",
     f"PP: {modelo['pp']}", f"Proficiência: +{prof}", f"CD: {modelo['cd']}", f"Deslocamento: {modelo['deslocamento']}",
     f"Outros deslocamentos: {modelo['outrosDeslocamentos']}", f"Tamanho: {modelo['tamanho']}",
     ' | '.join(f"{a}: {modelo['atributos'][a]}" for a in ATR), f'Notas: {fonte}']
for _, n, t in SECS:
    if modelo[n]:
        L += ['', f'[{t}]'] + [f"{x['nome']}: {x['texto']}" for x in modelo[n]]
L += ['', '---', '', 'Nome: Segundo inimigo', 'ND: 1/2', 'CR: 13', 'PV: 30', '[Ações]', 'Golpe: escreva aqui o ataque do jeito do livro.']
open(f'{REPO}/modelos/inimigos-modelo.txt', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('modelos gerados em modelos/ a partir de', ex['nome'])
