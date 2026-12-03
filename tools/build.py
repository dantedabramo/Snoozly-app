#!/usr/bin/env python3
"""Builds the Snoozly website in every language.

    python3 tools/build.py

Text lives in i18n/<lang>.json (en.json is the master). Screenshots live in
assets/img/shots/<lang>/. English is written to the site root, every other
language to its own folder (fr/, de/, …), plus sitemap.xml. Never edit the
generated .html files by hand: change this script or the JSON and rebuild.
"""
import html
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://www.snoozly.tech/'
APP_ID = '6822070712'
APP_URL = 'https://apps.apple.com/app/id' + APP_ID
# Where the beta sign-up form on the home page sends names and emails.
BETA_FORM = 'https://formspree.io/f/xvkrpqpb'

# code, folder, html lang, og locale
LANGS = [
    ('en', '', 'en', 'en_US'),
    ('fr', 'fr/', 'fr', 'fr_FR'),
    ('de', 'de/', 'de', 'de_DE'),
    ('es', 'es/', 'es', 'es_ES'),
    ('it', 'it/', 'it', 'it_IT'),
    ('ja', 'ja/', 'ja', 'ja_JP'),
    ('zh-Hans', 'zh-hans/', 'zh-Hans', 'zh_CN'),
]
NATIVE = {'en': 'English', 'fr': 'Français', 'de': 'Deutsch', 'es': 'Español', 'it': 'Italiano', 'ja': '日本語', 'zh-Hans': '简体中文'}
PAGES = ['index.html', 'support.html', 'privacy.html', 'terms.html']
# Pages a shared link leads to. They get noindex and stay out of the sitemap.
UNLISTED = ['invite/index.html']

CRITTER = open(os.path.join(ROOT, 'tools/partials/critter.svg'), encoding='utf-8').read().strip()
# The footer's creature wakes up at sunrise: the sleeping face and an awake one, swapped by a class.
_face = re.search(r'<path fill="#171A30".*?/>\s*<path fill="#F28C9B".*?/>', CRITTER, re.S).group(0)
AWAKE = CRITTER.replace(_face, '<g class="cr-shut">' + _face + '</g><g class="cr-open"><g class="cr-eyes" fill="#171A30"><ellipse cx="370" cy="636" rx="31" ry="41"/><ellipse cx="590" cy="636" rx="31" ry="41"/>'
                        '<g fill="#fff"><circle cx="381" cy="620" r="11"/><circle cx="601" cy="620" r="11"/></g></g>'
                        '<path d="M441 716Q480 760 519 716" fill="none" stroke="#171A30" stroke-width="20" stroke-linecap="round"/></g>')
MOON = '<svg class="r-moon" viewBox="0 0 24 24"><path d="M20 14.6A8.4 8.4 0 1 1 9.4 4a6.8 6.8 0 0 0 10.6 10.6Z"/></svg>'
SUN = '<svg class="r-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.6"/><path d="M12 2.4v2.4M12 19.2v2.4M2.4 12h2.4M19.2 12h2.4M5.2 5.2l1.7 1.7M17.1 17.1l1.7 1.7M5.2 18.8l1.7-1.7M17.1 6.9l1.7-1.7"/></svg>'
CHECK = '<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17l9-10"/></svg></i>'
SPARK = '<i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3.5 14 10l6.5 2-6.5 2-2 6.5-2-6.5-6.5-2L10 10Z"/></svg></i>'
CHEVRON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"/></svg>'
STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 0C13.6 4.5 17 8 24 12C17 16 13.6 19.5 12 24C10.4 19.5 7 16 0 12C7 8 10.4 4.5 12 0Z"/></svg>'
PAD = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M7.5 5h9a6 6 0 0 1 5.9 7.1l-.9 4.9a3 3 0 0 1-5.3 1.3L14.5 16h-5l-1.7 2.3a3 3 0 0 1-5.3-1.3l-.9-4.9A6 6 0 0 1 7.5 5Z'
       'M7 8.5h1.5V10H10v1.5H8.5V13H7v-1.5H5.5V10H7ZM16 9a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm-2 2.5a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/></svg>')


