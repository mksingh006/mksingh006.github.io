"""Build the AD Capital static site into ../public.

Usage:  python site-src/build.py

Edit the partials (shared header/footer), the page bodies in pages/, or the data below,
then run this script. It rewrites every page's index.html, 404.html and sitemap.xml.
It never touches CNAME, robots.txt, posters.json, posters/ or the assets/ folder.
"""
import datetime, html, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT.parent / "public"
SITE = "https://www.adcapital.in"
TODAY = datetime.date.today().isoformat()
VERSION = TODAY.replace("-", "")  # cache-buster for CSS/JS

# Paste the form action URL from Brevo (Contacts > Forms > your form > Share > HTML code:
# the action="https://....sibforms.com/serve/...." value), then rebuild.
BREVO_FORM_URL = "https://REPLACE_WITH_BREVO_FORM_URL"

NAV = [("/about-mk-singh/", "About"), ("/services/", "Services"), ("/nfo/", "New Offers"),
       ("/sip-calculator/", "SIP Calculator"), ("/retirement-calculator/", "Retirement"), ("/contact/", "Contact")]

# slug -> (title <=60, meta description <=155, og title, json-ld?, extra body attrs)
PAGES = {
    "home": ("AD Capital: Mutual Fund & SIF Distributor in Ghaziabad",
             "Goal-based mutual fund, SIF, NPS and GIFT City investing for families in Ghaziabad and Delhi NCR, guided by M K Singh. AMFI ARN-126536.",
             "AD Capital | Goal-based mutual fund investing", True, ""),
    "about-mk-singh": ("M K Singh, Founder of AD Capital | ARN-126536",
             "M K Singh has 20+ years in Indian markets and has served 350+ families. AMFI-registered Mutual Fund & SIF Distributor, ARN-126536, Ghaziabad.",
             "About M K Singh, founder of AD Capital", True, ""),
    "services": ("Mutual Funds, SIF, NPS & GIFT City Funds | AD Capital",
             "Goal-based planning, mutual funds and SIPs, ELSS tax saving, SIFs and PMS, NPS and GIFT City funds from AD Capital, AMFI ARN-126536.",
             "Services: mutual funds, SIF, NPS and GIFT City funds", False, ""),
    "nfo": ("New Fund Offers (NFOs) Open Now | AD Capital",
             "Mutual fund and SIF new fund offers open now, with AMC-approved details. Ask AD Capital whether an NFO fits your portfolio before you invest.",
             "New fund offers open now | AD Capital", False, ""),
    "sip-calculator": ("SIP Calculator: Monthly, Step-up & Lump Sum | AD Capital",
             "Free SIP calculator: see what a monthly SIP, a yearly step-up or a lump sum could grow to, and the monthly SIP your goal needs. Results in lakh and crore.",
             "SIP calculator | AD Capital", False, ""),
    "retirement-calculator": ("Retirement Calculator: SIP & SWP Planner | AD Capital",
             "Free retirement calculator: find the corpus you need, the monthly SIP to build it, and how long SWP withdrawals will last, adjusted for inflation.",
             "Retirement calculator | AD Capital", False, ""),
    "contact": ("Contact AD Capital, Ghaziabad | Call +91 92666 62692",
             "Call, WhatsApp or email AD Capital in Raj Nagar Extension, Ghaziabad, or request a call back. M K Singh replies within one working day.",
             "Contact AD Capital", False, ' data-autopop="off"'),
    "404": ("Page not found | AD Capital",
             "The page you were looking for could not be found. Explore AD Capital's services, calculators and new fund offers.",
             "Page not found | AD Capital", False, ' data-autopop="off"'),
}

