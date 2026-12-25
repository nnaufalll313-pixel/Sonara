# SONORA (tahap awal)
Pemutar musik Creative Commons dari Internet Archive, dan Jamendo bila diberi client ID.

    npm install
    npm run dev
    npm run build

Jamendo (opsional): daftar di devportal.jamendo.com, lalu isi VITE_JAMENDO_CLIENT_ID di file .env (lihat .env.example).

Deploy: unggah folder ini ke GitHub, impor di vercel.com (framework Vite), tambahkan variabel di atas bila ada.

Data playlist, favorit, dan riwayat tersimpan di browser ini saja.
Belum ada: akun/sinkronisasi Supabase, playlist bersama, equalizer, visualizer, Now Playing penuh, halaman artis/album, statistik, lirik, unduh offline, service worker.
