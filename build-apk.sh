#!/bin/sh
# Langeasy Urdu APK·AAB 만들기: app/ 의 웹 파일을 안드로이드 앱 안으로 복사하고 빌드한다.
# 필요한 것: JDK 17, Android SDK(platform 36, build-tools 34), Gradle 8.7
# JAVA_HOME / ANDROID_HOME 과 PATH 의 gradle 을 쓰고, 없으면 이 PC의 C:/Users/user/langeasy-build 도구를 쓴다.
R="$(cd "$(dirname "$0")" && pwd)"
T=/c/Users/user/langeasy-build
if [ -d "$T/jdk" ]; then
  : "${JAVA_HOME:=C:/Users/user/langeasy-build/jdk/$(ls $T/jdk | head -1)}"
  : "${ANDROID_HOME:=C:/Users/user/langeasy-build/sdk}"
  : "${GRADLE_USER_HOME:=C:/Users/user/langeasy-build/gradle-home}"
  GRADLE="$T/gradle/$(ls $T/gradle | head -1)/bin/gradle"
  export GRADLE_USER_HOME
else
  GRADLE=gradle
fi
export JAVA_HOME ANDROID_HOME
# 웹 파일을 두 가지로 복사한다. full = 전부, store = TOPIK 문제 파일과 그 script 태그를 뺀 것.
A="$R/android/app/src"
for F in full store; do
  W="$A/$F/assets/www"
  mkdir -p "$W" && rm -f "$W"/* && cp "$R"/app/*.js "$R"/app/index.html "$R"/app/*.png "$R"/app/manifest.webmanifest "$W"/ && rm -f "$W/t3.js" "$W/sw.js" || exit 1
done
rm -f "$A/store/assets/www/topik-l.js" "$A/store/assets/www/topik-r.js"
sed -i 's|<script src="topik-l.js"></script><script src="topik-r.js"></script>||' "$A/store/assets/www/index.html"
if grep -q "topik-" "$A/store/assets/www/index.html"; then echo "store 판에 TOPIK script 태그가 남아 있음"; exit 1; fi
# 릴리스 서명 정보: 환경 변수로 주거나, 이 PC의 기본 위치를 쓴다. 없으면 디버그 APK만 만든다.
: "${LANGEASY_URDU_KEYSTORE_PROPS:=C:/Users/user/langeasy-build/keys/langeasy-urdu.properties}"
export LANGEASY_URDU_KEYSTORE_PROPS
mkdir -p "$R/dist"
cd "$R/android" || exit 1
O=app/build/outputs
if [ -f "$LANGEASY_URDU_KEYSTORE_PROPS" ]; then
  "$GRADLE" --no-daemon -q bundleStoreRelease assembleStoreRelease assembleFullRelease || exit 1
  cp $O/bundle/storeRelease/app-store-release.aab "$R/dist/LangeasyUrdu-store.aab" && cp $O/apk/store/release/app-store-release.apk "$R/dist/LangeasyUrdu-store.apk" && cp $O/apk/full/release/app-full-release.apk "$R/dist/LangeasyUrdu-full.apk" || exit 1
  echo "완료 (릴리스 서명): dist/LangeasyUrdu-store.aab = Play 스토어 등록용, LangeasyUrdu-store.apk = 같은 내용 직접 설치용, LangeasyUrdu-full.apk = TOPIK 포함 개인용"
else
  "$GRADLE" --no-daemon -q assembleStoreDebug assembleFullDebug || exit 1
  cp $O/apk/store/debug/app-store-debug.apk "$R/dist/LangeasyUrdu-store-debug.apk" && cp $O/apk/full/debug/app-full-debug.apk "$R/dist/LangeasyUrdu-full-debug.apk" || exit 1
  echo "완료 (디버그 서명, 스토어에 올릴 수 없음): dist/LangeasyUrdu-store-debug.apk, LangeasyUrdu-full-debug.apk"
fi
