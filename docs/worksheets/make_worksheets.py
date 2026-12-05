"""Worksheets for Miss Lyle's picture books (The Bottom Shelf). One page per book, then an answer key.
Rebuild: python docs/worksheets/make_worksheets.py docs/worksheets/Miss_Lyle_Picture_Books_Worksheets.pdf docs/worksheets
(cover1-3.png are each book's cover scene from js/desk/bookart.js, captured from the game.)
Written for Grade 4-6 reading: short questions, three choices, a word bank for every blank."""
import sys
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor

OUT, IMG = sys.argv[1], sys.argv[2]
F = 'C:/Windows/Fonts/'
pdfmetrics.registerFont(TTFont('Body', F + 'calibri.ttf'))
pdfmetrics.registerFont(TTFont('Bold', F + 'calibrib.ttf'))
pdfmetrics.registerFont(TTFont('Ital', F + 'calibrii.ttf'))
pdfmetrics.registerFont(TTFont('Title', F + 'georgiab.ttf'))

INK, SOFT, RED, PAPER, LINE = HexColor('#1d1a16'), HexColor('#6b6258'), HexColor('#8e2a22'), HexColor('#f6efdc'), HexColor('#b9ad98')
W, H = letter
M = 40                       # margin
CW = W - 2 * M               # content width
SIZE = 14                    # body text size: large for young and adjusted readers

BOOKS = [
    {
        'title': 'So You Are to Be an Archivist', 'img': 'cover1.png', 'colour': '#6e2b22',
        'mc': [
            ('When people want to remember something, they...', ['write it down', 'throw it away', 'forget it'], 0),
            ('Why is a big pile of paper no help?', ['It is too heavy to lift.', 'You cannot find the paper you need.', 'The paper is too old.'], 1),
            ('An archivist files each paper by...', ['its colour', 'its size', 'who made it'], 2),
            ('What do people send to the museum?', ['presents', 'letters with questions', 'jokes'], 1),
            ('Champlain was on St. Croix Island in 1604. Parkman wrote about it in 1865. Who was in a better position to know?', ['Champlain', 'Parkman', 'Nobody'], 0),
        ],
        'bank': ['order', 'Z', 'proof', 'when', 'safe'],
        'fill': [
            ('An archivist keeps every paper in', '.', 'order'),
            ('Papers are filed from A to', ', like the words in a dictionary.', 'Z'),
            ('The archivist writes back with the answer and the', '.', 'proof'),
            ('Before you trust a paper, ask two questions. Who made it? And', '?', 'when'),
            ('Keep the papers', '.', 'safe'),
        ],
    },
    {
        'title': 'The Cabinet That Moved House', 'img': 'cover2.png', 'colour': '#2f4f6b',
        'mc': [
            ('Who opened a museum in Saint John in 1842?', ['Miss Lyle', 'Dr. Abraham Gesner', 'Champlain'], 1),
            ('What was in his cabinet?', ['rocks, crystals and fossils', 'toys and games', 'letters and maps'], 0),
            ('Why did Dr. Gesner lose his collection in 1843?', ['It burned in a fire.', 'He gave it away.', 'He borrowed money and could not pay it back.'], 2),
            ('What is the old Mechanics’ Institute now?', ['the Nickel, a picture theatre', 'a school', 'a train station'], 0),
        ],
        'bank': ['Carleton', 'Society', 'Union', 'move'],
        'fill': [
            ('In 1846 the collection went to the Mechanics’ Institute on', 'Street.', 'Carleton'),
            ('In 1890 the Natural History', 'took care of the collection.', 'Society'),
            ('In 1906 everything moved to a building on', 'Street.', 'Union'),
            ('Inside the Nickel, the pictures', '!', 'move'),
        ],
        'order': {
            'say': 'Put the cabinet’s trip in order. Write 1, 2, 3 and 4 on the lines.',
            'hint': 'Hint: look at the years. The smallest year happened first.',
            'items': [('The Natural History Society takes the collection. (1890)', 3),
                      ('Dr. Gesner opens his museum. (1842)', 1),
                      ('Everything moves to Union Street. (1906)', 4),
                      ('The Mechanics’ Institute gets the collection. (1846)', 2)],
        },
    },
    {
        'title': 'What Is a Museum For?', 'img': 'cover3.png', 'colour': '#4f6b3a',
        'mc': [
            ('A museum is a house for...', ['people who need a bed', 'things that tell a story', 'horses'], 1),
            ('A museum keeps its things away from...', ['visitors', 'labels', 'damp, dust, moths and too much sun'], 2),
            ('Why does every thing get a number?', ['So nothing gets mixed up.', 'So it looks pretty.', 'So it costs more.'], 0),
            ('A thing with no label is a...', ['treasure', 'mystery', 'present'], 1),
        ],
        'bank': ['keeps', 'number', 'look', 'learn'],
        'fill': [
            ('First, a museum', 'things safe.', 'keeps'),
            ('Every thing gets a', ', written in a big book.', 'number'),
            ('A museum shows its things, so anyone can come and', '.', 'look'),
            ('Seeing the real thing helps you', '.', 'learn'),
        ],
        'match': {
            'say': 'The amethyst’s label. Draw a line from each question to its answer.',
            'left': ['WHAT?', 'WHO?', 'WHERE?', 'WHEN?'],
            'right': ['collected by Dr. Gesner', 'by 1842', 'an amethyst', 'Nova Scotia'],
            'key': {'WHAT?': 'an amethyst', 'WHO?': 'collected by Dr. Gesner', 'WHERE?': 'Nova Scotia', 'WHEN?': 'by 1842'},
        },
    },
]

