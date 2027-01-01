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
W="$R/android/app/src/main/assets/www"
rm -rf "$W" && mkdir -p "$W" && cp "$R"/app/*.js "$R"/app/index.html "$R"/app/*.png "$R"/app/manifest.webmanifest "$W"/ && rm -f "$W/t3.js" "$W/sw.js" || exit 1
# 릴리스 서명 정보: 환경 변수로 주거나, 이 PC의 기본 위치를 쓴다. 없으면 디버그 APK만 만든다.
: "${LANGEASY_URDU_KEYSTORE_PROPS:=C:/Users/user/langeasy-build/keys/langeasy-urdu.properties}"
export LANGEASY_URDU_KEYSTORE_PROPS
mkdir -p "$R/dist"
cd "$R/android" || exit 1
if [ -f "$LANGEASY_URDU_KEYSTORE_PROPS" ]; then
  # 스토어용: 릴리스 서명 AAB(Play 스토어에 올리는 파일)와 같은 서명의 APK(직접 설치용)
  "$GRADLE" --no-daemon -q bundleRelease assembleRelease || exit 1
  cp app/build/outputs/bundle/release/app-release.aab "$R/dist/LangeasyUrdu.aab" && cp app/build/outputs/apk/release/app-release.apk "$R/dist/LangeasyUrdu.apk" && echo "완료: $R/dist/LangeasyUrdu.aab, LangeasyUrdu.apk (릴리스 서명)"
else
  "$GRADLE" --no-daemon -q assembleDebug || exit 1
  cp app/build/outputs/apk/debug/app-debug.apk "$R/dist/LangeasyUrdu-debug.apk" && echo "완료: $R/dist/LangeasyUrdu-debug.apk (디버그 서명, 스토어에 올릴 수 없음)"
fi
