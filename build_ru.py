import io,glob,json,re
d={};bad=0
for f in sorted(glob.glob('ru/out-*.txt')):
    for l in io.open(f,encoding='utf-8-sig').read().split('\n'):
        if '\t' not in l: continue
        a,b=l.split('\t',1); b=b.strip()
        if not re.match(r'^[a-z0-9 \-]+$',b): bad+=1; continue
        d[a]=b
d.update({'کہیں':'kahein','آنسان':'ansan','سکے':'sake'})
ins=[w for f in sorted(glob.glob('ru/in-*.txt')) for w in io.open(f,encoding='utf-8').read().split('\n') if w]
miss=[w for w in ins if w not in d]
io.open('app/roman-dict.js','w',encoding='utf-8',newline='\n').write('// 우르두 낱말 → 로마자 우르두어. ru/out-*.txt에서 만든다\nwindow.RU_DICT = '+json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('","','",\n"')+';\n')
print(len(d),'entries; missing',len(miss),'bad',bad)
