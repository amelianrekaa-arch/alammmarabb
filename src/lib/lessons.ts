export type Word = {
  id: string; chapterId: string; arabic: string; latin: string; meaning: string;
  emoji: string; sentence: string; sentenceId: string;
  /** true bila emoji cukup jelas untuk dipakai sebagai soal "tebak gambar" */
  pic: boolean;
};
export type Lesson = {
  id: string; title: string; arabicTitle: string; emoji: string; color: string;
  description: string; words: Word[];
};

// Kode jenis kalimat. Tanda "!" = emoji kurang jelas, jangan dipakai di soal tebak gambar.
type Kind = "m" | "f" | "c" | "pm" | "pf";
type G = Kind | `${Kind}!`;
type Row = [string, string, string, string, G] | [string, string, string, string, G, string, string];

const lc = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

function build(chapterId: string, rows: Row[]): Word[] {
  return rows.map((r, i) => {
    const [arabic, latin, meaning, emoji, g] = r;
    const kind = g.replace("!", "") as Kind;
    let sentence = "", sentenceId = "";
    if (r.length === 7) { sentence = r[5]; sentenceId = r[6]; }
    else if (kind === "m") { sentence = `هَذَا ${arabic}`; sentenceId = `Ini ${lc(meaning)}.`; }
    else if (kind === "f") { sentence = `هَذِهِ ${arabic}`; sentenceId = `Ini ${lc(meaning)}.`; }
    else if (kind === "c") { sentence = `اللَّوْنُ ${arabic}`; sentenceId = `Warnanya ${lc(meaning)}.`; }
    else if (kind === "pm") { sentence = `هُوَ ${arabic}`; sentenceId = `Dia adalah ${lc(meaning)}.`; }
    else { sentence = `هِيَ ${arabic}`; sentenceId = `Dia adalah ${lc(meaning)}.`; }
    return { id: `${chapterId}-${i + 1}`, chapterId, arabic, latin, meaning, emoji, sentence, sentenceId, pic: !g.endsWith("!") };
  });
}

