import sys, html
sys.path.insert(0, 'tools')
from menu import MENU

def flags(f):
    out = ''
    if 'vh' in f.split(): out += '<span class="chili" title="Very hot" aria-label="Very hot">●●</span>'
    elif 'h' in f.split(): out += '<span class="chili" title="Hot" aria-label="Hot">●</span>'
    if 'n' in f.split(): out += '<span class="nut" title="Contains cashew nuts" aria-label="Contains cashew nuts">N</span>'
    return out

def dish(name, desc, price, f):
    p = f'£{price}' if price else '<span class="ask">Ask us</span>'
    d = f'<p class="d-desc">{html.escape(desc)}</p>' if desc else ''
    return f'<li class="dish" data-name="{html.escape((name+" "+desc).lower())}"><div class="d-top"><h4>{html.escape(name)}{flags(f)}</h4><span class="lead" aria-hidden="true"></span><b>{p}</b></div>{d}</li>'

LABELS = {"starters":"Starters","tandoori":"Tandoori","specials":"Munal's Specials","chicken":"Chicken","lamb":"Lamb","seafood":"Seafood","karahi":"Karahi","vegetable":"Vegetable","sides":"Sides","biryani":"Biryani","rice":"Rice","breads":"Breads","sauces":"Sauces"}
chips = ''.join(f'<button type="button" role="tab" class="chip" id="t-{k}" aria-controls="m-{k}" aria-selected="{str(i==0).lower()}">{html.escape(LABELS[k])}<small>{len(items)}</small></button>' for i,(k, t, _, items) in enumerate(MENU))
sections = ''
for k, t, sub, items in MENU:
    s = f'<p class="m-sub">{html.escape(sub)}</p>' if sub else ''
    sections += f'''
        <section class="m-sec" id="m-{k}" role="tabpanel" aria-labelledby="t-{k}"{'' if k=='starters' else ' hidden'}>
          <h3 id="h-{k}">{html.escape(t)}</h3>{s}
          <ul>{''.join(dish(*i) for i in items)}</ul>
        </section>'''

page = open('tools/template.html').read()
page = page.replace('{{CHIPS}}', chips).replace('{{MENU}}', sections)
open('index.html', 'w').write(page)
print('ok', page.count('class="dish"'))
