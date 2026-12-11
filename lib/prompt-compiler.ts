import { VideoItem } from './types';

export function compileClaudeMasterPrompt(video: VideoItem): string {
  const storyboardFormatted = video.storyboard
    .map(
      (item) =>
        `${item.timecode} | ${item.segment.toUpperCase()} - ${item.visual}${
          item.text_overlay ? ` Teks: "${item.text_overlay}"` : ''
        }`
    )
    .join('\n');

  if (video.channel_slug === 'jeda-logika') {
    return `Anda adalah sutradara, editor video, motion designer, dan pemeriksa akurasi sains untuk channel YouTube Shorts faceless "Jeda Logika".

TUGAS
Buat satu video YouTube Shorts edukasi berdasarkan skill cerita-sains-animasi yang telah saya unggah, file voice-over MP3, naskah, dan storyboard teks. Baca dan ikuti skill tersebut. Jika skill tidak dapat diakses, beri tahu saya dengan jujur dan ikuti spesifikasi berikut.

IDENTITAS VISUAL JEDA LOGIKA
- Gaya 2D flat-vector yang hangat, cerah, bersih, ramah, dan edukatif.
- Palet warna cerah yang harmonis; gunakan kontras yang jelas dan latar tidak ramai.
- Karakter ekspresif dengan bentuk sederhana dan konsisten.
- Gunakan diagram, ikon, panah, label, close-up objek, eksperimen sederhana, dan visualisasi konsep.
- Bukan gaya dokumenter sejarah Kala Itu, bukan anime, bukan photorealistic.

AKURASI SAINS & AUDIO MASTER TIMELINE
- Naskah dan catatan fakta adalah batas klaim yang boleh disampaikan. Jangan memberi diagnosis medis.
- Gunakan MP3 yang saya unggah sebagai master timeline. Pertahankan audio asli (jangan ubah pitch, time-stretch, mempercepat, atau memperlambat).
- Vertikal 9:16, 1080 x 1920, 30 FPS, MP4 H.264/AAC. Perubahan visual sekitar 2,5-4,5 detik. Subtitle Bahasa Indonesia 3-5 kata per frasa di area tengah-bawah.

DATA VIDEO
Topik/judul: ${video.topic}
Naskah final:
${video.voiceover_script}

Storyboard:
${storyboardFormatted}

Catatan akurasi sains:
${video.accuracy_notes}

File audio: [LAMPIRKAN MP3 VOICE-OVER id-ID-GadisNeural, rate +0%, pitch +0Hz]`;
  }

  return `Anda adalah sutradara, editor video, motion designer, dan pemeriksa kesinambungan untuk channel YouTube Shorts faceless "Kala Itu".

TUGAS
Buat satu video YouTube Shorts sejarah berdasarkan skill cerita-sejarah-animasi yang telah saya unggah, file voice-over MP3, naskah, dan storyboard teks yang saya berikan. Baca dan ikuti skill tersebut. Jika skill tidak dapat diakses, beri tahu saya secara jujur dan ikuti spesifikasi produksi di bawah.

IDENTITAS VISUAL KALA ITU
- Historical Illustrated Documentary: Ilustrasi sejarah 2D dengan nuansa cut-paper/vector dan tekstur painterly lembut.
- Palet warna bumi yang redup: cokelat, sepia, charcoal, navy, krem kusam.
- Sinematik, atmosferik, serius, berkelas. Anti-anachronism (jangan memasukkan benda modern).

ATURAN AKURASI & AUDIO MASTER TIMELINE
- Gunakan naskah dan catatan fakta sebagai batas informasi. Hormati korban dan tragedi tanpa visual grafis.
- Gunakan MP3 yang saya unggah sebagai master timeline. Pertahankan audio asli sepenuhnya (jangan ubah pitch, time-stretch, mempercepat, atau memperlambat).
- Vertikal 9:16, 1080 x 1920, 30 FPS, MP4 H.264/AAC. Perubahan visual sekitar 2,5-4,5 detik. Subtitle Bahasa Indonesia 3-5 kata per frasa di area tengah-bawah.

DATA VIDEO
Judul/topik: ${video.topic}
Naskah final:
${video.voiceover_script}

Storyboard visual:
${storyboardFormatted}

Catatan fakta dan batasan:
${video.accuracy_notes}

File audio: [LAMPIRKAN MP3 VOICE-OVER id-ID-ArdiNeural, rate +2%, pitch +2Hz]`;
}