c = canvas.Canvas(OUT, pagesize=letter)
c.setTitle('Miss Lyle’s Picture Books: worksheets')
c.setAuthor('The Bottom Shelf')
c.setSubject('Worksheets for the three picture books in the museum, Grade 4-6 reading level')


def tw(text, font='Body', size=SIZE):
    return pdfmetrics.stringWidth(text, font, size)


def wrap(text, width, font='Body', size=SIZE):
    out, line = [], ''
    for w in text.split():
        t = (line + ' ' + w).strip()
        if tw(t, font, size) <= width: line = t
        else: out.append(line); line = w
    if line: out.append(line)
    return out


def header(b, n):
    y = H - M
    c.setFont('Body', 12); c.setFillColor(INK)
    c.drawString(M, y, 'Name:'); c.setStrokeColor(INK); c.setLineWidth(0.8); c.line(M + 38, y - 2, M + 250, y - 2)
    c.drawString(M + 290, y, 'Date:'); c.line(M + 322, y - 2, W - M, y - 2)
    # the cover, framed in the book's cloth colour
    iw, ih = 150, 150 * 546 / 800
    ix, iy = W - M - iw, y - 30 - ih
    c.setFillColor(HexColor(b['colour'])); c.roundRect(ix - 6, iy - 6, iw + 12, ih + 12, 4, stroke=0, fill=1)
    c.drawImage(f'{IMG}/{b["img"]}', ix, iy, iw, ih)
    tx, tmax = M, ix - 20 - M
    c.setFillColor(SOFT); c.setFont('Bold', 10)
    c.drawString(tx, y - 36, f'MISS LYLE’S PICTURE BOOKS  ·  BOOK {n} OF 3')
    c.setFillColor(INK); c.setFont('Title', 22)
    ty = y - 62
    for ln in wrap(b['title'], tmax, 'Title', 22):
        c.drawString(tx, ty, ln); ty -= 26
    c.setFont('Ital', 13); c.setFillColor(SOFT); c.drawString(tx, ty - 2, 'by Agnes Lyle'); ty -= 24
    # how to use it
    c.setFillColor(PAPER); c.roundRect(tx, ty - 24, tmax, 32, 6, stroke=0, fill=1)
    c.setFillColor(INK); c.setFont('Body', 12)
    yy = ty - 12
    for ln in wrap('Read or listen to the book first. You can look back at it.', tmax - 16, 'Body', 12):
        c.drawString(tx + 8, yy, ln); yy -= 14
    return min(iy - 6, ty - 24) - 20