export const lessons: Lesson[] = [
  { id: "school", title: "Peralatan Sekolah", arabicTitle: "أَدَوَاتُ الْمَدْرَسَةِ", emoji: "🎒", color: "blue",
    description: "Kenali benda-benda yang menemanimu belajar!", words: build("school", [
    ["كِتَابٌ", "Kitābun", "Buku", "📘", "m"], ["دَفْتَرٌ", "Daftarun", "Buku tulis", "📓", "m"],
    ["قَلَمٌ", "Qalamun", "Pulpen", "🖊️", "m!"], ["قَلَمُ رَصَاصٍ", "Qalamu raṣāṣin", "Pensil", "✏️", "m"],
    ["مِمْحَاةٌ", "Mimḥātun", "Penghapus", "🧽", "f!"], ["مِسْطَرَةٌ", "Misṭaratun", "Penggaris", "📏", "f"],
    ["حَقِيبَةٌ", "Ḥaqībatun", "Tas", "🎒", "f"], ["مِبْرَاةٌ", "Mibrātun", "Rautan", "🗜️", "f!"],
    ["مِقَصٌّ", "Miqaṣṣun", "Gunting", "✂️", "m"], ["غِرَاءٌ", "Ghirā’un", "Lem", "🧴", "m!"],
    ["مَكْتَبٌ", "Maktabun", "Meja", "🖥️", "m!"], ["كُرْسِيٌّ", "Kursiyyun", "Kursi", "🪑", "m"],
    ["سَبُّورَةٌ", "Sabbūratun", "Papan tulis", "🟩", "f!"], ["طَبَاشِيرُ", "Ṭabāshīru", "Kapur tulis", "🖍️", "m!"],
    ["مِقْلَمَةٌ", "Miqlamatun", "Tempat pensil", "🖊️", "f!"], ["مَدْرَسَةٌ", "Madrasatun", "Sekolah", "🏫", "f"],
    ["فَصْلٌ", "Faṣlun", "Kelas", "🏫", "m!"], ["بَابٌ", "Bābun", "Pintu", "🚪", "m"],
    ["نَافِذَةٌ", "Nāfidhatun", "Jendela", "🪟", "f"], ["سَاعَةٌ", "Sā‘atun", "Jam", "🕐", "f"]
  ]) },
  { id: "fruits", title: "Buah-buahan", arabicTitle: "الْفَوَاكِهُ", emoji: "🍎", color: "peach",
    description: "Ayo kenali buah yang enak dan menyehatkan!", words: build("fruits", [
    ["تُفَّاحَةٌ", "Tuffāḥatun", "Apel", "🍎", "f"], ["مَوْزٌ", "Mauzun", "Pisang", "🍌", "m"],
    ["بُرْتُقَالٌ", "Burtuqālun", "Jeruk", "🍊", "m"], ["عِنَبٌ", "‘Inabun", "Anggur", "🍇", "m"],
    ["فَرَاوِلَةٌ", "Farāwilatun", "Stroberi", "🍓", "f"], ["مَانْجَا", "Mānjā", "Mangga", "🥭", "f"],
    ["بَطِّيخٌ", "Baṭṭīkhun", "Semangka", "🍉", "m"], ["أَنَانَاسٌ", "Anānāsun", "Nanas", "🍍", "m"],
    ["كَرَزٌ", "Karazun", "Ceri", "🍒", "m"], ["لَيْمُونٌ", "Laimūnun", "Lemon", "🍋", "m"],
    ["كُمَّثْرَى", "Kummathrā", "Pir", "🍐", "f"], ["خَوْخٌ", "Khawkhun", "Persik", "🍑", "m"],
    ["جَوَّافَةٌ", "Jawwāfatun", "Jambu biji", "🍈", "f!"], ["بَابَايَا", "Bābāyā", "Pepaya", "🍈", "f!"],
    ["جَوْزُ الْهِنْدِ", "Jauzul-hindi", "Kelapa", "🥥", "m"], ["كِيوِي", "Kīwī", "Kiwi", "🥝", "m"],
    ["تُوتٌ", "Tūtun", "Beri", "🫐", "m"], ["تَمْرٌ", "Tamrun", "Kurma", "🌴", "m!"],
    ["رُمَّانٌ", "Rummānun", "Delima", "🔴", "m!"], ["شَمَّامٌ", "Shammāmun", "Melon", "🍈", "m"]
  ]) },
  { id: "animals", title: "Hewan", arabicTitle: "الْحَيَوَانَاتُ", emoji: "🐯", color: "mint",
    description: "Bertemu dengan hewan-hewan yang lucu!", words: build("animals", [
    ["قِطَّةٌ", "Qiṭṭatun", "Kucing", "🐱", "f"], ["كَلْبٌ", "Kalbun", "Anjing", "🐶", "m"],
    ["أَسَدٌ", "Asadun", "Singa", "🦁", "m"], ["فِيلٌ", "Fīlun", "Gajah", "🐘", "m"],
    ["طَائِرٌ", "Ṭā’irun", "Burung", "🐦", "m"], ["أَرْنَبٌ", "Arnabun", "Kelinci", "🐰", "m"],
    ["حِصَانٌ", "Ḥiṣānun", "Kuda", "🐴", "m"], ["بَقَرَةٌ", "Baqaratun", "Sapi", "🐮", "f"],
    ["مَاعِزٌ", "Mā‘izun", "Kambing", "🐐", "m"], ["خَرُوفٌ", "Kharūfun", "Domba", "🐑", "m"],
    ["دَجَاجَةٌ", "Dajājatun", "Ayam betina", "🐔", "f"], ["بَطَّةٌ", "Baṭṭatun", "Bebek", "🦆", "f"],
    ["سَمَكَةٌ", "Samakatun", "Ikan", "🐟", "f"], ["قِرْدٌ", "Qirdun", "Monyet", "🐒", "m"],
    ["زَرَافَةٌ", "Zarāfatun", "Jerapah", "🦒", "f"], ["نَمِرٌ", "Namirun", "Harimau", "🐯", "m"],
    ["جَمَلٌ", "Jamalun", "Unta", "🐪", "m"], ["ثُعْبَانٌ", "Thu‘bānun", "Ular", "🐍", "m"],
    ["فَرَاشَةٌ", "Farāshatun", "Kupu-kupu", "🦋", "f"], ["سُلَحْفَاةٌ", "Sulaḥfātun", "Kura-kura", "🐢", "f"]
  ]) },
  { id: "colors", title: "Warna", arabicTitle: "الْأَلْوَانُ", emoji: "🌈", color: "lilac",
    description: "Belajar menyebutkan warna di sekitarmu!", words: build("colors", [
    ["أَحْمَرُ", "Aḥmaru", "Merah", "🟥", "c"], ["أَزْرَقُ", "Azraqu", "Biru", "🟦", "c"],
    ["أَصْفَرُ", "Aṣfaru", "Kuning", "🟨", "c"], ["أَخْضَرُ", "Akhdaru", "Hijau", "🟩", "c"],
    ["أَبْيَضُ", "Abyaḍu", "Putih", "⬜", "c"], ["أَسْوَدُ", "Aswadu", "Hitam", "⬛", "c"],
    ["وَرْدِيٌّ", "Wardiyyun", "Merah muda", "🩷", "c"], ["بَنَفْسَجِيٌّ", "Banafsajiyyun", "Ungu", "🟪", "c"],
    ["بُرْتُقَالِيٌّ", "Burtuqāliyyun", "Jingga", "🟠", "c"], ["بُنِّيٌّ", "Bunniyyun", "Cokelat", "🟤", "c"],
    ["رَمَادِيٌّ", "Ramādiyyun", "Abu-abu", "🩶", "c"], ["ذَهَبِيٌّ", "Dhahabiyyun", "Emas", "🌟", "c!"],
    ["فِضِّيٌّ", "Fiḍḍiyyun", "Perak", "✨", "c!"], ["فَاتِحٌ", "Fātiḥun", "Terang / muda", "🌤️", "c!"],
    ["دَاكِنٌ", "Dākinun", "Gelap / tua", "🌙", "c!"], ["سَمَاوِيٌّ", "Samāwiyyun", "Biru langit", "🩵", "c"],
    ["لَوْنٌ", "Launun", "Warna", "🎨", "m!"], ["قَوْسُ قُزَحَ", "Qausu quzaḥa", "Pelangi", "🌈", "m"],
    ["مُلَوَّنٌ", "Mulawwanun", "Berwarna-warni", "🎨", "c!"], ["شَفَّافٌ", "Shaffāfun", "Bening", "🫧", "c!"]
  ]) },
  { id: "body", title: "Anggota Tubuh", arabicTitle: "أَعْضَاءُ الْجِسْمِ", emoji: "🧍", color: "pink",
    description: "Kenali bagian tubuh dari kepala sampai kaki!", words: build("body", [
    ["رَأْسٌ", "Ra’sun", "Kepala", "🙂", "m"], ["شَعْرٌ", "Sha‘run", "Rambut", "💇", "m!"],
    ["وَجْهٌ", "Wajhun", "Wajah", "😊", "m"], ["عَيْنٌ", "‘Ainun", "Mata", "👁️", "f"],
    ["أُذُنٌ", "Udhunun", "Telinga", "👂", "f"], ["أَنْفٌ", "Anfun", "Hidung", "👃", "m"],
    ["فَمٌ", "Famun", "Mulut", "👄", "m"], ["أَسْنَانٌ", "Asnānun", "Gigi", "🦷", "f"],
    ["لِسَانٌ", "Lisānun", "Lidah", "👅", "m"], ["رَقَبَةٌ", "Raqabatun", "Leher", "🧣", "f!"],
    ["كَتِفٌ", "Katifun", "Bahu", "💪", "f!"], ["يَدٌ", "Yadun", "Tangan", "✋", "f"],
    ["إِصْبَعٌ", "Iṣba‘un", "Jari", "☝️", "m"], ["بَطْنٌ", "Baṭnun", "Perut", "🧍", "m!"],
    ["ظَهْرٌ", "Ẓahrun", "Punggung", "🧍", "m!"], ["رِجْلٌ", "Rijlun", "Kaki", "🦵", "f"],
    ["قَدَمٌ", "Qadamun", "Telapak kaki", "🦶", "f"], ["رُكْبَةٌ", "Rukbatun", "Lutut", "🦵", "f!"],
    ["قَلْبٌ", "Qalbun", "Jantung", "❤️", "m"], ["صَدْرٌ", "Ṣadrun", "Dada", "🫁", "m!"]
  ]) },
  { id: "family", title: "Keluargaku", arabicTitle: "الْأُسْرَةُ", emoji: "👨‍👩‍👧‍👦", color: "yellow",
    description: "Kenali anggota keluarga dan orang-orang tersayang!", words: build("family", [
    ["أُسْرَةٌ", "Usratun", "Keluarga", "👨‍👩‍👧‍👦", "f", "هَذِهِ أُسْرَتِي", "Ini keluargaku."],
    ["أَبٌ", "Abun", "Ayah", "👨", "m!", "هَذَا أَبِي", "Ini ayahku."],
    ["أُمٌّ", "Ummun", "Ibu", "👩", "f!", "هَذِهِ أُمِّي", "Ini ibuku."],
    ["أَخٌ", "Akhun", "Saudara laki-laki", "🧑", "m!", "هَذَا أَخِي", "Ini saudara laki-lakiku."],
    ["أُخْتٌ", "Ukhtun", "Saudara perempuan", "👩‍🦱", "f!", "هَذِهِ أُخْتِي", "Ini saudara perempuanku."],
    ["جَدٌّ", "Jaddun", "Kakek", "👴", "m", "هَذَا جَدِّي", "Ini kakekku."],
    ["جَدَّةٌ", "Jaddatun", "Nenek", "👵", "f", "هَذِهِ جَدَّتِي", "Ini nenekku."],
    ["عَمٌّ", "‘Ammun", "Paman (dari ayah)", "🧔", "m!", "هَذَا عَمِّي", "Ini pamanku dari pihak ayah."],
    ["عَمَّةٌ", "‘Ammatun", "Bibi (dari ayah)", "👩‍🦰", "f!", "هَذِهِ عَمَّتِي", "Ini bibiku dari pihak ayah."],
    ["خَالٌ", "Khālun", "Paman (dari ibu)", "👨‍🦳", "m!", "هَذَا خَالِي", "Ini pamanku dari pihak ibu."],
    ["خَالَةٌ", "Khālatun", "Bibi (dari ibu)", "👩‍🦳", "f!", "هَذِهِ خَالَتِي", "Ini bibiku dari pihak ibu."],
    ["وَلَدٌ", "Waladun", "Anak laki-laki", "🧒", "m"], ["بِنْتٌ", "Bintun", "Anak perempuan", "👧", "f"],
    ["طِفْلٌ", "Ṭiflun", "Bayi / anak kecil", "👶", "m"],
    ["صَدِيقٌ", "Ṣadīqun", "Teman", "🧑‍🤝‍🧑", "m!", "هَذَا صَدِيقِي", "Ini temanku."],
    ["جَارٌ", "Jārun", "Tetangga", "🏘️", "m!", "هَذَا جَارِي", "Ini tetanggaku."],
    ["ضَيْفٌ", "Ḍaifun", "Tamu", "🙋", "m!"], ["رَجُلٌ", "Rajulun", "Laki-laki dewasa", "🧔‍♂️", "m!"],
    ["امْرَأَةٌ", "Imra’atun", "Perempuan dewasa", "🧕", "f!"],
    ["وَالِدَانِ", "Wālidāni", "Kedua orang tua", "👫", "m!", "هَذَانِ وَالِدَايَ", "Ini kedua orang tuaku."]
  ]) },
  { id: "house", title: "Rumahku", arabicTitle: "الْبَيْتُ", emoji: "🏠", color: "teal",
    description: "Jalan-jalan keliling rumah dan kenali isinya!", words: build("house", [
    ["بَيْتٌ", "Baitun", "Rumah", "🏠", "m"], ["غُرْفَةٌ", "Ghurfatun", "Kamar / ruangan", "🚪", "f!"],
    ["غُرْفَةُ النَّوْمِ", "Ghurfatun-nawmi", "Kamar tidur", "🛌", "f"],
    ["غُرْفَةُ الْجُلُوسِ", "Ghurfatul-julūsi", "Ruang tamu", "🪑", "f!"],
    ["مَطْبَخٌ", "Maṭbakhun", "Dapur", "🍳", "m"], ["حَمَّامٌ", "Ḥammāmun", "Kamar mandi", "🛁", "m"],
    ["حَدِيقَةٌ", "Ḥadīqatun", "Taman", "🌳", "f"], ["سَرِيرٌ", "Sarīrun", "Tempat tidur", "🛏️", "m"],
    ["كَنَبَةٌ", "Kanabatun", "Sofa", "🛋️", "f"], ["طَاوِلَةٌ", "Ṭāwilatun", "Meja makan", "🍽️", "f!"],
    ["مِصْبَاحٌ", "Miṣbāḥun", "Lampu", "💡", "m"], ["تِلْفَازٌ", "Tilfāzun", "Televisi", "📺", "m"],
    ["ثَلَّاجَةٌ", "Thallājatun", "Kulkas", "🧊", "f"], ["مِرْآةٌ", "Mir’ātun", "Cermin", "🪞", "f"],
    ["مِفْتَاحٌ", "Miftāḥun", "Kunci", "🔑", "m"], ["سُلَّمٌ", "Sullamun", "Tangga", "🪜", "m"],
    ["شُرْفَةٌ", "Shurfatun", "Balkon", "🌇", "f!"], ["جَرَسٌ", "Jarasun", "Bel", "🔔", "m"],
    ["مِكْنَسَةٌ", "Miknasatun", "Sapu", "🧹", "f"], ["صَابُونٌ", "Ṣābūnun", "Sabun", "🧼", "m"]
  ]) },
  { id: "food", title: "Makanan & Minuman", arabicTitle: "الطَّعَامُ وَالشَّرَابُ", emoji: "🍞", color: "coral",
    description: "Makanan dan minuman lezat untuk dicoba!", words: build("food", [
    ["خُبْزٌ", "Khubzun", "Roti", "🍞", "m"], ["أَرُزٌّ", "Aruzzun", "Nasi", "🍚", "m"],
    ["لَحْمٌ", "Laḥmun", "Daging", "🥩", "m"], ["دَجَاجٌ", "Dajājun", "Ayam (lauk)", "🍗", "m"],
    ["بَيْضٌ", "Baiḍun", "Telur", "🥚", "m"], ["جُبْنٌ", "Jubnun", "Keju", "🧀", "m"],
    ["حَلِيبٌ", "Ḥalībun", "Susu", "🥛", "m"], ["مَاءٌ", "Mā’un", "Air", "💧", "m"],
    ["عَصِيرٌ", "‘Aṣīrun", "Jus", "🧃", "m"], ["شَايٌ", "Shāyun", "Teh", "🍵", "m"],
    ["قَهْوَةٌ", "Qahwatun", "Kopi", "☕", "f"], ["سُكَّرٌ", "Sukkarun", "Gula", "🍬", "m!"],
    ["مِلْحٌ", "Milḥun", "Garam", "🧂", "m"], ["عَسَلٌ", "‘Asalun", "Madu", "🍯", "m"],
    ["شُورْبَةٌ", "Shūrbatun", "Sup", "🍲", "f"], ["سَلَطَةٌ", "Salaṭatun", "Salad", "🥗", "f"],
    ["بِيتْزَا", "Bītzā", "Pizza", "🍕", "f"], ["كَعْكَةٌ", "Ka‘katun", "Kue", "🍰", "f"],
    ["بَطَاطِسُ", "Baṭāṭisu", "Kentang", "🥔", "m"], ["طَمَاطِمُ", "Ṭamāṭimu", "Tomat", "🍅", "m"]
  ]) },
  { id: "jobs", title: "Profesi", arabicTitle: "الْمِهَنُ", emoji: "👷", color: "indigo",
    description: "Siapa yang bekerja di sekitarmu? Ayo kenali profesi!", words: build("jobs", [
    ["مُدَرِّسٌ", "Mudarrisun", "Guru (laki-laki)", "👨‍🏫", "pm"], ["مُدَرِّسَةٌ", "Mudarrisatun", "Guru (perempuan)", "👩‍🏫", "pf"],
    ["طَبِيبٌ", "Ṭabībun", "Dokter", "👨‍⚕️", "pm"], ["مُمَرِّضَةٌ", "Mumarriḍatun", "Perawat (perempuan)", "💉", "pf!"],
    ["طَالِبٌ", "Ṭālibun", "Siswa", "🧑‍🎓", "pm"], ["طَالِبَةٌ", "Ṭālibatun", "Siswi", "👩‍🎓", "pf"],
    ["شُرْطِيٌّ", "Shurṭiyyun", "Polisi", "👮", "pm"], ["جُنْدِيٌّ", "Jundiyyun", "Tentara", "🪖", "pm"],
    ["طَيَّارٌ", "Ṭayyārun", "Pilot", "👨‍✈️", "pm"], ["سَائِقٌ", "Sā’iqun", "Sopir", "🚕", "pm!"],
    ["فَلَّاحٌ", "Fallāḥun", "Petani", "🧑‍🌾", "pm"], ["طَبَّاخٌ", "Ṭabbākhun", "Juru masak", "👨‍🍳", "pm"],
    ["تَاجِرٌ", "Tājirun", "Pedagang", "🛍️", "pm!"], ["نَجَّارٌ", "Najjārun", "Tukang kayu", "🪚", "pm!"],
    ["خَيَّاطٌ", "Khayyāṭun", "Penjahit", "🧵", "pm!"], ["رَسَّامٌ", "Rassāmun", "Pelukis", "🎨", "pm!"],
    ["مُهَنْدِسٌ", "Muhandisun", "Insinyur", "👷", "pm"], ["حَلَّاقٌ", "Ḥallāqun", "Tukang cukur", "💈", "pm!"],
    ["إِمَامٌ", "Imāmun", "Imam", "🕌", "pm!"], ["رَجُلُ الْإِطْفَاءِ", "Rajulul-iṭfā’i", "Pemadam kebakaran", "🚒", "pm!"]
  ]) }
];

export const allWords: Word[] = lessons.flatMap((l) => l.words);
const wordMap = new Map(allWords.map((w) => [w.id, w]));
export const getWord = (id: string) => wordMap.get(id);
export const getLesson = (id: string) => lessons.find((l) => l.id === id);
export const WORDS_PER_CHAPTER = 20;
