import json,re,unicodedata,sys
from wordfreq import zipf_frequency as zf
def norm(s):
    s=unicodedata.normalize('NFD',s.lower().replace('ø','o').replace('ı','i').replace('ł','l'))
    s=''.join(c for c in s if not unicodedata.combining(c)).replace('&',' and ')
    s=re.sub(r"['’.]",'',s); s=re.sub(r'[^a-z0-9]+',' ',s).strip()
    return re.sub(r'^(the|a|an) (?=.)','',s)
P=[]
def add(cat,q,tiers,decoy='',exact=False):
    tiers=[list(t) for t in tiers]
    if not tiers[4]:                       # every prompt needs a motherlode: promote its rarest answer
        for i in(3,2,1):
            if tiers[i]: tiers[4]=[tiers[i].pop()]; break
    P.append(dict(c=cat,q=q,t=[','.join(t) for t in tiers],**({'d':decoy} if decoy else {}),**({'x':1} if exact else {})))
SM={'of','and','the','in','to','a','for','vs','en','de','du'}
CASE={'mrbeast':'MrBeast','mcflurry':'McFlurry','mccrispy':'McCrispy','mcchicken':'McChicken','mcwrap':'McWrap','mcspicy':'McSpicy','dantdm':'DanTDM','ishowspeed':'IShowSpeed','lazarbeam':'LazarBeam','pewdiepie':'PewDiePie','xqc':'xQc','lebron james':'LeBron James','mcdonalds':"McDonald's",'fifa':'FIFA','ps5':'PS5','ps4':'PS4','ps3':'PS3','ps2':'PS2','ps1':'PS1','psp':'PSP','tnt':'TNT','chatgpt':'ChatGPT','npc':'NPC','spongebob':'SpongeBob','tiktok':'TikTok','youtube':'YouTube','conor mcgregor':'Conor McGregor'}
def title(s):
    if s in CASE: return CASE[s]
    if s!=s.lower(): return s
    w=s.split(' '); return ' '.join(x if i and x in SM else x[:1].upper()+x[1:] for i,x in enumerate(w))