def part(y, letter_, text):
    c.setFillColor(RED); c.setFont('Bold', 13); c.drawString(M, y, f'PART {letter_}')
    c.setFillColor(INK); c.setFont('Bold', SIZE); c.drawString(M + 52, y, text)
    return y - 24


def bubble(x, y, ch):
    c.setStrokeColor(INK); c.setLineWidth(1); c.setFillColor(HexColor('#ffffff'))
    c.circle(x + 8, y + 4, 8.5, stroke=1, fill=1)
    c.setFillColor(INK); c.setFont('Bold', 11); c.drawCentredString(x + 8, y + 0.5, ch)


def mc(y, items):
    y = part(y, 'A', 'Circle the best answer.')
    for i, (q, opts, _) in enumerate(items, 1):
        c.setFont('Bold', SIZE); c.setFillColor(INK); c.drawString(M, y, f'{i}.')
        c.setFont('Body', SIZE)
        for ln in wrap(q, CW - 22):
            c.drawString(M + 20, y, ln); y -= 19
        y -= 3
        widths = [tw(o) + 30 for o in opts]
        if sum(widths) + 22 * (len(opts) - 1) <= CW - 30:      # the choices fit on one line
            x = M + 30
            for k, o in enumerate(opts):
                bubble(x, y, 'abc'[k]); c.setFont('Body', SIZE); c.setFillColor(INK); c.drawString(x + 24, y, o); x += widths[k] + 22
            y -= 21
        else:
            for k, o in enumerate(opts):
                bubble(M + 30, y, 'abc'[k]); c.setFont('Body', SIZE); c.setFillColor(INK); c.drawString(M + 54, y, o); y -= 20
        y -= 6
    return y - 2


def bank(y, words):
    c.setFont('Bold', 12); bw = sum(tw(w, 'Bold', SIZE) + 30 for w in words) + 90
    c.setFillColor(PAPER); c.setStrokeColor(LINE); c.setLineWidth(1); c.roundRect(M, y - 10, bw, 28, 6, stroke=1, fill=1)
    c.setFillColor(SOFT); c.drawString(M + 10, y, 'WORD BANK')
    x = M + 90; c.setFillColor(INK); c.setFont('Bold', SIZE)
    for w in words: c.drawString(x, y, w); x += tw(w, 'Bold', SIZE) + 30
    return y - 34


BLANK = 104
def fill(y, b):
    y = part(y, 'B', 'Fill in the blank. Use the words in the word bank.')
    y = bank(y, b['bank'])
    for i, (before, after, _) in enumerate(b['fill'], 1):
        c.setFont('Bold', SIZE); c.setFillColor(INK); c.drawString(M, y, f'{i}.')
        toks = before.split() + ['\0'] + after.split()
        x0, x, lines = M + 20, M + 20, 0
        for t in toks:
            wdt = BLANK if t == '\0' else tw(t)
            glue = 0 if t in ('.', '!', '?') or t.startswith(',') else 4
            if x + glue + wdt > W - M and x > x0: x, y, lines = x0, y - 26, lines + 1
            if x > x0: x += glue
            if t == '\0':
                c.setStrokeColor(INK); c.setLineWidth(1); c.line(x, y - 3, x + BLANK, y - 3)
            else:
                c.setFont('Body', SIZE); c.drawString(x, y, t)
            x += wdt
        y -= 27
    return y - 2


