# langeasy의 화면 스타일을 바탕으로 app/index.html을 만든다 (한걸음 전용 부분은 tools/extra.css)
import io,re
src=io.open('ref-langeasy/app/index.html',encoding='utf-8').read()
css=src[src.index('<style>')+7:src.index('</style>')]
css=re.sub(r'@font-face\{[^}]*\}\n','',css)
a=css.index('/* Japanese */'); b=css.index('/* Settings and activity */'); css=css[:a]+css[b:]
css=re.sub(r':root\[data-lang=[^\n]*\n','',css)
css=css.replace("--jp:'Noto Sans JP','Yu Gothic','Malgun Gothic',sans-serif;","").replace("'Noto Sans JP',","")
extra=io.open('tools/extra.css',encoding='utf-8').read()
icon=re.search(r'<link rel="icon" href="[^"]*">',src).group(0).replace('%236082fc','%230d8a72').replace('%23cfddff','%23c9efe3')
html=f'''<!DOCTYPE html>
<html lang="ur-Latn" dir="ltr" data-ui="ru"><head><meta charset="utf-8"><title>Langeasy Urdu: Urdu se Korean</title>
<meta name="description" content="Urdu bolne walon ke liye Korean seekhne ki app. 우르두어 사용자를 위한 한국어 학습 앱.">
<meta name="claude:search" content="اردو بولنے والوں کے لیے کورین زبان سیکھنے کی موبائل ایپ۔ Korean for Urdu speakers living in Korea: Hangul with stroke order, pronunciation, themed vocabulary with spaced review, grammar quizzes, numbers, everyday and parenting conversations (kindergarten, school, mart, kids cafe), TOPIK I practice with listening and mock tests, typed recall test with a Hangul keypad, wrong-answer notebook. Roman Urdu, Urdu script or Korean interface. 우르두어 사용자를 위한 한국어 학습 앱, 한글, 단어장, 문법, 회화, 육아, TOPIK 1급 2급 모의고사.">
{icon}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#bdeadc"><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-192.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600;700&family=Noto+Sans+Arabic:wght@400;500;600;700&family=Noto+Naskh+Arabic:wght@400;500;600;700&display=swap">
<style>{css}{extra}</style></head><body><div id="app" style="height:100%"><p class="in" style="padding-top:40px;text-align:center" role="status"><i class="spin" aria-label="Loading"></i></p></div><div id="toast" role="status" aria-live="polite"></div>
<script src="native.js"></script><script src="roman-dict.js"></script><script src="roman.js"></script><script src="hangul.js"></script><script src="core.js"></script><script src="numbers.js"></script><script src="lessons.js"></script><script src="words-a.js"></script><script src="words-b.js"></script><script src="words-c.js"></script><script src="words-d.js"></script><script src="words-e.js"></script><script src="talk-1.js"></script><script src="talk-2.js"></script><script src="talk-3.js"></script><script src="talk-4.js"></script><script src="topik-l.js"></script><script src="topik-r.js"></script><script src="art.js"></script><script src="gloss.js"></script><script src="app.js"></script>
</body></html>
'''
io.open('app/index.html','w',encoding='utf-8',newline='\n').write(html)
print(len(html))