def load(code):
    with open(os.path.join(ROOT, 'i18n', code + '.json'), encoding='utf-8') as f:
        return json.load(f)


def attr(s):
    """Plain text for an attribute: drop tags, escape quotes."""
    return html.escape(re.sub(r'<[^>]+>', '', s), quote=True)


class Page:
    def __init__(self, code, folder, lang, locale, page):
        self.code, self.folder, self.lang, self.locale, self.page = code, folder, lang, locale, page
        self.t = load(code)
        self.lr = '../' * page.count('/')          # from this page to its language's root
        self.up = ('../' if folder else '') + self.lr   # from this page to the site root
        self.links = {
            'support': 'support.html', 'privacy': 'privacy.html', 'terms': 'terms.html',
            'en_page': self.up + page,
        }

    # ---------- helpers ----------
    def fill(self, s):
        for k, v in self.links.items():
            s = s.replace('{' + k + '}', v)
        return s

    def asset(self, path):
        return self.up + 'assets/' + path

    def shot(self, name, alt='', lazy=True, cls='ph shot'):
        src = self.asset('img/shots/%s/%s.jpg' % (self.code, name))
        load = ' loading="lazy"' if lazy else ' fetchpriority="high"'
        return ('<div class="%s"><span class="ph-f"><span class="ph-s"><img src="%s" alt="%s" width="780" height="1696"%s decoding="async"></span></span></div>'
                % (cls, src, attr(alt), load))

    def url(self, code_folder, page):
        return SITE + code_folder + pretty(page)

    def pro(self):
        return ' <span class="pro">PRO</span>'

    # ---------- shared chrome ----------
    def head(self, title, desc):
        alts = ''.join('<link rel="alternate" hreflang="%s" href="%s">' % (l[2], self.url(l[1], self.page)) for l in LANGS)
        alts += '<link rel="alternate" hreflang="x-default" href="%s">' % self.url('', self.page)
        ld = ''
        if self.page == 'index.html':
            ld = '\n<script type="application/ld+json">%s</script>' % json.dumps({
                '@context': 'https://schema.org', '@type': 'SoftwareApplication', 'name': 'Snoozly',
                'operatingSystem': 'iOS 26 or later', 'applicationCategory': 'HealthApplication',
                'inLanguage': self.lang, 'description': self.t['meta']['ld_description'],
                'author': {'@type': 'Person', 'name': 'Dante D’Abramo'}, 'downloadUrl': APP_URL,
                'offers': {'@type': 'Offer', 'price': '0', 'priceCurrency': 'USD'}}, ensure_ascii=False)
        robots = '\n<meta name="robots" content="noindex">' if self.page in UNLISTED else ''
        return f'''<!doctype html>
<html lang="{self.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#07080C">{robots}
<title>{html.escape(title)}</title>
<meta name="description" content="{attr(desc)}">
<link rel="canonical" href="{self.url(self.folder, self.page)}">
{alts}
<meta property="og:title" content="{attr(title)}">
<meta property="og:description" content="{attr(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="{self.url(self.folder, self.page)}">
<meta property="og:site_name" content="Snoozly">
<meta property="og:locale" content="{self.locale}">
<meta property="og:image" content="{SITE}assets/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="apple-itunes-app" content="app-id={APP_ID}">
<link rel="icon" type="image/png" sizes="180x180" href="{self.asset('img/touch-icon.png')}?v=2">
<link rel="icon" type="image/png" sizes="64x64" href="{self.asset('img/favicon.png')}?v=2">
<link rel="icon" type="image/svg+xml" href="{self.asset('img/icon.svg')}?v=2">
<link rel="apple-touch-icon" href="{self.asset('img/touch-icon.png')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{self.asset('css/site.css')}">
<script>document.documentElement.classList.add('js')</script>{ld}{self.early()}
</head>'''

    def early(self):
        """Invite pages read the friend's code before the first paint, so the page never flashes the
        no-code version first. A code is 6 capital letters or digits; anything else counts as none."""
        if self.page != 'invite/index.html':
            return ''
        return ('\n<script>(function(){try{var c=(new URLSearchParams(location.search).get(\'code\')||\'\').replace(/[\\s-]/g,\'\').toUpperCase();'
                'if(/^[A-Z0-9]{6}$/.test(c)){var r=document.documentElement;r.dataset.code=c;r.classList.add(\'has-code\')}}catch(e){}})()</script>')

    def lang_menu(self, where):
        c = self.t['common']
        items = []
        for code, folder, lang, _ in LANGS:
            name = NATIVE[code]
            cur = ' aria-current="true"' if code == self.code else ''
            items.append('<a href="%s%s%s" hreflang="%s" lang="%s" data-lang="%s"%s>%s</a>'
                         % (self.up, folder, self.page, lang, lang, code, cur, html.escape(name)))
        if where == 'bar':
            return ('<details class="lang"><summary aria-label="%s">%s<span>%s</span></summary><div class="lang-list glass">%s</div></details>'
                    % (attr(c['language']), GLOBE, html.escape(self.t['meta']['language_name']), ''.join(items)))
        return '<nav class="langs" aria-label="%s">%s%s</nav>' % (attr(c['language']), GLOBE, ''.join(items))

    def bar(self):
        c, home = self.t['common'], self.page == 'index.html'
        def nav(key, label):
            go = ' data-go="%s"' % key if home else ''
            href = '#' + key if home else self.lr + 'index.html#' + key
            return '<a href="%s" data-nav="%s"%s>%s</a>' % (href, key, go, html.escape(label))
        links = nav('night', c['nav_night']) + nav('mornings', c['nav_mornings']) + nav('pro', c['nav_pro']) + nav('faq', c['nav_faq'])
        brand_href = '#top" data-go="top' if home else self.lr + 'index.html'
        return f'''<a class="skip" href="#main">{html.escape(c['skip_link'])}</a>
<div class="sky" aria-hidden="true"><canvas class="stars"></canvas><div class="dawn"></div></div>

<header class="bar" id="bar">
  <div class="bar-in">
    <a class="brand" href="{brand_href}" aria-label="{attr(c['home_label'])}"><img src="{self.asset('img/icon.svg')}" alt="" width="30" height="30"><span>Snoozly</span></a>
    <nav class="nav" aria-label="{attr(c['sections'])}">{links}</nav>
    {self.lang_menu('bar')}
    <a class="btn btn-lav btn-sm get" data-app href="{APP_URL}">{html.escape(c['get'])}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" aria-label="{attr(c['menu'])}"><i></i><i></i></button>
  </div>
  <div class="menu glass" id="menu" hidden>
    <nav aria-label="{attr(c['menu'])}">{links}{nav('beta', c['foot_beta'])}<a href="{self.lr}support.html">{html.escape(c['nav_support'])}</a></nav>
    {self.lang_menu('menu')}
    <a class="btn btn-lav" data-app href="{APP_URL}">{html.escape(c['get_long'])}</a>
  </div>
</header>'''

    def badge(self):
        return '<a class="badge" data-app href="%s"><img src="%s" alt="%s" width="144" height="48"></a>' % (
            APP_URL, self.asset('img/app-store.svg'), attr(self.t['common']['app_store_alt']))

    def foot(self, scripts):
        c, home = self.t['common'], self.page == 'index.html'
        go = (lambda k: ' data-go="%s"' % k) if home else (lambda k: '')
        pre = '' if home else self.lr + 'index.html'
        brand_href = '#top" data-go="top' if home else self.lr + 'index.html'
        js = ''.join('<script src="%s" defer></script>\n' % s for s in [
            'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/gsap.min.js',
            'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/ScrollTrigger.min.js',
            'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.13.0/SplitText.min.js',
            'https://unpkg.com/lenis@1.3.23/dist/lenis.min.js'] + [self.asset('js/' + s) for s in scripts])
        return f'''<footer class="dawn-foot" id="foot">
  <div class="sun" aria-hidden="true"></div>
  <div class="foot-cta wrap">
    <div class="foot-cr" aria-hidden="true">{AWAKE}</div>
    <h2>{c['foot_title']}</h2>
    <p>{c['foot_text']}</p>
    {self.badge()}
  </div>
  <div class="foot-row wrap">
    <a class="brand" href="{brand_href}"><img src="{self.asset('img/icon.svg')}" alt="" width="24" height="24"><span>Snoozly</span></a>
    <nav aria-label="{attr(c['foot_nav'])}"><a href="{pre}#night"{go('night')}>{c['nav_night']}</a><a href="{pre}#pro"{go('pro')}>{c['foot_pro']}</a><a href="{pre}#faq"{go('faq')}>{c['nav_faq']}</a><a href="{pre}#beta"{go('beta')}>{c['foot_beta']}</a><a href="{self.lr}support.html">{c['nav_support']}</a><a href="{self.lr}privacy.html">{c['foot_privacy']}</a><a href="{self.lr}terms.html">{c['foot_terms']}</a></nav>
    <p>© <span data-year>2026</span> {c['rights']}</p>
  </div>
  <div class="foot-langs wrap">{self.lang_menu('foot')}</div>
  <p class="tm wrap">{c['trademarks']}</p>
</footer>

{js}</body>
</html>
'''

    # ---------- home ----------
    def home(self):
        h, m = self.t['home'], self.t['meta']
        stops = []
        for s in h['stops']:
            ampm = ' <small>%s</small>' % s['ampm'] if s['ampm'] else ''
            stops.append(f'''      <li class="stop{' am' if s.get('am') else ''}">
        <div class="when"><time>{s['time']}{ampm}</time></div>
        <div class="copy"><span class="tag">{s['tag']}</span><h3>{s['title']}</h3><p>{s['text']}</p></div>
        {self.shot(s['shot'], s['alt'])}
      </li>''')
        tiles = [f'''<figure class="tile">{self.shot(x['shot'], x['alt'])}<figcaption><h3>{x['title']}{self.pro() if x['pro'] else ''}</h3><p>{x['text']}</p></figcaption></figure>''' for x in h['tiles']]
        cols = ''.join('<div class="col" data-speed="%s">%s</div>' % (sp, ''.join(tiles[i * 2:i * 2 + 2])) for i, sp in enumerate([-40, 60, -10]))

        def points(items):
            return ''.join('<div><dt>%s%s</dt><dd>%s</dd></div>' % (p['title'], self.pro() if p.get('pro') else '', p['text']) for p in items)

        def plan(items, icon):
            return ''.join('<li>%s<div><b>%s</b><span>%s</span></div></li>' % (icon, i['title'], i['text']) for i in items)

        # Words isn't offered in Japanese or Chinese, so those pages show the seven games the app has.
        games = [g for g in h['games'] if not (g['k'] == 'words' and self.code in ('ja', 'zh-Hans'))]
        glow = {'stroop': '#F28C9B', 'math': '#8BD5F6', 'memory': '#C4B5FD', 'words': '#7EE0B8',
                'average': '#F5D78E', 'battle': '#A78BFA', 'pairs': '#8BD5F6', 'connect': '#7EE0B8'}
        game_cards = ''.join(
            '<li class="gcard" style="--g:%s"><span class="gnum" aria-hidden="true">%02d</span>%s<h3>%s</h3><p>%s</p></li>'
            % (glow[g['k']], i + 1, self.shot('g-' + g['k'], h['games_alt'].replace('{name}', g['name']).replace('{text}', g['text'])),
               g['name'], g['text'])
            for i, g in enumerate(games))
        faq = ''.join('<details class="qa"><summary><span>%s</span>%s</summary><div class="ans"><p>%s</p></div></details>' % (q['q'], CHEVRON, self.fill(q['a'])) for q in h['faq'])
        tiers = ''.join('<li><b>%s</b><div><h3>%s</h3><p>%s</p></div></li>' % (t['n'], t['title'], t['text']) for t in h['gift_tiers'])
        around = ''.join('<div><dt>%s</dt><dd>%s</dd></div>' % (r['title'], r['text']) for r in h['around'])

        body = f'''<body data-page="home" data-lang="{self.code}">
{self.bar()}

<main id="main">
  <span id="top"></span>

  <section class="hero">
    <div class="critter" aria-hidden="true">
{CRITTER}
      <span class="zz"><i>z</i><i>z</i><i>Z</i></span>
    </div>
    <h1 id="hl"><span class="l1">{h['hero_l1']}</span> <span class="l2">{h['hero_l2']}</span></h1>
    <p class="hero-sub">{h['hero_sub']}</p>
    <div class="acts">
      {self.badge()}
      <a class="btn btn-glass glass" href="#night" data-go="night">{h['hero_walk']}</a>
    </div>
    <p class="note">{h['hero_note']}</p>
    <div class="fan" aria-hidden="true">
      {self.shot('locked', lazy=False, cls='ph fan-l')}
      {self.shot('morning', lazy=False, cls='ph fan-c')}
      {self.shot('you', lazy=False, cls='ph fan-r')}
    </div>
  </section>

  <section class="night" id="night">
    <header class="sec-head center">
      <h2>{h['night_title']}</h2>
      <p class="lede">{h['night_lede']}</p>
    </header>
    <div class="timeline">
    <div class="line" aria-hidden="true"><i id="line-fill"></i></div>
    <div class="rider" aria-hidden="true"><span>{MOON}{SUN}</span></div>
    <ol class="stops">
{chr(10).join(stops)}
    </ol>
    </div>
  </section>

  <section class="promise wrap" id="promise">
    <p class="stmt" id="stmt">{h['stmt']}</p>
    <ul class="facts">{''.join('<li>%s</li>' % f for f in h['facts'])}</ul>
  </section>

  <section class="wall" id="mornings">
    <div class="wall-pin"><div class="wall-track">
      <header class="sec-head wrap">
        <h2>{h['wall_title']}</h2>
        <p class="lede">{h['wall_lede']}</p>
      </header>
      <div class="cols wrap">{cols}</div>
    </div></div>
  </section>

  <section class="week split wrap" id="week">
    <div class="duo">
      {self.shot('schedule', h['week_alt_back'], cls='ph back')}
      {self.shot('shift', h['week_alt_front'], cls='ph front')}
    </div>
    <div class="split-copy">
      <h2>{h['week_title']}</h2>
      <p class="lede">{h['week_lede']}</p>
      <dl class="points">{points(h['week_points'])}</dl>
    </div>
  </section>

  <section class="games" id="unlock" aria-labelledby="games-h">
    <div class="games-pin">
      <div class="track">
        <header class="games-head">
          <span class="eyebrow">{PAD}{h['games_eyebrow']}</span>
          <h2 id="games-h">{h['game_title']}</h2>
          <p class="lede">{h['game_lede']}</p>
        </header>
        <ol class="gl" tabindex="0" aria-labelledby="games-h">{game_cards}</ol>
        <dl class="points games-notes glass">{points(h['game_points'])}</dl>
      </div>
      <div class="games-meter wrap" aria-hidden="true"><span class="gm-count"><b>01</b> / {len(games):02d}</span><span class="gm-bar"><i></i></span></div>
    </div>
  </section>

  <section class="crystals split flip wrap" id="crystals">
    <div class="duo">
      {self.shot('you', h['crystals_alt_back'], cls='ph back')}
      {self.shot('crystals', h['crystals_alt_front'], cls='ph front')}
    </div>
    <div class="split-copy">
      <h2>{h['crystals_title']}</h2>
      <p class="lede">{h['crystals_lede']}</p>
      <dl class="points">{points(h['crystals_points'])}</dl>
    </div>
  </section>

  <section class="pro-sec wrap" id="pro">
    <header class="sec-head center">
      <span class="eyebrow">{STAR}{h['pro_eyebrow']}</span>
      <h2>{h['pro_title']}</h2>
      <p class="lede">{h['pro_lede']}</p>
    </header>
    <div class="plans">
      <div class="plan free glass">
        <header><h3>{h['free_title']}</h3><span>{h['free_sub']}</span></header>
        <ul>{plan(h['free_items'], CHECK)}</ul>
      </div>
      <div class="plan paid">
        <header><h3>{h['paid_title']}</h3><span>{h['paid_sub']}</span></header>
        <ul>{plan(h['paid_items'], SPARK)}</ul>
        <p class="fine">{h['pro_fine']}</p>
      </div>
    </div>
  </section>

  <section class="gift wrap" id="gift">
    <div class="gift-card">{self.pass_card()}</div>
    <div class="gift-copy">
      <span class="eyebrow">{STAR}{h['gift_eyebrow']}</span>
      <h2>{h['gift_title']}</h2>
      <p class="lede">{h['gift_lede']}</p>
      <ul class="tiers">{tiers}</ul>
      <p class="fine">{h['gift_fine']}</p>
    </div>
  </section>

  <section class="around wrap" id="around">
    <h2>{h['around_title']}</h2>
    <dl class="rows">{around}</dl>
  </section>

  <section class="faq wrap" id="faq">
    <header class="sec-head center">
      <h2>{h['faq_title']}</h2>
      <p class="lede">{self.fill(h['faq_lede'])}</p>
    </header>
    <div class="faq-list">{faq}</div>
  </section>

  <section class="beta wrap" id="beta">
    <div class="beta-card glass">
      <div class="beta-copy">
        <h2>{h['beta_title']}</h2>
        <p class="lede">{h['beta_lede']}</p>
      </div>
      <form class="beta-form" id="beta-form" action="{BETA_FORM}" method="post" data-sending="{attr(h['beta_sending'])}" data-fail="{attr(h['beta_fail'])}">
        <input type="hidden" name="_subject" value="Snoozly beta sign-up">
        <p class="hp" aria-hidden="true"><input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></p>
        <label for="beta-name">{h['beta_name']}</label>
        <input id="beta-name" name="name" type="text" autocomplete="name" maxlength="80" required>
        <label for="beta-email">{h['beta_email']}</label>
        <input id="beta-email" name="email" type="email" autocomplete="email" inputmode="email" maxlength="200" required>
        <button class="btn btn-lav" type="submit"><span>{h['beta_button']}</span></button>
        <p class="beta-msg" role="alert"></p>
        <p class="fine">{self.fill(h['beta_fine'])}</p>
      </form>
      <div class="beta-done" id="beta-done" tabindex="-1" hidden><img src="{self.asset('img/creature.svg')}" alt="" width="96" height="96"><h3>{h['beta_done_title']}</h3><p>{h['beta_done_text']}</p></div>
    </div>
  </section>
</main>

{self.foot(['core.js', 'home.js'])}'''
        return self.head(m['home_title'], m['home_description']) + '\n' + body

    # ---------- documents ----------
    def doc_hero(self, kind, title, lede, dated):
        c = self.t['common']
        note = ''
        if dated and self.code != 'en':
            note = '<p class="legal-note">%s</p>' % self.fill(c['legal_note'])
        up = '<p class="up">%s</p>' % c['updated'] if dated else ''
        return f'''<main id="main" class="doc doc-{kind}">
  <header class="doc-hero read">
    <a class="back" href="index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg><span>{c['back']}</span></a>
    <h1>{title}</h1>
    <p class="lede">{lede}</p>
    {up}{note}
  </header>'''

    def legal(self, kind):
        d, c = self.t[kind], self.t['common']
        toc = ''.join('<li><a href="#s%d">%s</a></li>' % (i + 1, s['h']) for i, s in enumerate(d['sections']))
        secs = []
        for i, s in enumerate(d['sections']):
            parts = ['<h2>%s</h2>' % s['h']]
            parts += ['<p>%s</p>' % self.fill(p) for p in s.get('p', [])]
            if s.get('ul'):
                parts.append('<ul>%s</ul>' % ''.join('<li>%s</li>' % li for li in s['ul']))
            parts += ['<p>%s</p>' % self.fill(p) for p in s.get('p2', [])]
            secs.append('<section id="s%d">%s</section>' % (i + 1, ''.join(parts)))
        m = self.t['meta']
        body = f'''<body data-page="{kind}" data-lang="{self.code}">
{self.bar()}

{self.doc_hero(kind, d['title'], d['lede'], True)}
  <div class="doc-body read">
    <nav class="toc glass" aria-label="{attr(c['on_this_page'])}"><p>{c['on_this_page']}</p><ol>{toc}</ol></nav>
    <article class="prose">{''.join(secs)}</article>
  </div>
</main>

{self.foot(['core.js', 'doc.js'])}'''
        return self.head(m[kind + '_title'], m[kind + '_description']) + '\n' + body

    def support(self):
        d, m = self.t['support'], self.t['meta']
        jump = ''.join('<li><a href="#f%d">%s</a></li>' % (i + 1, f['q']) for i, f in enumerate(d['fixes']))
        fixes = ''.join('<section class="fix glass" id="f%d"><h2>%s</h2><ol>%s</ol></section>'
                        % (i + 1, f['q'], ''.join('<li><span>%s</span></li>' % s for s in f['steps'])) for i, f in enumerate(d['fixes']))
        body = f'''<body data-page="support" data-lang="{self.code}">
{self.bar()}

{self.doc_hero('support', d['title'], d['lede'], False)}
  <div class="doc-body read">
    <nav class="jump" aria-label="{attr(d['topics'])}"><ul>{jump}</ul></nav>
    <div class="fixes">{fixes}</div>
    <div class="more"><a class="btn btn-glass glass" href="index.html#faq">{d['more_faq']}</a><a class="btn btn-glass glass" href="privacy.html">{d['more_privacy']}</a><a class="btn btn-glass glass" href="terms.html">{d['more_terms']}</a></div>
  </div>
</main>

{self.foot(['core.js', 'doc.js'])}'''
        return self.head(m['support_title'], m['support_description']) + '\n' + body

    def pass_card(self):
        """The invite card from the app: the Moonstone finish, good for 30 days of Pro."""
        d = self.t['invite']
        return f'''<div class="rc-float"><div class="rcard" id="rcard"><div class="rc-face">
            <div class="rc-mid"><p class="rc-brand"><i><img src="{self.asset('img/creature.svg')}" alt="" width="44" height="44"></i>Snoozly</p><p class="rc-pill">{d['card_label']}</p></div>
            <p class="rc-foot"><span>{d['card_finish']}</span><span>{d['card_tag']}</span></p>
            <i class="rc-holo" aria-hidden="true"></i><i class="rc-glare" aria-hidden="true"></i>
          </div></div></div>'''

    # ---------- invite (a friend's shared link) ----------
    def invite(self):
        d, m = self.t['invite'], self.t['meta']
        def both(key):
            return '<span class="if-code">%s</span><span class="if-none">%s</span>' % (d[key + '_code'], d[key + '_none'])
        steps = ''.join('<li class="glass"><span class="inv-n" aria-hidden="true">%d</span><h3>%s</h3><p>%s</p></li>' % (i + 1, s['title'], s['text'])
                        for i, s in enumerate(d['steps']))
        perks = ''.join('<li>%s<div><b>%s</b><span>%s</span></div></li>' % (SPARK, i['title'], i['text']) for i in self.t['home']['paid_items'])
        copy_icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>'
        body = f'''<body data-page="invite" data-lang="{self.code}" data-sub="invite/">
{self.bar()}

<main id="main" class="inv">
  <section class="inv-hero wrap">
    <div class="inv-copy">
      <span class="eyebrow">{STAR}{d['eyebrow']}</span>
      <h1>{both('title')}</h1>
      <p class="lede">{both('lede')}</p>
      <div class="inv-acts">
        {self.badge()}
        <a class="btn btn-glass glass" id="inv-open" href="snoozly://invite" hidden>{d['open']}</a>
      </div>
    </div>
    <div class="inv-stage">
      {self.pass_card()}
      <div class="inv-code if-code"><p>{d['code_label']}</p><p class="tiles" id="inv-code" translate="no" aria-hidden="true"></p><span class="sr" id="inv-code-sr" data-label="{attr(d['code_sr'])}"></span></div>
      <button class="btn btn-lav if-code" id="inv-copy" type="button" data-done="{attr(d['copied'])}" data-fail="{attr(d['copy_failed'])}">{copy_icon}<span>{d['copy']}</span></button>
      <p class="inv-ask if-none">{d['ask']}</p>
      <p class="inv-msg" id="inv-live" role="status" aria-live="polite"></p>
    </div>
  </section>

  <section class="inv-steps wrap">
    <h2>{d['steps_title']}</h2>
    <ol>{steps}</ol>
  </section>

  <section class="inv-pro wrap">
    <h2>{d['pro_title']}</h2>
    <div class="plan paid"><ul>{perks}</ul><p class="fine">{d['pro_fine']}</p></div>
  </section>
</main>

{self.foot(['core.js', 'invite.js'])}'''
        return self.head(m['invite_title'], m['invite_description']) + '\n' + body

    def render(self):
        if self.page == 'index.html':
            out = self.home()
        elif self.page == 'invite/index.html':
            out = self.invite()
        elif self.page == 'support.html':
            out = self.support()
        else:
            out = self.legal(self.page[:-5])
        if self.code in ('ja', 'zh-Hans'):
            out = phrase_headings(out)
        elif self.page == 'index.html':
            out = sentence_breaks(out)
        return out