def order(y, o):
    y = part(y, 'C', o['say'])
    c.setFont('Ital', 12); c.setFillColor(SOFT); c.drawString(M + 52, y + 6, o['hint']); y -= 16
    for text, _ in o['items']:
        c.setStrokeColor(INK); c.setLineWidth(1); c.line(M + 10, y - 3, M + 40, y - 3)
        c.setFont('Body', SIZE); c.setFillColor(INK); c.drawString(M + 50, y, text); y -= 23
    return y


def match(y, m):
    y = part(y, 'C', m['say'])
    for l, r in zip(m['left'], m['right']):
        c.setFont('Bold', SIZE); c.setFillColor(RED); c.drawString(M + 30, y, l)
        c.setFillColor(INK); c.circle(M + 110, y + 4, 3, stroke=0, fill=1)
        c.circle(M + 300, y + 4, 3, stroke=0, fill=1)
        c.setFont('Body', SIZE); c.drawString(M + 312, y, r); y -= 27
    return y


def footer(n):
    c.setFont('Body', 9); c.setFillColor(SOFT)
    c.drawString(M, 28, 'The Bottom Shelf  ·  Miss Lyle’s picture books')
    c.drawRightString(W - M, 28, n if isinstance(n, str) else f'Sheet {n}')


for n, b in enumerate(BOOKS, 1):
    y = header(b, n)
    y = mc(y, b['mc'])
    y = fill(y, b)
    if 'order' in b: y = order(y, b['order'])
    if 'match' in b: y = match(y, b['match'])
    print(f'sheet {n}: lowest y = {y:.0f} (footer at 28)')
    assert y > 15, f'sheet {n} runs off the page'  # y is one row below the last line drawn
    footer(n)
    c.showPage()

# the answer key
y = H - M
c.setFont('Title', 22); c.setFillColor(INK); c.drawString(M, y - 10, 'Answer key'); y -= 22
c.setFont('Ital', 12); c.setFillColor(SOFT); c.drawString(M, y - 8, 'For the teacher. Every answer is in the words of the book.'); y -= 36
for n, b in enumerate(BOOKS, 1):
    c.setFillColor(HexColor(b['colour'])); c.rect(M, y - 4, 6, 18, stroke=0, fill=1)
    c.setFillColor(INK); c.setFont('Bold', 15); c.drawString(M + 14, y, f'Book {n}: {b["title"]}'); y -= 22
    c.setFont('Bold', 12); c.drawString(M + 14, y, 'Part A'); c.setFont('Body', 12)
    for i, (_, opts, a) in enumerate(b['mc'], 1):
        c.drawString(M + 70, y, f'{i}.  {"abc"[a]})  {opts[a]}'); y -= 15
    y -= 3
    c.setFont('Bold', 12); c.drawString(M + 14, y, 'Part B'); c.setFont('Body', 12)
    c.drawString(M + 70, y, '   '.join(f'{i}. {ans}' for i, (_, _, ans) in enumerate(b['fill'], 1))); y -= 18
    if 'order' in b:
        c.setFont('Bold', 12); c.drawString(M + 14, y, 'Part C'); c.setFont('Body', 12)
        for t, num in sorted(b['order']['items'], key=lambda z: z[1]):
            c.drawString(M + 70, y, f'{num}.  {t}'); y -= 15
        y -= 3
    if 'match' in b:
        c.setFont('Bold', 12); c.drawString(M + 14, y, 'Part C'); c.setFont('Body', 12)
        c.drawString(M + 70, y, '   '.join(f'{k} {v}' for k, v in b['match']['key'].items())); y -= 18
    y -= 18
c.setFont('Ital', 11); c.setFillColor(SOFT)
for ln in wrap('Ideas for support: read the questions aloud; let students point to the answer on the book’s page; cut the word bank into cards to move around; accept spoken answers.', CW, 'Ital', 11):
    c.drawString(M, y, ln); y -= 14
footer('Answer key')
c.showPage()
c.save()
print('wrote', OUT)
