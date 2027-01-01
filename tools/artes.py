#!/usr/bin/env python3
"""Recorta as ilustrações dos livros e grava em img/ (webp).

Uso: python3 tools/artes.py LJ.pdf GN.pdf MI.pdf EC.pdf [nomes]   (precisa de poppler-utils e Pillow)

Para trocar uma arte por outra (do Pinterest, por exemplo), basta pôr outro arquivo com o MESMO nome em img/.
Não precisa mexer no código.
"""
import os, subprocess, sys, tempfile
from multiprocessing import Pool
from PIL import Image, ImageFilter, ImageOps

Image.MAX_IMAGE_PIXELS = None
SAI = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')

# nome: (livro, página, largura, altura da imagem no PDF, lado maior na saída)
CENAS = {
    'hero': ('gn', 37, 1916, 821, 1916),               # Luffy, o chapéu e o mar
    'cena-dado': ('lj', 5, 1218, 1292, 760),           # o d20 de chapéu de palha
    'cena-tripulacao': ('lj', 3, 1536, 659, 1200),     # o X no braço
    'cena-mapa': ('gn', 10, 1212, 520, 1212),          # Grand Line e Red Line
    'capa-habilidades': ('lj', 293, 1916, 821, 1600),
    'capa-tecnicas': ('lj', 288, 1916, 821, 1600),
    'capa-akuma': ('lj', 225, 1177, 506, 1177),
    'capa-haki': ('lj', 302, 1916, 821, 1600),
    'capa-companheiros': ('mi', 37, 1039, 520, 1039),
    'capa-inventario': ('lj', 254, 1221, 524, 1221),
    'capa-campanhas': ('lj', 324, 1916, 821, 1600),
    'capa-cartaz': ('mi', 25, 1305, 870, 1305),
    'capa-temas': ('lj', 228, 1251, 536, 1251),
    'fruta': ('lj', 244, 629, 725, 520),
    'retrato': ('lj', 34, 534, 715, 620),
    'marca': ('gn', 7, 1254, 1254, 160),               # proa do Thousand Sunny
    'especie-anoes': ('lj', 17, 548, 708, 520),
    'especie-celestiais': ('gn', 70, 1133, 1388, 520),
    'especie-gigantes': ('lj', 21, 480, 900, 520),
    'especie-humanos': ('lj', 34, 534, 715, 520),
    'especie-lunarianos': ('lj', 26, 1004, 1567, 520),
    'especie-mesticos': ('lj', 27, 403, 700, 520),
    'especie-minks': ('lj', 28, 580, 935, 520),
    'especie-povo-do-mar': ('lj', 30, 685, 699, 520),
    'estilo-atirador': ('lj', 48, 544, 575, 520),
    'estilo-aventureiro': ('lj', 54, 489, 594, 520),
    'estilo-brutamontes': ('lj', 57, 466, 932, 520),
    'estilo-carateca-homem-peixe': ('lj', 62, 539, 640, 520),
    'estilo-ciborgue': ('gn', 72, 887, 680, 520),
    'estilo-espadachim': ('lj', 76, 1030, 1202, 520),
    'estilo-guerrilheiro': ('lj', 81, 412, 746, 520),
    'estilo-lutador': ('lj', 87, 624, 599, 520),
    'estilo-rokushiki': ('gn', 133, 1136, 1238, 520),
    'estilo-samurai': ('gn', 153, 1448, 1086, 560),
    'estilo-black-leg': ('ec', 9, 420, 425, 520),
    'estilo-esgrimista': ('ec', 11, 606, 796, 520),
    'estilo-heroi': ('ec', 16, 312, 238, 520),
    'estilo-solfista': ('ec', 24, 302, 483, 520),
    'estilo-usuario-insito': ('ec', 31, 640, 512, 520),
}
# emblemas dos Estilos, na página de abertura de cada um
EMBLEMAS = {'atirador': 41, 'aventureiro': 49, 'brutamontes': 55, 'carateca-homem-peixe': 61, 'ciborgue': 66,
            'espadachim': 72, 'guerrilheiro': 79, 'lutador': 85, 'ninja': 90, 'okama-kenpo': 96,
            'rokushiki': 101, 'samurai': 107}
