#!/usr/bin/env bash
# Monta e assina o APK. Rode na pasta do site: bash android/montar.sh
set -e
F="${FERRAMENTAS:-C:/Users/User/ferramentas-android}"; K="${CHAVE:-C:/Users/User/Documents/meusestudos-chave-android}"; B="$F/sdk/build-tools/36.0.0"
export JAVA_HOME="$F/jdk" GRADLE_USER_HOME="$F/gradle-home"
S=android/projeto/app/build/outputs/apk/release/app-release-unsigned.apk
echo "sdk.dir=${F/:/\\:}/sdk" > android/projeto/local.properties
[ "$1" = so-assinar ] || "$F/gradle/bin/gradle" -p android/projeto --no-daemon --console=plain -q assembleRelease </dev/null
mkdir -p baixar; "$B/zipalign.exe" -f -P 16 4 "$S" baixar/meusestudos.apk
"$JAVA_HOME/bin/java" -jar "$B/lib/apksigner.jar" sign --ks "$K/meusestudos.keystore" --ks-key-alias meusestudos --ks-pass "file:$K/SENHA-DA-CHAVE.txt" --v4-signing-enabled false baixar/meusestudos.apk
"$JAVA_HOME/bin/java" -jar "$B/lib/apksigner.jar" verify --print-certs baixar/meusestudos.apk
ls -l baixar/meusestudos.apk
