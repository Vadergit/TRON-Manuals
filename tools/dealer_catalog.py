"""Refresh public TRON listings. Run from repo root with requests and beautifulsoup4."""
import json, re, time
from pathlib import Path
from datetime import date
from urllib.parse import urlsplit
import requests
from bs4 import BeautifulSoup

root = Path("elite")
codes = sorted(set(re.findall(r'TR\d{3}-\d{3}', ''.join((root / (f+'.js')).read_text() for f in ['refs','articles','repair','intro','flight']))))
out = root / 'dealer-stock.js'
catalog = {}
def get(url):
    time.sleep(.6)
    r = requests.get(url, timeout=16)
    r.raise_for_status()
    return r

def swiss():
    products = {}
    base = 'https://www.modellsport.ch/'
    def parse(url):
        page = BeautifulSoup(get(url).content, "html.parser")
        for tag in page.find_all(string=re.compile(r'Artikelnummer:\s*TR')):
            code = tag.split(':')[-1].strip()
            a = tag.parent.find_next_sibling('div', class_='picture')
            if code in codes and a and a.a and a.a['href'].startswith(base):
                products[code] = urlsplit(a.a['href']).path
        return page
    for name in ['Rotorkopf','Chassis','Antrieb','Heckrotor','Hauben']:
        parse(base+'Hubschrauber/Ersatzteile/Tron-Ersatzteile/Tron-7-0-Elite/Tron-7-0-Elite-'+name+'/')
    print('CH categories',len(products),flush=True)
    absent = []
    for code in codes:
        if code in products: continue
        page = parse(base+'index.php?cl=search&searchparam='+code)
        if code not in products and page.select_one('h1') and page.h1.get_text(strip=True).startswith('0 Treffer'):
            absent.append(code)
    return products, absent

def shopify(domain, collection):
    products = {}
    for i in range(1,8):
        items = get('https://'+domain+'/collections/'+collection+'/products.json?limit=250&page='+str(i)).json()['products']
        for item in items:
            for v in item['variants']:
                match = re.search(r'(?<![A-Z0-9])TR\d{3}-\d{3}(?![A-Z0-9])',(v['sku'] or '').upper())
                if match and match[0] in codes:
                    products[match[0]] = '/products/'+item['handle']
        if len(items)<250: break
    return products, []

def german():
    products = {}
    site = 'https://rchelicopterservice.de/'
    maps = re.findall(r'<loc>(https://rchelicopterservice[.]de/product-sitemap[0-9]*[.]xml)</loc>',get(site+'sitemap_index.xml').text)
    for url in maps:
        for path in re.findall(r'<loc>https://rchelicopterservice[.]de(/produkt/[^<]+)</loc>',get(url).text):
            match = re.search(r'-(tr[0-9]{3}-[0-9]{3})/$',path)
            if match and match[1].upper() in codes:
                products[match[1].upper()] = path
    return products, []

for key, fn in [('rc',german),('bk',lambda: shopify('www.bkhobbies.com','tron-7-0-elite-parts')),('hd',lambda:shopify('www.helidirect.com','tron-helicopters-parts')),('ch',swiss)]:
    try:
        links, missing = fn()
        print(key,len(links),missing,flush=True)
        if links: catalog[key]=dict(links=links,missing=missing)
    except Exception as e:
        print(key, e)
if 'ch' not in catalog: raise RuntimeError('Swiss catalogue unavailable')
out.write_text('window.TronListings = '+json.dumps(dict(date=str(date.today()),shops=catalog),indent=2)+';\n')
