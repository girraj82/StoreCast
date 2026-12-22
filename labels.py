import json, re, zipfile, csv, io
from pathlib import Path
data=json.loads(Path('sales.js').read_text(encoding='utf8').split('=',1)[1])
stores="""Adygea · MEGA
Balashikha · October Kinomir
Volzhsky · Volga Mall
Vologda · Marmalade
Voronezh · 13 Plekhanovskaya St
Voronezh · Maksimir
Zhukovsky · Chkalov St
CHS Online Store
Kazan · Park House II
Kaluga · 21st Century
Kolomna · Rio
Krasnoyarsk · June
Kursk · Pushkinsky
Moscow · Afimall
Moscow · C21
Moscow · Budyonovsky K7
Moscow · Atrium
Moscow · Areal, Belyayevo
Moscow · MEGA Teply Stan II
Moscow · Semyonovsky
Nizhny Novgorod · Rio
Nizhny Novgorod · Fantastika
Novosibirsk · Gallery
Novosibirsk · MEGA
Omsk · MEGA
Rostov-on-Don · Horizon
Rostov-on-Don · MEGA
St Petersburg · Nevsky Centre
Samara · Melody
Samara · Park House
Sergiyev Posad · 7Ya
Surgut · City Mall
Tomsk · Emerald City
Tyumen · Crystal
Tyumen · Goodwin
Ufa · Central
Ufa · Family 2
1C Online · Digital Warehouse
Chekhov · Carnival
Yakutsk · 56 Ordzhonikidze St
Yakutsk · Central
Yaroslavl · Altair""".splitlines()
ids=[2,3,4,5,6,7,10,12,14,15,16,18,19,21,22,24,25,26,28,31,34,35,36,37,38,39,41,42,44,45,46,47,48,49,50,52,53,55,56,57,58,59]
raw=zipfile.ZipFile('deep.zip').read('items.csv').decode('utf-8-sig')
items={int(r['item_id']):' '.join(r['item_name'].split()) for r in csv.DictReader(io.StringIO(raw))}
items.update({20949:'1C Interest white shopping bag (34 × 42 cm, 45 μm)',486:'1C Accounting 8 · Training Edition, 8th edition',5675:'Artplays protective thumb grips for PS4',17717:'1C Online account credit',11373:'Boxberry pickup point delivery',9355:'Minecraft mystery keychain · Series 1'})
labels={'shops':dict(zip(ids,stores,strict=True)),'items':{i:items[i] for i,_ in data['items']}}
for k in labels:
    assert all(labels[k][i] and not re.search('[\u0400-\u04ff]', labels[k][i]) for i,_ in data[k])
Path('labels.js').write_text('const english='+json.dumps(labels,ensure_ascii=False),encoding='utf8')
