# REDLINE Aruna

Buka index.html di browser dengan WebGL 2 untuk menjelajahi New York dengan McLaren P1 atau Bugatti Veyron.

W untuk gas, S untuk rem, A/D untuk kemudi, Shift untuk drift, Spasi untuk nitro, M untuk peta, R untuk reset, V untuk suara, dan P untuk jeda. Saat drift, sudut ban bertahan saat tombol dilepas. Tekan arah sebaliknya untuk meluruskan ban atau melakukan countersteer.

## Build lokal

Gunakan Node.js, npm, Bash dan Python 3 (perintah python).

```sh
npm ci
bash build
cp Redline.html index.html
```

## Uji kemudi

```sh
node_modules/.bin/esbuild drift-test.mjs --bundle --platform=node --outfile=drift-test.cjs
node drift-test.cjs
```

Data peta © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) melalui OpenFreeMap. Lisensi font Barlow tersedia di file license. Atribusi lain tersedia di dalam game.

## Android 1.0 — prarilis

[Unduh Redline.apk](https://github.com/Tbktekno/Redline-aruna/releases/download/v1.0.0-android/Redline.apk) · [Kode Rust dan panduan build](android/README.md)

Android 9+, OpenGL ES 3.0 dan Android System WebView terbaru. APK offline ini memakai kunci uji. Gunakan mode AUTO untuk penyesuaian resolusi. Target 60 FPS belum diuji di perangkat fisik.
