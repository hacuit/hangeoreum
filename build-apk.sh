#!/bin/sh
# 한걸음 APK 만들기: app/ 의 웹 파일을 안드로이드 앱 안으로 복사하고 빌드한다.
# 필요한 것: JDK 17, Android SDK(platform 34, build-tools 34), Gradle 8.7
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
cd "$R/android" && "$GRADLE" --no-daemon -q assembleDebug || exit 1
mkdir -p "$R/dist" && cp app/build/outputs/apk/debug/app-debug.apk "$R/dist/LangeasyUrdu.apk" && echo "완료: $R/dist/LangeasyUrdu.apk"