KEEP={**{q:'old' for q in '''Name a fruit|Name a vegetable|Name an animal native to Australia|Name a dog breed|Name a type of pasta|Name a cheese|Name a sport that has been in the Olympics|Name a musical instrument|Name a dinosaur|Name a type of bird|Name a fish or shark|Name a colour|Name a currency, past or present|Name a language people speak|Name a US state|Name a type of dance|Name a martial art or combat sport|Name a shoe or sportswear brand|Name something you'd find in a kitchen|Name a school or uni subject|Name a planet, dwarf planet or moon in our solar system|Name a figure from Greek mythology|Name an island|Name an insect|Name a type of bread|Name a sauce, dip or condiment|Name a Sydney train or metro station|Name a job|Name something in a bathroom|Name a clothing item or accessory|Name something with wheels|Name a reptile or amphibian|Name something you'd take camping|Name a bone in the human body'''.split('|')},'Name a board, card or tabletop game':'bg','Name a video game or game series':'game','Name an original 151 Pokemon':'pk','Name a Minecraft mob or animal':'mc','Name a Marvel or DC superhero':'tv','Name a Disney or Pixar animated film':'tv','Name a Simpsons character':'tv','Name a Harry Potter character':'tv','Name an NRL team':'sport','Name an NBA team':'sport','Name a soccer club anywhere in the world':'sport','Name a fast food or takeaway chain':'food','Name an ice cream or gelato flavour':'food','Name a chocolate bar or brand':'food','Name a chip flavour':'food','Name a social media or messaging app, past or present':'net','Name a tech or internet company':'net','Name an Australian company or shop':'life','Name a car brand':'life'}
DROP=set("""gooning|goon|edging|jelqing|ankha|ankha zone|dickbutt|kys|kms|fags|virginity|vape|vapes|condoms|onlyfans|feet pics|selling plasma|fucking fabulous|piss on your grave|pussy and millions|wanker|franger|piss off|pissed|benadryl challenge|blackout challenge|skull breaker|fire challenge|penny challenge|squidward's suicide|coffin of andy and leyley|garry's mod nextbot|chris benoit|cp|gyatt from ohio|bone smash|jacob|the notorious|tns|jedi rocks|plucky duck|vossi bop|warrior's watch|canyon crossing|twinkle terrace|burd|summer walker mode|boat kid|petero|lucario lookalike zacian|astro jack|travis scott astro jack|john wick lookalike|uncle drunk|lightning mcqueen lightning bolt|mr mime mimey|sakura street fighter|winterfest krampus|burnt peanut|syringe|cry about|bong water|shithead|bullshit|virgin|cuxir|vape|tim cahill nrl""".split('|'))
GONE={'Name a Valorant agent','Name an Overwatch hero','Name a fighting game character','Name a Call of Duty perk, killstreak or wonder weapon'}
RECAT={'Name a Fortnite location (any season)':'fn','Name a Minecraft block or item':'mc','Name a Pokemon type':'pk','Name an anime':'an','Name an anime character':'an'}
q=None; cat='mix'; seenq=set()
for fn in('lists.txt','lists2.txt','lists3.txt','lists4.txt'):
  for ln in open(fn):
    ln=ln.strip()
    if ln.startswith('#'):
        T=ln[1]=='*'; q=ln.lstrip('#* ').strip(); m=re.match(r'\[(\w+)\] ?(.*)',q); cat,q=(m[1],m[2]) if m else (KEEP.get(q),q); cat=None if q in GONE else RECAT.get(q,cat); continue
    if not ln or not cat: continue
    assert q not in seenq,q; seenq.add(q); f=title if T else (lambda s:CASE.get(s) or (s if s!=s.lower() else s[:1].upper()+s[1:])); tiers=[]; used=set()
    for t in ln.split('|'):
        r=[]
        for e in t.split(','):
            al=[x.strip() for x in e.split('=') if x.strip() and x.strip().lower() not in DROP]; out=[]
            for x in al:
                k=norm(x)
                if k and k not in used: used.add(k); out.append(x)
            if out: r.append('='.join([f(out[0])]+out[1:]))
        tiers.append(r)
    if len(tiers)==2: h=max(4,len(tiers[1])//6); tiers=[tiers[0],tiers[1][:h],tiers[1][h:]]
    if len(tiers) in(3,4): # lists written commonest first: split the long tail into silver, gold and opal
        rest=[e for t in tiers[2:] for e in t]; n=len(rest); i,j=round(n*.36),round(n*.7); tiers=tiers[:2]+[rest[:i],rest[i:j],rest[j:]]
    if len(tiers)==6: print('merged',q); tiers[4:]=[tiers[4]+tiers[5]]
    assert len(tiers)==5,(q,len(tiers)); add(cat,q,tiers)

# ---- countries
CT={1:'Australia,China,Japan,India,France,Italy,Germany,Spain,United States,United Kingdom,Canada,Brazil,New Zealand,Russia,Greece,Mexico',
2:'Egypt,Indonesia,Thailand,Vietnam,South Korea,North Korea,Turkey,South Africa,Argentina,Portugal,Ireland,Lebanon,Philippines,Pakistan,Iran,Iraq,Israel,Ukraine,Poland,Netherlands,Switzerland,Sweden,Norway,Fiji,Singapore,Saudi Arabia,United Arab Emirates,Afghanistan,Malaysia,Jamaica,Bangladesh,Syria,Croatia,Austria',
3:'Denmark,Finland,Belgium,Iceland,Hungary,Czechia,Romania,Serbia,Bulgaria,Cuba,Colombia,Chile,Peru,Uruguay,Venezuela,Nigeria,Kenya,Ghana,Morocco,Ethiopia,Somalia,Sri Lanka,Nepal,Qatar,Kuwait,Jordan,Palestine,Yemen,Cambodia,Mongolia,Madagascar,Samoa,Tonga,Papua New Guinea,Taiwan,Senegal,Algeria,Tunisia,Libya,Sudan,Zimbabwe,Uganda,Cyprus,Malta,Armenia,Georgia,Ecuador,Bolivia,Paraguay,Costa Rica,Panama,Haiti,Vatican City,Monaco,Kazakhstan,Myanmar,Laos,Maldives,Albania,Bosnia and Herzegovina,North Macedonia,Scotland',
4:'Slovakia,Slovenia,Estonia,Latvia,Lithuania,Belarus,Moldova,Luxembourg,Montenegro,Kosovo,Andorra,San Marino,Liechtenstein,Azerbaijan,Uzbekistan,Bahrain,Oman,Bhutan,Brunei,Timor-Leste,Vanuatu,Solomon Islands,Nauru,Cameroon,Ivory Coast,Mali,Niger,Chad,Congo,DR Congo,Rwanda,Tanzania,Zambia,Mozambique,Angola,Namibia,Botswana,Guatemala,Honduras,Nicaragua,El Salvador,Dominican Republic,Trinidad and Tobago,Barbados,Bahamas,Guyana,Mauritius,Seychelles,South Sudan,Sierra Leone,Liberia,Belize,Suriname',
5:'Kyrgyzstan,Tajikistan,Turkmenistan,Kiribati,Tuvalu,Palau,Micronesia,Marshall Islands,Benin,Togo,Burkina Faso,Gambia,Guinea,Guinea-Bissau,Equatorial Guinea,Gabon,Central African Republic,Burundi,Malawi,Lesotho,Eswatini,Djibouti,Eritrea,Comoros,Cape Verde,São Tomé and Príncipe,Mauritania,Antigua and Barbuda,Saint Kitts and Nevis,Saint Lucia,Saint Vincent and the Grenadines,Grenada,Dominica'}
CT[3]=CT[3].replace(',Scotland','')
AL={'United States':'usa=us=united states of america=america','United Kingdom':'uk=great britain=britain=england','Turkey':'turkiye','Netherlands':'holland','United Arab Emirates':'uae','Czechia':'czech republic','Vatican City':'vatican','Myanmar':'burma','Bosnia and Herzegovina':'bosnia','North Macedonia':'macedonia','Timor-Leste':'east timor','Ivory Coast':"cote d'ivoire",'Congo':'republic of the congo','DR Congo':'democratic republic of the congo=drc','Trinidad and Tobago':'trinidad','Eswatini':'swaziland','Cape Verde':'cabo verde','São Tomé and Príncipe':'sao tome','Antigua and Barbuda':'antigua','Saint Kitts and Nevis':'st kitts and nevis=st kitts','Saint Lucia':'st lucia','Saint Vincent and the Grenadines':'st vincent and the grenadines=st vincent=saint vincent','Papua New Guinea':'png','Central African Republic':'car','Solomon Islands':'solomons'}
WC={c['name']['common']:c for c in json.load(open('node_modules/world-countries/countries.json'))}
FIX={'Turkey':'Türkiye','DR Congo':'DR Congo','Congo':'Republic of the Congo','Cape Verde':'Cape Verde'}
C={}
for t,s in CT.items():
    for n in s.split(','):
        w=WC.get(n) or WC.get(FIX.get(n,n)) or next((c for c in WC.values() if n in c['altSpellings'] or norm(c['name']['common'])==norm(n)),None)
        assert w,n; C[n]=(t,w)
assert len(C)==197,len(C)
seen={w['cca3'] for _,w in C.values()}; assert len(seen)==197
print('UN members missing:',[k for k,c in WC.items() if c.get('unMember') and c['cca3'] not in seen])
def ce(n): return n+('='+AL[n] if n in AL else '')
ALLC=','.join(ce(n) for n in C)
def cq(q,f):
    if q not in('Name a country','Name a country in Europe','Name a country in Asia','Name a country in Africa','Name a country ending in -ia'): return
    t=[[],[],[],[],[]]
    for n,(k,w) in C.items():
        if f(n,w): t[k-1].append(ce(n))
    n=sum(map(len,t)); assert n>=6,(q,n); add('map',q,t,'' if n==197 else ALLC)
cq('Name a country',lambda n,w:1)
for L in 'BCMST': cq(f'Name a country starting with {L}',lambda n,w:n[0]==L)
cq('Name a country ending in -ia',lambda n,w:n.endswith('ia'))
cq('Name a country with exactly 4 letters',lambda n,w:len(n)==4)
cq('Name a country with exactly 5 letters',lambda n,w:len(n)==5)
cq('Name a country with two or more words in its name',lambda n,w:' ' in n or '-' in n)
cq('Name a country in Africa',lambda n,w:w['region']=='Africa')
cq('Name a country in Europe',lambda n,w:w['region']=='Europe' or n in('Turkey','Georgia','Armenia','Azerbaijan','Kazakhstan','Cyprus'))
cq('Name a country in Asia',lambda n,w:w['region']=='Asia' or n in('Russia','Egypt'))
cq('Name a country in North, Central or South America',lambda n,w:w['region']=='Americas')
cq('Name a country in Oceania',lambda n,w:w['region']=='Oceania')
cq('Name a landlocked country',lambda n,w:w['landlocked'])
ISL={'United Kingdom','Ireland','Haiti','Dominican Republic','Indonesia','Papua New Guinea','Timor-Leste','Brunei'}
cq('Name a country that is an island or on an island',lambda n,w:n in ISL or not w['borders'] and n not in('Monaco',))
for x,cc in(('China','CHN'),('Russia','RUS'),('Brazil','BRA'),('Germany','DEU')): cq(f'Name a country that borders {x}',lambda n,w:cc in w['borders'])
def capq(q,f):
    if q!='Name a capital city': return
    t=[[],[],[],[],[]]
    for n,(k,w) in C.items():
        cs=[c for c in w['capital'] if c]
        if n=='Palestine': cs=['Ramallah']
        if n=='Israel': cs=['Jerusalem']
        if n=='South Africa': cs=['Pretoria','Cape Town','Bloemfontein']
        if n=='Kazakhstan': cs=['Astana']
        if n=='Burundi': cs=['Gitega']
        if n=='Sri Lanka': cs=['Sri Jayawardenepura Kotte=colombo=kotte']
        if n=='Bolivia': cs=['La Paz','Sucre']
        if n=='Eswatini': cs=['Mbabane','Lobamba']
        if n=='Nauru': continue
        for c in cs:
            c={'Washington D.C.':'Washington DC=washington','Kyiv':'Kyiv=kiev','Vatican City':'Vatican City=vatican','City of San Marino':'San Marino',"Nuku'alofa":"Nuku'alofa",'Mexico City':'Mexico City','Guatemala City':'Guatemala City','New Delhi':'New Delhi=delhi','Kuwait City':'Kuwait City','Astana':'Astana=nur sultan'}.get(c,c)
            if f(c.split('=')[0],w): t[k-1].append(c)
    add('map',q,t,'' )
    return t
capq('Name a capital city',lambda c,w:1)
capq('Name a capital city in Europe',lambda c,w:w['region']=='Europe')
capq('Name a capital city in Africa',lambda c,w:w['region']=='Africa')
capq('Name a capital city in Asia',lambda c,w:w['region']=='Asia')
capq('Name a capital city starting with B',lambda c,w:c[0]=='B')

# ---- elements
E=['H Hydrogen|He Helium|C Carbon|N Nitrogen|O Oxygen|Fe Iron|Au Gold|Ag Silver','Na Sodium|K Potassium|Ca Calcium|Mg Magnesium|Cl Chlorine|Cu Copper|Zn Zinc|Al Aluminium=aluminum|Pb Lead|Ne Neon|Li Lithium|S Sulfur=sulphur|Hg Mercury|U Uranium|P Phosphorus|Sn Tin|Ni Nickel|F Fluorine|Ar Argon|I Iodine|Pt Platinum|Ti Titanium|Si Silicon',
'B Boron|Be Beryllium|Kr Krypton|Xe Xenon|Rn Radon|Ra Radium|Br Bromine|Co Cobalt|Cr Chromium|Mn Manganese|W Tungsten|As Arsenic|Pu Plutonium|Ba Barium','Sc Scandium|V Vanadium|Ga Gallium|Ge Germanium|Se Selenium|Rb Rubidium|Sr Strontium|Zr Zirconium|Pd Palladium|Cd Cadmium|Sb Antimony|Cs Caesium=cesium|Bi Bismuth|Po Polonium|Fr Francium|Th Thorium|Ir Iridium|Os Osmium|Rh Rhodium|Es Einsteinium|Cf Californium|Am Americium|Og Oganesson|At Astatine|Ne2']
E[3]=E[3].replace('|Ne2','')
E.append('Y Yttrium|Nb Niobium|Mo Molybdenum|Tc Technetium|Ru Ruthenium|In Indium|Te Tellurium|La Lanthanum|Ce Cerium|Pr Praseodymium|Nd Neodymium|Pm Promethium|Sm Samarium|Eu Europium|Gd Gadolinium|Tb Terbium|Dy Dysprosium|Ho Holmium|Er Erbium|Tm Thulium|Yb Ytterbium|Lu Lutetium|Hf Hafnium|Ta Tantalum|Re Rhenium|Tl Thallium|Ac Actinium|Pa Protactinium|Np Neptunium|Cm Curium|Bk Berkelium|Fm Fermium|Md Mendelevium|No Nobelium|Lr Lawrencium|Rf Rutherfordium|Db Dubnium|Sg Seaborgium|Bh Bohrium|Hs Hassium|Mt Meitnerium|Ds Darmstadtium|Rg Roentgenium|Cn Copernicium|Nh Nihonium|Fl Flerovium|Mc Moscovium|Lv Livermorium|Ts Tennessine')
EL=[[x.split(' ',1) for x in t.split('|')] for t in E]; assert sum(map(len,EL))==118,sum(map(len,EL))
ALLE=','.join(n for t in EL for s,n in t)
def eq(q,f,d=True): 0 and add('sci',q,[[n for s,n in t if f(s,n.split('=')[0])] for t in EL],ALLE if d else '')
eq('Name a chemical element',lambda s,n:1,False)
eq('Name an element with a one-letter symbol',lambda s,n:len(s)==1)
eq('Name an element that does not end in -ium',lambda s,n:not n.endswith('ium'))
eq('Name an element starting with B, C or N',lambda s,n:n[0] in 'BCN')
eq('Name an element whose symbol starts with a different letter to its name',lambda s,n:s[0]!=n[0])

# ---- words: rarity from real word-frequency data
W=json.load(open('node_modules/an-array-of-english-words/index.json')); BAD=re.compile(r'nigg|fagg|jizz|spazz|coon|dyke|tranny|lezz|rectum')
def wq(q,f,cuts,cap=900):
    if q!='Type a word with a double Z in it': return
    r=[(zf(w,'en'),w) for w in W if f(w) and not BAD.search(w)]; r.sort(reverse=True); cuts=(*cuts[:3],1.01); t=[[],[],[],[],[]]
    for z,w in r: t[sum(z<c for c in cuts)].append(w)
    print(q,[len(x) for x in t],[x[:4] for x in t]); add('word',q,t,exact=True)
wq('Type a word with a double Z in it',lambda w:'zz' in w,(3.6,2.8,2.1,1.35))
wq('Type a word starting with KN',lambda w:w[:2]=='kn',(4.2,3.2,2.2,1.3))
wq('Type a word ending in -ology',lambda w:w.endswith('ology'),(4,3.2,2.3,1.2))
wq('Type a word starting with X',lambda w:w[0]=='x',(3,2.2,1.7,1.1))
wq('Type a word with a Q that is not followed by U',lambda w:re.search('q(?!u)',w),(2.6,1.9,1.4,1.05))
wq('Type a palindrome of 3 or more letters',lambda w:len(w)>2 and w==w[::-1],(4.6,3.4,2.4,1.5))
wq('Type a word with no A, E, I, O or U',lambda w:not re.search('[aeiou]',w) and len(w)>1,(4.8,3.8,2.7,1.6))
wq('Type a word ending in -ique',lambda w:w.endswith('ique'),(4,3,2,1.1))
wq('Type a word with a double U or double I in it',lambda w:'uu' in w or 'ii' in w,(3,2.3,1.6,1.1))
wq('Type a word with three of the same vowel in a row, or ending in -eau',lambda w:re.search('eau$',w),(3.4,2.5,1.7,1.1))
wq('Type a word starting with GN or PS',lambda w:w[:2] in('gn','ps'),(3.8,3,2.2,1.2))
0 and wq('Type a word ending in -tion with 6 letters or fewer',lambda w:w.endswith('tion') and len(w)<7,(4.8,4.0,3,1.8))

bad=0
for p in P:
    s={}
    for i,t in enumerate(p['t']):
        for e in filter(None,t.split(',')):
            for a in e.split('='):
                k=norm(a); assert k,(p['q'],e)
                if k in s and s[k]!=e: print('DUP',p['q'],k,s[k],e); bad+=1
                s[k]=e
    p['n']=sum(len(t.split(',')) for t in p['t'] if t)
from collections import Counter; print(Counter(p['c'] for p in P)); print(len(P),'prompts',sum(p['n'] for p in P),'answers dup',bad)
json.dump(P,open('data.json','w'),ensure_ascii=False,separators=(',',':'))
