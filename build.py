#!/usr/bin/env python3
"""Assemble the preview: src/pages/*.html + shared partials -> site root.
Run: python3 build.py   then serve the folder (python3 -m http.server 4321)."""
import re, pathlib

ROOT = pathlib.Path(__file__).parent
SRC = ROOT / "src" / "pages"

PHONE, PHONE_T, MAIL = "+91 84483 20067", "+918448320067", "info@hodophiletravels.com"
WA = "https://wa.me/918448320067"

ARR = '<svg class="arr" width="16" height="10" viewBox="0 0 16 10" fill="none"><path d="M0 5h14M10 1l4 4-4 4" stroke="currentColor" stroke-width="1.4"/></svg>'
SEARCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="1.8"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
HEART = '<svg width="22" height="22" viewBox="0 0 24 24" fill="rgba(0,0,0,.25)"><path d="M12 20s-7-4.4-9.3-8.6C1.2 8.5 3 5 6.4 5c2 0 3.3 1.1 4.1 2.3h3C14.3 6.1 15.6 5 17.6 5 21 5 22.8 8.5 21.3 11.4 19 15.6 12 20 12 20z" stroke="#fff" stroke-width="1.6"/></svg>'

def head(title, desc):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#1F3A34">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231F3A34'/%3E%3Ctext x='50%25' y='50%25' dy='.36em' text-anchor='middle' font-family='Figtree,Arial' font-weight='700' font-size='42' fill='%23F5F0E8'%3Eh%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="/assets/css/tokens.css">
<link rel="stylesheet" href="/assets/css/site.css">
</head>'''

def wordmark(cls=""):
    return f'<a href="{{HOME}}" class="wordmark {cls}" aria-label="hodophile home">hodophile<span class="dot"></span></a>'

def nav(home, light=False, solid=False, current=""):
    def a(href, label, key):
        cur = ' aria-current="page"' if key == current else ""
        return f'<a href="{href}"{cur}>{label}</a>'
    cls = "nav" + (" nav--light" if light else "")
    data = ' data-solid="1"' if solid else ""
    links = (a("/mice/", "MICE &amp; Events", "mice") + a(f"{home}#services", "Business Travel", "biz")
             + a("/tours/japan/", "Journeys", "tours") + a("/visa/", "Visas", "visa"))
    return f'''<header class="{cls}"{data}>
  <div class="wrap nav__in">
    <nav class="nav__links nav__left" aria-label="Main">{links}</nav>
    {wordmark().replace("{HOME}", home)}
    <div class="nav__right">
      <a class="nav__phone" href="tel:{PHONE_T}">{PHONE}</a>
      <a class="btn btn--brass btn--sm" href="/mice/#enquire" data-magnetic>Plan an event</a>
      <button class="nav__burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
    </div>
  </div>
</header>
<div class="mmenu" aria-hidden="true">
  <a class="big" href="{home}">Home</a>
  <a class="big" href="/mice/">MICE &amp; Events</a>
  <a class="big" href="{home}#services">Business Travel</a>
  <a class="big" href="/tours/japan/">Journeys</a>
  <a class="big" href="/visa/">Visas</a>
  <div class="meta"><a href="tel:{PHONE_T}">{PHONE}</a><a href="mailto:{MAIL}">{MAIL}</a><span>Bhikaji Cama Place, New Delhi</span></div>
</div>'''

def enquire(title="Tell us where you&rsquo;re <em>headed.</em>", service=""):
    opts = ["MICE &amp; Events", "Business Travel", "Group Tour", "Visa Assistance"]
    o = "".join(f'<option{" selected" if x == service else ""}>{x}</option>' for x in opts)
    return f'''<section class="section" id="enquire">
  <div class="wrap grid-2">
    <div>
      <span class="eyebrow" data-reveal>Plan with us</span>
      <h2 class="h1" style="margin:20px 0 28px" data-split>{title}</h2>
      <p data-reveal style="max-width:40ch">Share a few details and a travel specialist will get back to you within 24 hours. Prefer to talk? We are a call or a message away.</p>
      <div data-reveal style="margin-top:48px;display:grid;gap:18px;max-width:420px">
        <hr class="divider">
        <a href="tel:{PHONE_T}" style="display:flex;justify-content:space-between"><span class="muted small">Call</span><span>{PHONE}</span></a><hr class="divider">
        <a href="{WA}" style="display:flex;justify-content:space-between"><span class="muted small">WhatsApp</span><span>Message us {ARR}</span></a><hr class="divider">
        <a href="mailto:{MAIL}" style="display:flex;justify-content:space-between"><span class="muted small">Email</span><span>{MAIL}</span></a><hr class="divider">
        <div style="display:flex;justify-content:space-between;gap:24px"><span class="muted small">Visit</span><span style="text-align:right">329, Ansal Chambers 2<br>Bhikaji Cama Place, New Delhi</span></div>
      </div>
    </div>
    <div data-form-wrap data-reveal>
      <form class="form" data-form>
        <div class="field"><label for="f-name">Your name</label><input id="f-name" required placeholder="Full name"></div>
        <div class="field"><label for="f-co">Company</label><input id="f-co" placeholder="Organisation"></div>
        <div class="field"><label for="f-mail">Work email</label><input id="f-mail" type="email" required placeholder="you@company.com"></div>
        <div class="field"><label for="f-ph">Phone</label><input id="f-ph" type="tel" required placeholder="+91"></div>
        <div class="field"><label for="f-svc">I need help with</label><select id="f-svc">{o}</select></div>
        <div class="field"><label for="f-size">Group size</label><select id="f-size"><option>Just me</option><option>2 to 10</option><option>10 to 50</option><option>50 to 200</option><option>200+</option></select></div>
        <div class="field field--full"><label for="f-msg">Tell us more</label><textarea id="f-msg" placeholder="Destination, dates, anything we should know"></textarea></div>
        <div class="field--full" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
          <span class="small muted">We reply within 24 hours, every day.</span>
          <button class="btn btn--forest" data-magnetic>Send enquiry {ARR}</button>
        </div>
      </form>
      <div class="form-done">
        <span class="num">Thank you</span>
        <h3 class="h2" style="margin:16px 0">Your enquiry is with us.</h3>
        <p>A specialist will be in touch within 24 hours. For anything urgent, call {PHONE}.</p>
      </div>
    </div>
  </div>