def pretty(page):
    """The public path of a page: folders end in a slash instead of index.html."""
    return page[:-len('index.html')] if page.endswith('index.html') else page


def sentence_breaks(doc):
    """Two-sentence headlines ("Want back in? Play first.") read best with each sentence starting a
    line, instead of wherever balancing happens to break them ("Want back / in? Play first.")."""
    def heading(m):
        inner = re.sub(r'(?<=[.?!])(?<!\d[.?!])\s+(?=[^\s<])', '<br>', m.group(2))
        return m.group(1) + inner + m.group(3)
    return re.sub(r'(<h[23][^>]*>)(.*?)(</h[23]>)', heading, doc, flags=re.S)


def phrase_headings(doc):
    """Japanese and Chinese have no spaces, and Safari can't break at phrases on its own, so it
    splits words mid-way in big headings. Wrap each phrase (ending in 、。！？) so lines only
    break between phrases."""
    def wrap_text(text):
        parts = [p for p in re.split(r'(?<=[、。，！？：])', text) if p]
        return text if len(parts) < 2 else ''.join('<span class="seg">%s</span>' % p for p in parts)

    def heading(m):
        inner = re.sub(r'(?<=>)([^<]+)(?=<)', lambda t: wrap_text(t.group(1)), '>' + m.group(2) + '<')[1:-1]
        return m.group(1) + inner + m.group(3)
    return re.sub(r'(<h[123][^>]*>)(.*?)(</h[123]>)', heading, doc, flags=re.S)


def main():
    built = []
    for code, folder, lang, locale in LANGS:
        if not os.path.exists(os.path.join(ROOT, 'i18n', code + '.json')):
            print('skip', code, '(no i18n file)')
            continue
        os.makedirs(os.path.join(ROOT, folder or '.'), exist_ok=True)
        for page in PAGES + UNLISTED:
            out = os.path.join(ROOT, folder, page)
            os.makedirs(os.path.dirname(out), exist_ok=True)
            with open(out, 'w', encoding='utf-8') as f:
                f.write(Page(code, folder, lang, locale, page).render())
            built.append((folder, page))
    urls = []
    for folder, page in built:
        if page in UNLISTED:
            continue
        p = pretty(page)
        alts = ''.join('<xhtml:link rel="alternate" hreflang="%s" href="%s%s%s"/>' % (l[2], SITE, l[1], p) for l in LANGS)
        urls.append('<url><loc>%s%s%s</loc>%s</url>' % (SITE, folder, p, alts))
    with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8') as f:
        f.write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n%s\n</urlset>\n' % '\n'.join(urls))
    print('built %d pages' % len(built))


if __name__ == '__main__':
    main()
