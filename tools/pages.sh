#!/bin/sh
# 웹 공개판(GitHub Pages)을 만든다: 배포용과 같은 내용(TOPIK 없음) + 개인정보처리방침을 gh-pages 브랜치에 올린다.
R="$(cd "$(dirname "$0")/.." && pwd)"; O="$R/dist/pages"
mkdir -p "$O" && rm -f "$O"/* || exit 1
cp "$R"/app/*.js "$R"/app/index.html "$R"/app/privacy.html "$R"/app/*.png "$R"/app/manifest.webmanifest "$O"/ || exit 1
rm -f "$O/t3.js" "$O/topik-l.js" "$O/topik-r.js"
sed -i 's|<script src="topik-l.js"></script><script src="topik-r.js"></script>||' "$O/index.html"
if grep -q "topik-" "$O/index.html"; then echo "TOPIK script 태그가 남아 있음"; exit 1; fi
touch "$O/.nojekyll"
cd "$O" && rm -rf .git && git init -q -b gh-pages && git add -A && git commit -q -m "웹 공개판" && git push -q -f "$(git -C "$R" remote get-url origin)" gh-pages && echo "gh-pages 갱신 완료"
