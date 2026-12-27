# REDLINE Android
APK uji offline untuk Android 9+, OpenGL ES 3 dan Android System WebView terbaru dengan WebGL2, WebAssembly serta DecompressionStream. Tanpa izin internet. Paket id.aruna.redline.

Rust (src/lib.rs) menjalankan integrasi kecepatan dan posisi relatif melalui kecepatan sumbu X/D, ABS empat kanal, sudut roda, yaw dan drift. web/physics.js menangani state, posisi dunia, tabrakan dan pemulihan. Three.js/WebGL2 menangani rendering. Main.java adalah Activity WebView yang memuat aset internal, memilih foto lokal dan menjeda permainan. Tidak ada pustaka native per ABI.

## Build dari Linux
Gunakan JDK 21, Android SDK Platform 35 dan Build Tools 35.0.0, Rust stable (diuji 1.85.1), Node 22+, npm, Python 3, zip dan Bash. Atur ANDROID_HOME ke SDK lalu jalankan

    rustup target add wasm32-unknown-unknown
    npm install
    bash build.sh
    node test.mjs
    adb install -r Redline.apk

Skrip membuat kunci pengujian lokal di out/test.jks. APK yang dihasilkan sendiri memakai kunci berbeda sehingga pemasangan di atas APK contoh mungkin gagal. Gunakan kunci rilis milik sendiri untuk distribusi. Jangan distribusikan kunci uji. Variabel ECJ opsional menunjuk ke ecj.jar bila memakai Eclipse Compiler sebagai pengganti javac.

## Pengujian performa
Gunakan mode AUTO. Perangkat diminta memakai 60 Hz. Target waktu frame 16,67 ms. Resolusi mengikuti FPS aktual. Mode HD menambah beban. Untuk membandingkan perangkat, ukur 10 menit di kota saat hujan, putar kamera dan lakukan drift. Rekam FrameTimeline melalui Perfetto pada Android 12+ untuk melihat frame lambat dan penurunan kinerja saat perangkat panas. Angka FPS di game mengukur frekuensi loop render.
