# REDLINE Aruna

Buka index.html di browser dengan WebGL 2 untuk menjelajahi New York atau balapan di Aruna GP.

W untuk gas, S untuk rem, A/D untuk kemudi, Shift untuk drift, Spasi untuk nitro, M untuk peta, R untuk reset, V untuk suara, dan P untuk jeda. Sudut ban bertahan saat tombol dilepas. Tekan arah sebaliknya untuk meluruskan ban atau melakukan countersteer.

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