ICONS = {
    "plan": '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    "mf": '<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 4"/>',
    "sif": '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    "gift": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    "nps": '<path d="M12 21s-7-4-7-10a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 6-7 10-7 10z"/>',
    "tax": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
}
SERVICES = [
    ("plan", "Goal-based financial planning", "A written roadmap for education, home, retirement, tax and estate — reviewed every year.", "For every investor", "Goal-based financial plan"),
    ("mf", "Mutual funds & SIPs", "Equity, debt, hybrid and index funds across leading AMCs, chosen for your goal and horizon.", "SIP from ₹500/month", "Starting a SIP"),
    ("tax", "Tax saving with ELSS", "Save tax under Section 80C (old regime) with the shortest lock-in of 3 years.", "Lock-in 3 years", "Tax saving (ELSS)"),
    ("sif", "Specialised Investment Funds", "SEBI's newer category between mutual funds and PMS, with long-short and other advanced strategies. PMS also available.", "Min. ₹10 lakh per PAN", "SIF / PMS (₹10 lakh+)"),
    ("nps", "NPS & retirement income", "Retirement corpus building with NPS, plus SWP plans that turn savings into a monthly pension.", "Additional ₹50,000 deduction under 80CCD(1B)", "Retirement planning / NPS"),
    ("gift", "GIFT City funds", "Global diversification through funds domiciled at India's international financial centre.", "For eligible investors", "GIFT City funds"),
]
FAQ = [
    ("Is my money safe with a distributor?", "Your investment goes directly from your bank account to the mutual fund house. Units are held in your name and you get statements from the registrar (CAMS / KFintech). We never handle your money."),
    ("What is the difference between regular and direct plans?", "Direct plans have no distributor commission and a lower expense ratio. Regular plans, offered through us, include a commission that pays for ongoing service: goal planning, reviews, paperwork and guidance during market falls."),
    ("How much do I need to start?", "Most mutual fund SIPs start at ₹500 a month. SIFs need ₹10 lakh at PAN level, and PMS needs ₹50 lakh."),
    ("Can I stop or pause my SIP?", "Yes. SIPs can be paused, stopped or modified at any time, and open-ended funds can be redeemed on any business day, subject to exit loads and lock-ins such as ELSS."),
    ("What documents do I need?", "PAN, Aadhaar, a cancelled cheque or bank statement, and a mobile number and email linked to your KYC. The process is paperless."),
]
STEPS = [
    ("Understand you", "Income, family, existing investments, insurance and risk comfort."),
    ("Map your goals", "Each goal gets a target amount, a date and a monthly number."),
    ("Invest with discipline", "SIPs and lump sums in suitable schemes, fully paperless KYC."),
    ("Review every year", "Rebalance, step up SIPs and track progress against each goal."),
]

ADDRESS = {"@type": "PostalAddress", "streetAddress": "Windsor Paradise-2, Raj Nagar Extension",
           "addressLocality": "Ghaziabad", "addressRegion": "Uttar Pradesh", "addressCountry": "IN"}
ARN = {"@type": "PropertyValue", "propertyID": "AMFI ARN", "value": "ARN-126536"}
JSONLD = {
    "@context": "https://schema.org",
    "@graph": [
        {"@type": "FinancialService", "@id": SITE + "/#business", "name": "AD Capital", "url": SITE + "/",
         "logo": SITE + "/adcapital-logo.png", "image": SITE + "/adcapital-logo.png",
         "description": "AMFI-registered Mutual Fund & SIF Distributor (ARN-126536) offering goal-based investing in mutual funds, SIFs, NPS, PMS and GIFT City funds.",
         "telephone": "+919266662692", "email": "mksingh@adcapital.in", "address": ADDRESS,
         "areaServed": ["Ghaziabad", "Delhi NCR", "India"], "identifier": ARN,
         "founder": {"@id": SITE + "/about-mk-singh/#person"},
         "sameAs": ["https://www.facebook.com/share/1EEidMenoe/"]},
        {"@type": "Person", "@id": SITE + "/about-mk-singh/#person", "name": "M K Singh", "alternateName": "MK Singh",
         "jobTitle": "Founder, AMFI-registered Mutual Fund & SIF Distributor", "url": SITE + "/about-mk-singh/",
         "worksFor": {"@id": SITE + "/#business"}, "telephone": "+919266662692", "email": "mksingh@adcapital.in",
         "address": ADDRESS, "identifier": ARN,
         "knowsAbout": ["Mutual funds", "Specialised Investment Funds", "NPS", "Retirement planning", "Goal-based financial planning"]},
    ],
}

CALC = """<section class="band" id="calculators"><div class="wrap">
  <div class="tabs" role="tablist" id="tabs" data-calcs="{keys}"></div>
  <div class="calc">
    <div id="inputs"></div>
    <div class="result">
      <div class="rlabel" id="rLabel"></div>
      <div class="big" id="rBig"></div>
      <div class="kv" id="rKv"></div>
      <div class="fig"><svg id="chart" aria-label="Year-by-year growth chart"></svg></div>
      <div class="legend"><span><i style="background:var(--line)"></i>Amount invested</span><span><i style="background:var(--v)"></i>Estimated value</span></div>
      <p class="note" id="rNote"></p>
      <button class="btn ghost" style="align-self:flex-start;margin-top:6px" data-interest="Calculator follow-up">Discuss this plan with M K Singh</button>
    </div>
  </div>
  <p class="note">Calculators are illustrative and assume a constant rate of return; actual returns vary and are not guaranteed. Past performance may or may not be sustained in future.</p>
</div></section>"""