EMBLEMAS_EC = {'black-leg': 4, 'esgrimista': 10, 'heroi': 15, 'solfista': 23, 'usuario-insito': 30}
PDF = {}


def extrai(livro, pag, cond):
    """Imagem da página que passa em cond(w, h), já com a transparência do PDF."""
    fixo = ['-f', str(pag), '-l', str(pag)]
    linhas = [x.split() for x in subprocess.run(['pdfimages', '-list', *fixo, PDF[livro]], capture_output=True,
                                                text=True, check=True).stdout.splitlines()[2:]]
    for j, l in enumerate(linhas):
        if l[2] == 'image' and cond(int(l[3]), int(l[4])):
            with tempfile.TemporaryDirectory() as d:
                subprocess.run(['pdfimages', '-png', *fixo, PDF[livro], d + '/i'], check=True)
                im = Image.open(f'{d}/i-{j:03d}.png').convert('RGB')
                if j + 1 < len(linhas) and linhas[j + 1][2] == 'smask':
                    m = Image.open(f'{d}/i-{j + 1:03d}.png').convert('L')
                    im.putalpha(m if m.size == im.size else m.resize(im.size))
                return im
    raise SystemExit(f'imagem não encontrada: {livro} p{pag}')


def grava(nome, im, lado):
    if im.mode == 'RGBA':
        if im.getchannel('A').getextrema()[0] > 250:
            im = im.convert('RGB')
        else:
            pico = im.getchannel('A').getextrema()[1]   # marca-d'água no livro: volta a ficar opaca
            if pico < 250:
                im.putalpha(im.getchannel('A').point(lambda v: min(255, v * 255 // pico)))
            im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    im.thumbnail((lado, lado), Image.LANCZOS)
    im.save(os.path.join(SAI, nome + '.webp'), quality=74, method=6)


def cena(item):
    nome, (livro, pag, w, h, lado) = item
    grava(nome, extrai(livro, pag, lambda a, b: (a, b) == (w, h)), lado)


def emblema(item):
    nome, pag = item
    livro = 'ec' if nome in EMBLEMAS_EC else 'lj'
    grava('emblema-' + nome, extrai(livro, pag, lambda a, b: 280 < a < 400 and 280 < b < 440), 200)


def textura():
    """Fundo do site: o riscado de lápis do céu noturno (LJ p47), sem o desenho, em azul bem escuro."""
    im = extrai('lj', 47, lambda a, b: (a, b) == (906, 388)).convert('L').crop((20, 20, 300, 300))
    liso = im.filter(ImageFilter.GaussianBlur(14))
    dif = Image.new('L', im.size)
    dif.putdata([max(0, min(255, 128 + (a - b) * 4)) for a, b in zip(im.tobytes(), liso.tobytes())])
    t = Image.new('L', (560, 560))
    for x, y, f in ((0, 0, dif), (280, 0, ImageOps.mirror(dif)), (0, 280, ImageOps.flip(dif)), (280, 280, ImageOps.flip(ImageOps.mirror(dif)))):
        t.paste(f, (x, y))
    ImageOps.colorize(t, '#06101d', '#132640', mid='#0c1a2c', midpoint=128).save(os.path.join(SAI, 'textura.webp'), quality=60, method=6)


if __name__ == '__main__':
    PDF.update(zip(('lj', 'gn', 'mi', 'ec'), sys.argv[1:5]))
    so = sys.argv[5:]   # opcional: só estes nomes
    os.makedirs(SAI, exist_ok=True)
    with Pool(4) as p:
        p.map(cena, [i for i in CENAS.items() if not so or i[0] in so], chunksize=1)
        p.map(emblema, [i for i in {**EMBLEMAS, **EMBLEMAS_EC}.items() if not so or 'emblema-' + i[0] in so], chunksize=1)
    if not so:
        textura()
