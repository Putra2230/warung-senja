// Every line of dialogue in the game, grouped by who says it and what the player has
// already done. Pak Darto remembers: the line he gives depends on the world's stage,
// so talking to him again after each step moves the story forward instead of repeating.
//
// A dialogue is a list of { speaker, text } lines; the world shows them one at a time
// and the last line is the one the screenshot catches.

export const DARTO_INTRO = [
  { speaker: 'Pak Darto', text: 'Rara, tolong Bapak... Kacamata baca Bapak hilang. Surat dari anak Bapak di Bandung belum sempat Bapak baca.' },
  { speaker: 'Rara', text: 'Aduh, Pak... Tenang, saya bantu cari. Bapak terakhir taruh di mana?' },
  { speaker: 'Pak Darto', text: 'Terakhir Bapak letakkan di dekat meja, rasanya. Coba lihat laci meja itu, Nak.' },
];

export const DARTO_AFTER_TALK = [
  { speaker: 'Pak Darto', text: 'Coba cari di laci meja, Nak. Bapak terakhir meletakkannya di dekat situ, rasanya.' },
];

export const DARTO_AFTER_KEY = [
  { speaker: 'Pak Darto', text: 'Kuncinya ketemu? Kotak kayu di rak bumbu itu yang dikunci... mungkin kacamata Bapak ada di sana.' },
];

export const DARTO_GIVE_GLASSES = [
  { speaker: 'Rara', text: 'Ini kacamatanya, Pak! Bapak bisa baca suratnya sekarang.' },
  { speaker: 'Pak Darto', text: 'Ah, itu dia! Terima kasih, Rara. Sekarang Bapak bisa baca surat si Budi.' },
];

export const DARTO_AFTER_ENDING = [
  { speaker: 'Pak Darto', text: '"Bapak sehat-sehat saja di sini, Nak..." Ah, si Budi selalu begitu. Terima kasih ya, Rara.' },
];

export const DRAWER_FIRST = [
  { speaker: 'Rara', text: 'Di dalam laci ada Kunci Kecil yang berkarat. (Kunci Kecil masuk ke tas.)' },
];

export const DRAWER_EMPTY = [
  { speaker: 'Rara', text: 'Laci sudah kosong. Hanya ada nota belanja dan karet gelang.' },
];

export const BOX_LOCKED = [
  { speaker: 'Rara', text: 'Kotak kayu ini terkunci. Ada lubang kunci kecil di depannya.' },
];

export const BOX_OPEN = [
  { speaker: 'Rara', text: 'Kunci kecil itu pas! Kotak terbuka... ada Kacamata di dalamnya! (Kacamata masuk ke tas.)' },
];

export const BOX_EMPTY = [
  { speaker: 'Rara', text: 'Kotak sudah terbuka. Tidak ada apa-apa lagi di dalamnya.' },
];

export const LAMP_EARLY = [
  { speaker: 'Rara', text: 'Lampu gantung itu bergoyang pelan. Cahayanya hangat — senja di warung ini memang paling tenang.' },
];

export const LAMP_HINT = [
  { speaker: 'Rara', text: 'Dari bawah lampu ini terlihat rak bumbu... kotak kayu di sana menarik perhatian.' },
];

export const HINT_IDLE = [
  { speaker: 'Rara', text: 'Hmm... Pak Darto kelihatan menunggu. Sebaiknya saya bicara dengannya dulu.' },
];

/** Pick Pak Darto's line for the world's current stage. */
export function dartoLines(stage) {
  if (stage === 'done') return DARTO_AFTER_ENDING;
  if (stage === 'glasses') return DARTO_GIVE_GLASSES;
  if (stage === 'key') return DARTO_AFTER_KEY;
  if (stage === 'talked') return DARTO_AFTER_TALK;
  return DARTO_INTRO;
}