</section>'''

def footer(home):
    return f'''<footer class="footer">
  <div class="wrap">
    <div class="footer__top">
      <div>
        {wordmark().replace("{HOME}", home)}
        <p style="margin-top:20px;max-width:34ch">Business travel, MICE and journeys for teams across India. Planned with care in New Delhi since day one.</p>
        <form class="footer__news" onsubmit="event.preventDefault();this.querySelector('button').textContent='Subscribed'"><input type="email" placeholder="Travel notes, once a month" aria-label="Email"><button>Subscribe</button></form>
      </div>
      <div><h5>Services</h5><ul><li><a href="/mice/">MICE &amp; Events</a></li><li><a href="{home}#services">Business Travel</a></li><li><a href="/tours/japan/">Journeys</a></li><li><a href="/visa/">Visa Assistance</a></li><li><a href="{home}#services">Flights &amp; Hotels</a></li></ul></div>
      <div><h5>Visas</h5><ul><li><a href="/visa/">United States</a></li><li><a href="/visa/">United Kingdom</a></li><li><a href="/visa/">Schengen</a></li><li><a href="/visa/">Japan</a></li><li><a href="/visa/">Australia</a></li></ul></div>
      <div><h5>Visit us</h5><p>329, 3rd floor, Ansal Chambers 2<br>Bhikaji Cama Place<br>New Delhi 110066</p><p style="margin-top:16px"><a href="tel:{PHONE_T}">{PHONE}</a><br><a href="mailto:{MAIL}">{MAIL}</a><br>Mon to Sun, 10am to 7pm</p></div>
    </div>
    <div class="footer__giant" aria-hidden="true">hodophile</div>
    <div class="footer__base"><span>&copy; <span data-year>2026</span> Hodophile Travels Pvt. Ltd. &middot; IATA &middot; TAAI &middot; ADTOI &middot; IATO</span><span><a href="#">Privacy</a> &nbsp;&middot;&nbsp; <a href="#">Terms</a> &nbsp;&middot;&nbsp; <a href="#">Cookies</a></span></div>
  </div>
</footer>'''

def ribbon(cur):
    items = [("A", "/a/"), ("B", "/b/"), ("C", "/c/")]
    links = "".join(f'<a href="{h}" class="{"is-on" if k == cur else ""}">{k}</a>' for k, h in items)
    return f'<div class="ribbon"><span>Preview</span><a href="/">All</a>{links}</div>'

SCRIPTS = '''<a class="wa-float" href="''' + WA + '''"><span class="pulse"></span>Chat with us</a>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
<script src="https://unpkg.com/lenis@1.1.13/dist/lenis.min.js"></script>
<script src="/assets/js/site.js"></script>
<script src="/assets/js/ambient.js"></script>'''

def attrs(s):
    return dict(re.findall(r'(\w+)="([^"]*)"', s or ""))

def render(text):
    def sub(m):
        kind, a = m.group(1), attrs(m.group(2))
        home = a.get("home", "/a/")
        if kind == "HEAD": return head(a["title"], a.get("desc", ""))
        if kind == "NAV": return nav(home, a.get("light") == "1", a.get("solid") == "1", a.get("current", ""))
        if kind == "ENQUIRE": return enquire(a.get("title", "Tell us where you&rsquo;re <em>headed.</em>"), a.get("service", ""))
        if kind == "FOOTER": return footer(home)
        if kind == "RIBBON": return ribbon(a.get("cur", ""))
        if kind == "SCRIPTS": return SCRIPTS
        return m.group(0)
    text = re.sub(r'<!--(HEAD|NAV|ENQUIRE|FOOTER|RIBBON|SCRIPTS)\s*(.*?)-->', sub, text, flags=re.S)
    return text.replace("{ARR}", ARR).replace("{SEARCH}", SEARCH).replace("{HEART}", HEART).replace("{WA}", WA).replace("{PHONE}", PHONE).replace("{PHONE_T}", PHONE_T)

for src in sorted(SRC.rglob("*.html")):
    rel = src.relative_to(SRC)
    out = ROOT / rel
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(render(src.read_text()))
    print("built", rel)
