import io,os,glob
names={'words-a':'단어 1 (인사·가족·요일·월·색·몸·방향·의문사·나라)','words-b':'단어 2 (음식·장소·물건·교통·동사·형용사·시간·부사)','words-c':'단어 3 (직장·집·은행·휴대폰·병원·관공서·학교·긴급 등)','talk-1':'회화 1 (인사·장보기·식당·교통·직장)','talk-2':'회화 2 (집·은행·휴대폰·병원·비자·학교·긴급)','core':'한글·발음·문법 수업, 숫자, 화면 문구','words-d':'단어 4 (육아·어린이집·학교·소아과·놀이·마트·집안일·연구실)','words-e':'단어 5 (TOPIK 1급·2급 어휘)','talk-3':'회화 3 (집에서 아이와·어린이집·유치원 상담과 행사·소아과·키즈카페)','talk-4':'회화 4 (학교 상담·학교생활·알림장·마트·편의점·학부모·연구실)','topik-l':'TOPIK 듣기 해설','topik-r':'TOPIK 읽기 해설'}
out=['# 한걸음: 원어민 확인 목록','','우르두어 원어민에게 보여 주고 확인받을 표현입니다. 각 줄은 `우르두어 | 한국어 뜻 | 확인이 필요한 이유` 순서입니다.','']
n=0
for k,t in names.items():
    p='app/review-%s.txt'%k
    if not os.path.exists(p): continue
    lines=[l.strip() for l in io.open(p,encoding='utf-8-sig').read().split('\n') if l.strip()]
    out+=['## '+t,'']
    for l in lines:
        if l.startswith('[') and l.endswith(']'):
            out+=['','### '+{'[FIX]':'이미 고친 것(참고)','[UNSURE]':'확인 필요','[SCHEME]':'발음 표기 방식에 대한 의견'}.get(l,l),'']; continue
        out.append('- '+l); n+=1
    out.append('')
io.open('원어민_확인_목록.md','w',encoding='utf-8',newline='\n').write('\n'.join(out))
print(n,'lines')