CTA = """<section class="band ctaband"><div class="wrap">
  <h2>Every great portfolio starts with one conversation</h2>
  <p class="lede">Share a few details and M K Singh will call you within one working day. No obligation, no spam.</p>
  <div class="cta" style="justify-content:center;margin:0"><a class="btn gold" href="/contact/">Request a call back</a><a class="btn ghost" style="color:#fff;border-color:#fff" href="https://wa.me/919266662692?text=Hello%20AD%20Capital%2C%20I%20would%20like%20to%20discuss%20my%20investments." target="_blank" rel="noopener">Chat on WhatsApp</a></div>
</div></section>"""


def esc(s):
    return html.escape(s, quote=True)


def services_grid():
    cards = "".join(
        f'<div class="svc"><i><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[k]}</svg></i><h3>{esc(t)}</h3><p>{esc(d)}</p>'
        f'<div class="min">{esc(m)}</div><a href="/contact/?topic={esc(topic).replace(" ", "%20")}">Talk to us →</a></div>\n'
        for k, t, d, m, topic in SERVICES)
    return f'<div class="grid3">\n{cards}</div>'


def faq():
    return '<div style="margin-top:20px">\n' + "".join(
        f'<details class="q"><summary>{esc(q)}</summary><p>{esc(a)}</p></details>\n' for q, a in FAQ) + "</div>"


def steps():
    return '<div class="steps4">\n' + "".join(
        f'<div><span><h3>{esc(h)}</h3><p>{esc(p)}</p></span></div>\n' for h, p in STEPS) + "</div>"


def path_of(slug):
    return "/" if slug == "home" else ("/404.html" if slug == "404" else f"/{slug}/")


def build():
    part = lambda n: (ROOT / "partials" / n).read_text(encoding="utf-8")
    head_t, header_t, footer_t = part("head.html"), part("header.html"), part("footer.html")
    problems = []
    for slug, (title, desc, og_title, ld, body_attrs) in PAGES.items():
        if len(title) > 60: problems.append(f"{slug}: title is {len(title)} chars")
        if len(desc) > 155: problems.append(f"{slug}: description is {len(desc)} chars")
        path = path_of(slug)
        url = SITE + path
        is404 = slug == "404"
        head = (head_t.replace("{{title}}", esc(title)).replace("{{description}}", esc(desc))
                .replace("{{og_title}}", esc(og_title)).replace("{{url}}", url if not is404 else SITE + "/")
                .replace("{{canonical}}", "" if is404 else f'<link rel="canonical" href="{url}">\n')
                .replace("{{robots}}", '<meta name="robots" content="noindex">\n' if is404 else "")
                .replace("{{jsonld}}", ('<script type="application/ld+json">\n' + json.dumps(JSONLD, ensure_ascii=False, indent=1)
                                        .replace("</", "<\\/") + "\n</script>\n") if ld else "")
                .replace("{{version}}", VERSION))
        nav = "".join(f'<a href="{h}"{" aria-current=\"page\"" if h == path else ""}>{t}</a>' for h, t in NAV)
        body = (ROOT / "pages" / f"{slug}.html").read_text(encoding="utf-8")
        body = re.sub(r"\{\{calculator:([a-z ]+)\}\}", lambda m: CALC.replace("{keys}", m.group(1)), body)
        body = (body.replace("{{services_grid}}", services_grid()).replace("{{faq}}", faq())
                .replace("{{steps}}", steps()).replace("{{cta}}", CTA))
        page = (head + f'<body data-page="{slug}"{body_attrs}>\n' + header_t.replace("{{navlinks}}", nav)
                + '<main id="main">\n' + body + "</main>\n\n"
                + footer_t.replace("{{brevo_url}}", esc(BREVO_FORM_URL)).replace("{{version}}", VERSION))
        if "{{" in page: problems.append(f"{slug}: unfilled placeholder {re.search(r'{{[^}]*}}', page).group(0)}")
        if page.count("<h1") != 1: problems.append(f"{slug}: {page.count('<h1')} h1 elements")
        dest = OUT / ("404.html" if is404 else ("index.html" if slug == "home" else f"{slug}/index.html"))
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(page, encoding="utf-8", newline="\n")
        print(f"wrote {dest.relative_to(OUT)}  title={len(title)}  desc={len(desc)}")
    urls = "".join(f"  <url><loc>{SITE}{path_of(s)}</loc><lastmod>{TODAY}</lastmod></url>\n" for s in PAGES if s != "404")
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
                                     + urls + "</urlset>\n", encoding="utf-8", newline="\n")
    print("wrote sitemap.xml")
    if problems:
        print("PROBLEMS:\n  " + "\n  ".join(problems)); sys.exit(1)


if __name__ == "__main__":
    build()
