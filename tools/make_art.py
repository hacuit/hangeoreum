# langeasy의 art.js를 한걸음용으로 바꿔 app/art.js를 만든다 (한 번만 쓰는 도구)
import io,re
s=io.open('ref-langeasy/app/art.js',encoding='utf-8').read()
def sub(pat,rep,flags=re.S,count=1):
    global s
    n=len(re.findall(pat,s,flags)); assert n>=1,pat[:50]
    s=re.sub(pat,lambda m:rep,s,count=count,flags=flags)
s=s.replace('€','₩').replace("'MARKT'","'마트'").replace("'HOTEL'","'호텔'").replace("'HELLO'","'이름'")
MAP='''sun=해;낮;여름;덥다;맑다|snow=눈#2;겨울|rain=비|wind=바람|umb=우산|sky=날씨;하늘|mount=산|sea=바다|tree=나무|flower=꽃;봄|leaf=가을|globe=세계;외국;나라|dog=개;강아지|cat=고양이|bird=새|moon=밤;저녁
water=물|glass=마시다;주스;컵|bread=빵|coffee=커피|tea=차#2;녹차|milk=우유|cheese=치즈|apple=사과|meat=고기;소고기;돼지고기|bill=영수증;계산서|egg=계란;달걀|rice=밥;쌀|chicken=닭고기;치킨|fish=생선|carrot=채소;당근|fruit=과일|potato=감자|tomato=토마토|sugar=설탕|salt=소금|bottle=병|cake=케이크|soup=국;찌개|salad=샐러드|plate=접시;배고프다|dish=음식;맛있다;점심;저녁 식사;반찬|cutlery=먹다;식사|knife=칼|fork=포크|spoon=숟가락|breakfast=아침 식사;아침
house=집;살다|door=문|table=식탁;책상|chair=의자|book=책;공부하다;배우다;교과서|books=도서관;그림책|key=열쇠|bed=침대;방|window=창문|bag=가방|tote=봉투;봉지|kitchen=부엌|fridge=냉장고|bath=목욕|shower=샤워|toilet=화장실|lift=엘리베이터|stairs=계단|heater=난방;보일러|washer=세탁기;빨래|bulb=불;알다;전기|bin=쓰레기;분리수거|noise=시끄럽다|clean=청소;깨끗하다|dirty=더럽다|flat=아파트;건물|floor=층
pants=바지|shirt=옷;셔츠|dress=원피스;치마|coat=코트|jacket=재킷;외투|shoe=신발;실내화|card=카드;계산하다|coins=동전;싸다|cash=돈;현금|price=값;가격;얼마|size=사이즈|sale=할인|gift=선물;생일|shop=가게;사다|market=시장|superm=마트|kasse=계산대|pharm=약국|hospital=병원|rest=식당|bank=은행|museum=박물관|city=도시;시내|townhall=주민센터;출입국|uni=대학교;대학원|station=역;기차역|hotel=호텔|bridge=다리#2|park=공원;놀이터|post=우체국|street=길;거리
train=기차|metro=지하철|bus=버스;통학 버스|car=차;자동차;택시|bike=자전거|plane=비행기|airport=공항|case=여행;짐|ticket=표|stop=정류장|delay=늦다;지각
pen=펜;연필;쓰다|home=숙제|exam=시험|quest=질문;묻다;뭐;무엇|answer=대답;네|board=수업;교실|lecture=세미나;발표|word=단어;글자|sent=문장|lang=말;언어;한국어|fault=틀리다|right=맞다|idc=외국인등록증;신분증;학생증|passp=여권|contract=계약|form=신청서;서류;신청|page=종이|sign=서명;사인|folder=파일|shield=보험|letter=편지|parcel=택배;소포|visa=비자|deposit=보증금|rent=월세|pin=주소;어디;여기|work=일;일하다;회사;직장
phone=휴대폰;전화;전화기|num=번호;전화번호|msg=문자;메시지|pc=컴퓨터;노트북|lock=비밀번호|plug=충전기;충전|mail=이메일|wifi=인터넷;와이파이|user=계정|photo=사진|camera=카메라
fever=열|pill=약;해열제|rx=처방전|sick=아프다|cold=감기;콧물|cough=기침|pain=통증|strong=건강;건강하다|eye=눈|nose=코|ear=귀|mouth=입|tooth=이;이#2|hand=손|finger=손가락|foot=발|heart=마음;사랑;좋아하다|hair=머리|face=얼굴
happy=행복하다;기쁘다|glad=좋다;괜찮아요|sad=슬프다;죄송합니다;미안해요|stress=스트레스|angry=화나다|shy=부끄럽다|funny=재미있다|fear=무섭다|tired=피곤하다|calm=조용하다|bored=심심하다
music=음악|mic=노래|film=영화|cinema=극장;영화관|sport=운동;운동회|foot2=축구|game=게임;놀이|party=파티;생일 파티;재롱잔치|dream=꿈|hobby=취미;색;색깔;색칠|wheel=키즈카페;놀이공원
hi=안녕하세요;반갑습니다|bye=안녕히 가세요;안녕히 계세요|thanks=감사합니다;고맙습니다|yes=알겠습니다|no=아니요;안 돼|warn=조심하다;위험;위험하다;조심해|talk=말하다;이야기;대화|think=생각;생각하다|cong=축하;축하합니다|glasses=보다|phones=듣다|search=찾다|help=돕다;도와주세요|walk=걷다;가다|run=뛰다;달리다|wait=기다리다;잠깐만요|wake=일어나다|sleep=자다;낮잠;잠|cook=요리;요리하다|enter=들어가다;등원|arrive=도착;도착하다|swap=갈아타다;바꾸다;교환|back=돌아오다;하원|call=전화하다|give=주다;주세요|repeat=다시;복습|forget=잊어버리다|send=보내다
bigs=크다|smalls=작다|hot=뜨겁다|cool=춥다;차갑다|warm=따뜻하다|star=예쁘다;잘했어|dear=비싸다|newx=새|feather=가볍다|heavy=무겁다|longx=길다|shortx=짧다|wide=넓다|narrow=좁다|openx=열다|full=많다|empty=없어요|fast=빠르다;빨리|slow=느리다;천천히|broken=고장|easy=쉽다|hard=어렵다|comfy=편하다|free=무료
man=아버지;아빠;남편;남자|wom=어머니;엄마;아내;여자|boy=아들;남동생;형;오빠|girl=딸;여동생;누나;언니;아이|gpa=할아버지|gma=할머니|parents=부모;부모님;학부모|family=가족|friends=친구;우리;같이|kids=아이들;어린이|many=사람;사람들|teacher=선생님;담임;교수님|doctor=의사;소아과|student=학생;대학원생|seller=직원;점원|landlord=집주인|boss=사장님;과장님|neighbor=이웃|alone=혼자|kind=친절하다|name=이름
@flag:kr=한국;한국 사람|@cal:월=월요일|@cal:화=화요일|@cal:수=수요일|@cal:목=목요일|@cal:금=금요일|@cal:토=토요일|@cal:일=일요일|@cal:주=주;주말|@cal:달=달;월|@cal:해=년;올해|@cal:17=날짜;약속;언제|@cal:어제=어제|@cal:오늘=오늘|@cal:내일=내일
@clock:7:0=일찍|@clock:12:0=점심시간|@clock:3:0=오후;시간;지금;시|@clock:9:0=오전|@clock:0:1=분
@fig:24:9:8=머리#2|@fig:24:15:4=목|@fig:16:19:5=어깨|@fig:34:25:5=팔|@fig:24:27:5=배|@fig:24:22:7=허리;등|@fig:20:38:6=다리|@fig:28:36:4=무릎
@arrow:-90=왼쪽|@arrow:90=오른쪽|@arrow:0=위|@arrow:180=아래
@gauge:4=항상|@gauge:3=자주|@gauge:2=가끔|@gauge:1=별로|@gauge:0=전혀
@paint:#dd3b2f=빨간색;빨갛다|@paint:#f08a34=주황색|@paint:#f4c332=노란색;노랗다|@paint:#4a9d58=초록색|@paint:#3d72cc=파란색;파랗다|@paint:#8757c0=보라색|@paint:#f29bb5=분홍색|@paint:#8a5636=갈색|@paint:#23232b=검은색;까맣다|@paint:#ffffff=흰색;하얗다|@paint:#9a9ca8=회색'''
sub(r'const MAP = `.*?`;','const MAP = `'+MAP+'`;')
sub(r'const PRE = ".*?";','const PRE = "pIn=안;속|pOn=위#2|pUnder=밑|pFront=앞|pBehind=뒤|pBetween=사이|pBeside=옆|pFace=건너편;맞은편|pFar=멀다|pNear=가깝다;근처";')
sub(r'const MON = .*?\n','',0)
sub(r"MON\.forEach.*?\n",'for (let m = 1; m <= 12; m++) W.set(m + "월", "@cal:" + m);\n',0)
sub(r"const NX = .*?\n",'',0)
sub(r"'premier deuxième.*?\n",'',0); sub(r"'erste zweite.*?\n",'',0)
sub(r'function word\(w\) \{.*?\n\}\n',"const word = w => W.has(w.head) ? obj(W.get(w.head)) : W.has(w.head.replace(/#\\d$/, '')) ? obj(W.get(w.head.replace(/#\\d$/, ''))) : '';\n")
# 풍경: 남산 타워와 한옥 문
sub(r'function vista\(lang\) \{.*?\n\}\n','''const tile = (y, w, up) => `M${-w} ${y}Q${-w + 12} ${y - 2} ${-w + 19} ${y - up}H${w - 19}Q${w - 12} ${y - 2} ${w} ${y}Q${w * .5} ${y + 4} 0 ${y + 4}T${-w} ${y}Z`;
const seoul = D('M150 166Q262 104 318 84Q372 104 420 166Z', hills) +
  G('translate(318 12)', R(-1.5,0,3,26,iron,1.5) + D('M-7 26h14l4 8h-22z',iron) + R(-14,33,28,10,iron,4) + L('M-9 38h18','var(--window)',2.4) + D('M-10 42h20l-4 8h-12z',iron) + R(-4.5,49,9,30,iron) + D('M-7 76h14l4 9h-22z',iron)) +
  roofs +
  G('translate(290 112)', D(tile(14,46,12),iron) + R(-28,18,56,9,city) + L('M-22 22h44','var(--window)',2) + D(tile(40,58,13),iron) + R(-42,44,84,6,iron,1) + R(-52,50,104,30,hills) +
    [-26,0,26].map(x => D(`M${x - 8} 80V${62}a8 8 0 0 1 16 0v18z`,city)).join(''));
function vista() {
  return svg(`<g><circle cx="262" cy="47" r="20" fill="var(--sun)"/>
    ${mist(134,37,.64)}${mist(318,70,.8)}${mist(-30,110,1.04)}
    ${spark(188,36,.85)}${spark(253,20,.66)}${spark(350,26,.64)}
    ${D('M-2 129Q36 107 86 124T177 118Q215 98 254 115T365 106V188H-2Z',hills)}
    </g><g>${seoul}${trees(-9,143,1.35)}${trees(54,151,.8)}${trees(336,146,1.1)}
    ${D('M0 155Q82 141 179 153T363 144V194H0Z',near)}
    </g><g class="floaty">${G('translate(156 42) rotate(-9 46 46) scale(.9)',lzIn('hello'))}</g>
    ${spark(159,98,.59,'var(--spark)')}${spark(262,86,.77,'var(--spark)')}`,
    '0 0 360 186', 'class="vista" preserveAspectRatio="xMidYMax meet"');
}
''')
# 바로 연습 아이콘 더하기
s=s.replace("const symbol = k => svg(signs[k]);","""signs.hangul = flash(mint,`<text lang="ko" x="21" y="33" text-anchor="middle" font-family="Pretendard Variable,sans-serif" font-size="22" font-weight="800" fill="${mint}">가</text>`);
signs.topik = G('rotate(-7 24 24)',R(7,4,34,40,deep,7)+R(10,7,28,34,'#fff',4)+L('M15 17l3 3 5-6',mint,2.8)+L('M27 18h7M15 27h19M15 34h12','#9fb7ee',2.8))+O(37,37,9,gold)+T(37,41.5,12,'2','#7a4a0c');
signs.kids = O(17,15,8,gold)+D('M3 41Q3 26 17 26T31 41Q31 44 28 44H6Q3 44 3 41Z',gold)+O(35,22,6,rose)+D('M25 42Q25 31 35 31T45 42Q45 44 43 44H27Q25 44 25 42Z',rose)+D('M24 6l1.6 3.6 3.9.4-2.9 2.6.8 3.8-3.4-2-3.4 2 .8-3.8-2.9-2.6 3.9-.4z','#fff');
signs.nums = flash(blue,T(21,31,14,'123',blue));
const symbol = k => svg(signs[k]);""")
SC='''greet=hi
people=friends
family=family
days=cal
months=@cal:12
weather=sun
colors=palette
body=@fig:24:9:8
where=@arrow:-90
ask=quest
country=@flag:kr
food=rice
place=city
thing=bag
ride=bus
verb=walk
adj=bigs
time=clock
link=link
job=work
house=rent
money=bank
mobile=phone
health=doctor
office=form
study=board
sos=warn
cloth=dress
fruitveg=apple
feel=happy
verb2=search
faith=moon
baby=milk
kidtalk=talk
daycare=kids
kinderevent=party
school2=home
childhealth=fever
play=wheel
mart=basket
chores=washer
lab=pc
t1verb=run
t1adj=star
t1noun=film
t1adv=@gauge:3
t2verb=swap
t2adj=comfy
t2noun=books
t2adv=@clock:7:0
testword=exam
shop=market
eat=cutlery
work=work
home=house
bank=bank
phone=phone
clinic=doctor
visa=passp
school=lecture
kidhome=bed
kidplay=game
kcounsel=teacher
kevent=party
kidclinic=fever
kidscafe=wheel
scounsel=teacher
schoollife=pupil
schoolnote=page
cvs=shop
parents=ladies
test=exam
nums=digits
topik=exam
miss=fault
mine=books'''
sub(r'const SC = Object\.fromEntries\(`.*?`\.split',"const SC = Object.fromEntries(`"+SC+"`.split")
s=s.replace("SC['내 단어장']","SC.mine")
s=s.replace("const flagIcon = l => svg({","const flagIcon = l => svg({\n  kr: O(9,6.6,4.6,'#d8343f')+O(9,11.4,4.6,'#2a4b9b'), pk: R(0,0,18,18,'#0b6b3a')+R(0,0,5,18,'#fff')+O(11.5,9,4,'#fff')+O(12.8,8,3.4,'#0b6b3a'),")
s=s.replace('/* 직접 그린 그림 모음: 물건은 48x48 칸, 바닥은 y=45 */','/* 직접 그린 그림 모음 (Langeasy 그림을 바탕으로 한국어 낱말에 맞춤): 물건은 48x48 칸, 바닥은 y=45 */')
io.open('app/art.js','w',encoding='utf-8',newline='\n').write(s)
