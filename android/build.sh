#!/bin/bash
set -eu
cd "$(dirname "$0")"
BT=${BT:-$ANDROID_HOME/build-tools/35.0.0}
JAR=${JAR:-$ANDROID_HOME/platforms/android-35/android.jar}
mkdir -p out/{classes,assets}
cargo build --release --target wasm32-unknown-unknown
echo "export const core=new WebAssembly.Instance(new WebAssembly.Module(Uint8Array.from(atob('$(base64 -w0 target/wasm32-unknown-unknown/release/redline.wasm)'),x=>x.charCodeAt(0)))).exports" >web/wasm.js
(cd web; PATH="../node_modules/.bin:$PATH" esbuild game.js --bundle --minify --outfile=bundle; python3 build.py; mv Redline.html ../out/assets/index.html)
if [ -n "${ECJ:-}" ];then
 java -jar "$ECJ" -1.8 -proc:none -classpath "$JAR" -d out/classes Main.java
else
 javac -source 8 -target 8 -classpath "$JAR" -d out/classes Main.java
fi
"$BT/d8" --min-api 28 --lib "$JAR" --output out out/classes/id/aruna/redline/*.class
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -A out/assets -o out/base.apk out/res.zip
(cd out; zip -q base.apk classes.dex)
"$BT/zipalign" -f 4 out/base.apk out/aligned.apk
if [ ! -f out/test.jks ];then keytool -genkeypair -alias test -keystore out/test.jks -storepass android -keypass android -dname "CN=Redline Test" -keyalg RSA -validity 10000;fi
"$BT/apksigner" sign --ks out/test.jks --ks-pass pass:android --out Redline.apk out/aligned.apk
"$BT/apksigner" verify --verbose Redline.apk
