#!/bin/bash
# Збирає Arena.apk. Потрібні Java 17+ і Android SDK. Запуск: android/build.sh <версія> <номер> <ключ.jks> <пароль>
set -euo pipefail
cd "$(dirname "$0")/.."
tools=$(ls -d "$ANDROID_HOME"/build-tools/3[4-9]* | sort -V | tail -1); jar=$(ls -d "$ANDROID_HOME"/platforms/android-3[4-9]/android.jar | sort -V | tail -1)
out=dist/android; rm -rf "$out"; mkdir -p "$out"/{assets,classes,res/mipmap-xxxhdpi,dex}
cp index.html three.min.js lang.js online.js three-LICENSE.txt icon.png icon-192.png manifest.webmanifest "$out/assets/"; cp icon-192.png "$out/res/mipmap-xxxhdpi/icon.png"
"$tools/aapt2" compile --dir "$out/res" -o "$out/res.zip"
"$tools/aapt2" link -I "$jar" --manifest android/AndroidManifest.xml --version-name "$1" --version-code "$2" -A "$out/assets" -o "$out/raw.apk" "$out/res.zip"
javac --release 11 -encoding UTF-8 -cp "$jar" -d "$out/classes" android/src/ua/arena/game/*.java
"$tools/d8" --release --min-api 26 --lib "$jar" --output "$out/dex" $(find "$out/classes" -name '*.class')
(cd "$out/dex" && zip -q ../raw.apk classes.dex)
"$tools/zipalign" -f 4 "$out/raw.apk" "$out/aligned.apk"
"$tools/apksigner" sign --ks "$3" --ks-pass "pass:$4" --out dist/Arena.apk "$out/aligned.apk"
"$tools/apksigner" verify --verbose dist/Arena.apk
"$tools/aapt2" dump badging dist/Arena.apk | grep -E "^package|launchable|uses-permission|application-label:" 
