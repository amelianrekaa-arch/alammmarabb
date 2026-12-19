export type WordItem = {
  id: string;
  arabic: string;
  meaning: string;
  pronunciation: string;
  emoji: string;
  exampleArabic?: string;
  exampleMeaning?: string;
};

export type QuizQuestion = {
  id: string;
  type: "meaning-to-arabic" | "arabic-to-meaning" | "emoji-to-arabic" | "sentence-complete";
  question: string;
  arabicPrompt?: string;
  emojiPrompt?: string;
  answer: string;
  choices: string[];
  explanation: string;
};

export type Lesson = {
  chapter: number;
  slug: string;
  title: string;
  arabic: string;
  subtitle: string;
  emoji: string;
  color: string;
  words: WordItem[];
  dialogues: {
    speaker: string;
    arabic: string;
    pronunciation: string;
    meaning: string;
  }[];
  evaluations: QuizQuestion[];
};

export const lessons: Lesson[] = [
  {
    chapter: 1,
    slug: "school",
    title: "Bab 1: Dunia Sekolah",
    arabic: "عَالَمُ الْمَدْرَسَةِ",
    subtitle: "Kenali benda-benda dan ruangan di sekolah",
    emoji: "🎒",
    color: "bg-sky",
    words: [
      { id: "sch-1", arabic: "كِتَابٌ", meaning: "Buku", pronunciation: "Kitaabun", emoji: "📘", exampleArabic: "هَذَا كِتَابٌ جَدِيدٌ", exampleMeaning: "Ini buku baru" },
      { id: "sch-2", arabic: "قَلَمٌ", meaning: "Pulpen", pronunciation: "Qalamun", emoji: "🖊️", exampleArabic: "عِنْدِي قَلَمٌ أَزْرَقُ", exampleMeaning: "Saya punya pulpen biru" },
      { id: "sch-3", arabic: "حَقِيبَةٌ", meaning: "Tas", pronunciation: "Haqiibatun", emoji: "🎒", exampleArabic: "الْكِتَابُ فِي الْحَقِيبَةِ", exampleMeaning: "Buku di dalam tas" },
      { id: "sch-4", arabic: "مِمْحَاةٌ", meaning: "Penghapus", pronunciation: "Mimhaatun", emoji: "🧽", exampleArabic: "هَذِهِ مِمْحَاةٌ صَغِيرَةٌ", exampleMeaning: "Ini penghapus kecil" },
      { id: "sch-5", arabic: "مِسْطَرَةٌ", meaning: "Penggaris", pronunciation: "Mistaratun", emoji: "📏", exampleArabic: "الْمِسْطَرَةُ طَوِيلَةٌ", exampleMeaning: "Penggaris itu panjang" },
      { id: "sch-6", arabic: "سَبُّورَةٌ", meaning: "Papan Tulis", pronunciation: "Sabbuuratun", emoji: "🟩", exampleArabic: "السَّبُّورَةُ فِي الْفَصْلِ", exampleMeaning: "Papan tulis di dalam kelas" },
      { id: "sch-7", arabic: "مَكْتَبٌ", meaning: "Meja", pronunciation: "Maktabun", emoji: "🪑", exampleArabic: "الْقَلَمُ عَلَى الْمَكْتَبِ", exampleMeaning: "Pulpen di atas meja" },
      { id: "sch-8", arabic: "كُرْسِيٌّ", meaning: "Kursi", pronunciation: "Kursiyyun", emoji: "💺", exampleArabic: "أَجْلِسُ عَلَى الْكُرْسِيِّ", exampleMeaning: "Saya duduk di atas kursi" },
      { id: "sch-9", arabic: "فَصْلٌ", meaning: "Kelas", pronunciation: "Fashlun", emoji: "🏫", exampleArabic: "فَصْلِي نَظِيفٌ", exampleMeaning: "Kelasku bersih" },
      { id: "sch-10", arabic: "مُعَلِّمٌ", meaning: "Guru", pronunciation: "Mu'allimun", emoji: "👨‍🏫", exampleArabic: "الْمُعَلِّمُ يَشْرَحُ الدَّرْسَ", exampleMeaning: "Guru menjelaskan pelajaran" }
    ],
    dialogues: [
      { speaker: "Ahmad", arabic: "مَا هَذَا يَا عَلِيُّ؟", pronunciation: "Maa haadzaa yaa 'Aliyyu?", meaning: "Apa ini wahai Ali?" },
      { speaker: "Ali", arabic: "هَذَا كِتَابٌ وَهَذِهِ حَقِيبَةٌ.", pronunciation: "Haadzaa kitaabun wa haadzihi haqiibatun.", meaning: "Ini sebuah buku dan ini sebuah tas." }
    ],
    evaluations: [
      {
        id: "ev-sch-1",
        type: "arabic-to-meaning",
        question: "Apa arti dari kosakata Bahasa Arab berikut?",
        arabicPrompt: "سَبُّورَةٌ",
        answer: "Papan Tulis",
        choices: ["Papan Tulis", "Penghapus", "Penggaris", "Kursi"],
        explanation: "سَبُّورَةٌ (Sabbuuratun) artinya Papan Tulis."
      },
      {
        id: "ev-sch-2",
        type: "emoji-to-arabic",
        question: "Pilih Bahasa Arab yang tepat untuk gambar ini:",
        emojiPrompt: "🎒",
        answer: "حَقِيبَةٌ",
        choices: ["كِتَابٌ", "حَقِيبَةٌ", "قَلَمٌ", "فَصْلٌ"],
        explanation: "Tas dalam Bahasa Arab adalah حَقِيبَةٌ (Haqiibatun)."
      },
      {
        id: "ev-sch-3",
        type: "meaning-to-arabic",
        question: "Bahasa Arab dari 'Guru' adalah...",
        answer: "مُعَلِّمٌ",
        choices: ["مُعَلِّمٌ", "مَكْتَبٌ", "كُرْسِيٌّ", "مِسْطَرَةٌ"],
        explanation: "مُعَلِّمٌ (Mu'allimun) berarti Guru."
      },
      {
        id: "ev-sch-4",
        type: "arabic-to-meaning",
        question: "Apa arti kata berikut ini?",
        arabicPrompt: "مِمْحَاةٌ",
        answer: "Penghapus",
        choices: ["Buku", "Kelas", "Penghapus", "Meja"],
        explanation: "مِمْحَاةٌ (Mimhaatun) artinya Penghapus."
      },
      {
        id: "ev-sch-5",
        type: "sentence-complete",
        question: "Lengkapi kalimat: هَذَا ... (Ini sebuah pulpen)",
        arabicPrompt: "هَذَا ...",
        answer: "قَلَمٌ",
        choices: ["قَلَمٌ", "حَقِيبَةٌ", "سَبُّورَةٌ", "مِسْطَرَةٌ"],
        explanation: "هَذَا digunakan untuk kata benda mudzakkar (tanpa ta marbuthah) seperti قَلَمٌ."
      }
    ]
  },
  {
    chapter: 2,
    slug: "animals",
    title: "Bab 2: Dunia Hewan",
    arabic: "عَالَمُ الْحَيَوَانَاتِ",
    subtitle: "Ayo berkenalan dengan berbagai macam hewan",
    emoji: "🦁",
    color: "bg-mint",
    words: [
      { id: "ani-1", arabic: "أَسَدٌ", meaning: "Singa", pronunciation: "Asadun", emoji: "🦁", exampleArabic: "الْأَسَدُ مَلِكُ الْغَابَةِ", exampleMeaning: "Singa adalah raja hutan" },
      { id: "ani-2", arabic: "فِيلٌ", meaning: "Gajah", pronunciation: "Fiilun", emoji: "🐘", exampleArabic: "الْفِيلُ حَيَوَانٌ كَبِيرٌ", exampleMeaning: "Gajah adalah hewan yang besar" },
      { id: "ani-3", arabic: "أَرْنَبٌ", meaning: "Kelinci", pronunciation: "Arnabun", emoji: "🐰", exampleArabic: "الْأَرْنَبُ يَأْكُلُ الْجَزَرَ", exampleMeaning: "Kelinci makan wortel" },
      { id: "ani-4", arabic: "قِطَّةٌ", meaning: "Kucing", pronunciation: "Qiththatun", emoji: "🐱", exampleArabic: "الْقِطَّةُ جَمِيلَةٌ جِدًّا", exampleMeaning: "Kucing itu sangat lucu" },
      { id: "ani-5", arabic: "طَائِرٌ", meaning: "Burung", pronunciation: "Thaa-irun", emoji: "🐦", exampleArabic: "الطَّائِرُ يَطِيرُ فِي السَّمَاءِ", exampleMeaning: "Burung terbang di langit" },
      { id: "ani-6", arabic: "سَمَكٌ", meaning: "Ikan", pronunciation: "Samakun", emoji: "🐟", exampleArabic: "السَّمَكُ يَسْبَحُ فِي الْمَاءِ", exampleMeaning: "Ikan berenang di air" },
      { id: "ani-7", arabic: "جَمَلٌ", meaning: "Unta", pronunciation: "Jamalun", emoji: "🐪", exampleArabic: "الْجَمَلُ فِي الصَّحْرَاءِ", exampleMeaning: "Unta berada di padang pasir" },
      { id: "ani-8", arabic: "بَقَرَةٌ", meaning: "Sapi", pronunciation: "Baqaratun", emoji: "🐄", exampleArabic: "الْبَقَرَةُ تُعْطِي الْحَلِيبَ", exampleMeaning: "Sapi menghasilkan susu" },
      { id: "ani-9", arabic: "دَجَاجَةٌ", meaning: "Ayam", pronunciation: "Dajaajatun", emoji: "🐔", exampleArabic: "الدَّجَاجَةُ تَبِيضُ", exampleMeaning: "Ayam bertelur" },
      { id: "ani-10", arabic: "فَرَاشَةٌ", meaning: "Kupu-kupu", pronunciation: "Faraasyatun", emoji: "🦋", exampleArabic: "الْفَرَاشَةُ مُلَوَّنَةٌ", exampleMeaning: "Kupu-kupu itu berwarna-warni" }
    ],
    dialogues: [
      { speaker: "Fatimah", arabic: "انْظُرْ! مَا ذَلِكَ؟", pronunciation: "Unzhur! Maa dzaalika?", meaning: "Lihat! Apa itu?" },
      { speaker: "Zaid", arabic: "ذَلِكَ فِيلٌ كَبِيرٌ وَأَرْنَبٌ صَغِيرٌ.", pronunciation: "Dzaalika fiilun kabiirun wa arnabun shaghiirun.", meaning: "Itu gajah yang besar dan kelinci yang kecil." }
    ],
    evaluations: [
      {
        id: "ev-ani-1",
        type: "emoji-to-arabic",
        question: "Apa Bahasa Arab untuk hewan ini?",
        emojiPrompt: "🐪",
        answer: "جَمَلٌ",
        choices: ["جَمَلٌ", "فِيلٌ", "أَسَدٌ", "سَمَكٌ"],
        explanation: "جَمَلٌ (Jamalun) artinya Unta."
      },
      {
        id: "ev-ani-2",
        type: "arabic-to-meaning",
        question: "Apa arti kosakata berikut?",
        arabicPrompt: "فَرَاشَةٌ",
        answer: "Kupu-kupu",
        choices: ["Burung", "Ayam", "Kupu-kupu", "Kucing"],
        explanation: "فَرَاشَةٌ (Faraasyatun) artinya Kupu-kupu."
      },
      {
        id: "ev-ani-3",
        type: "meaning-to-arabic",
        question: "Bahasa Arab dari 'Ikan' adalah...",
        answer: "سَمَكٌ",
        choices: ["بَقَرَةٌ", "سَمَكٌ", "أَرْنَبٌ", "طَائِرٌ"],
        explanation: "سَمَكٌ (Samakun) artinya Ikan."
      },
      {
        id: "ev-ani-4",
        type: "arabic-to-meaning",
        question: "Hewan apakah yang dimaksud kata ini?",
        arabicPrompt: "بَقَرَةٌ",
        answer: "Sapi",
        choices: ["Singa", "Gajah", "Sapi", "Ayam"],
        explanation: "بَقَرَةٌ (Baqaratun) artinya Sapi."
      },
      {
        id: "ev-ani-5",
        type: "sentence-complete",
        question: "Lengkapi: ... يَطِيرُ فِي السَّمَاءِ (Burung terbang di langit)",
        arabicPrompt: "... يَطِيرُ فِي السَّمَاءِ",
        answer: "الطَّائِرُ",
        choices: ["الطَّائِرُ", "السَّمَكُ", "الْفِيلُ", "الْجَمَلُ"],
        explanation: "الطَّائِرُ (Ath-thaa-iru) artinya Burung."
      }
    ]
  },
  {
    chapter: 3,
    slug: "fruits",
    title: "Bab 3: Dunia Buah & Makanan",
    arabic: "عَالَمُ الْفَوَاكِهِ",
    subtitle: "Buah-buahan segar dan sehat dalam Bahasa Arab",
    emoji: "🍉",
    color: "bg-coral",
    words: [
      { id: "fru-1", arabic: "تُفَّاحَةٌ", meaning: "Apel", pronunciation: "Tuffaahatun", emoji: "🍎", exampleArabic: "التُّفَّاحَةُ حَمْرَاءُ", exampleMeaning: "Apel itu berwarna merah" },
      { id: "fru-2", arabic: "مَوْزٌ", meaning: "Pisang", pronunciation: "Mauzun", emoji: "🍌", exampleArabic: "أُحِبُّ الْمَوْزَ الْحُلْوَ", exampleMeaning: "Aku suka pisang yang manis" },
      { id: "fru-3", arabic: "بُرْتُقَالٌ", meaning: "Jeruk", pronunciation: "Burtuqaalun", emoji: "🍊", exampleArabic: "عَصِيرُ الْبُرْتُقَالِ لَذِيذٌ", exampleMeaning: "Jus jeruk itu lezat" },
      { id: "fru-4", arabic: "عِنَبٌ", meaning: "Anggur", pronunciation: "Inabun", emoji: "🍇", exampleArabic: "الْعِنَبُ لَوْنُهُ بَنَفْسَجِيٌّ", exampleMeaning: "Anggur warnanya ungu" },
      { id: "fru-5", arabic: "بِطِّيخٌ", meaning: "Semangka", pronunciation: "Biththiikhun", emoji: "🍉", exampleArabic: "الْبِطِّيخُ مُنْعِشٌ", exampleMeaning: "Semangka itu menyegarkan" },
      { id: "fru-6", arabic: "مَانْجُو", meaning: "Mangga", pronunciation: "Maanjuu", emoji: "🥭", exampleArabic: "الْمَانْجُو فَاكِهَةٌ لَذِيذَةٌ", exampleMeaning: "Mangga adalah buah yang lezat" },
      { id: "fru-7", arabic: "فَرَاوِلَةٌ", meaning: "Stroberi", pronunciation: "Faraawilatun", emoji: "🍓", exampleArabic: "الْفَرَاوِلَةُ صَغِيرَةٌ وَحَمْرَاءُ", exampleMeaning: "Stroberi kecil dan merah" },
      { id: "fru-8", arabic: "أَنَانَاسٌ", meaning: "Nanas", pronunciation: "Anaanaasun", emoji: "🍍", exampleArabic: "الْأَنَانَاسُ أَصْفَرُ", exampleMeaning: "Nanas berwarna kuning" },
      { id: "fru-9", arabic: "تَمْرٌ", meaning: "Kurma", pronunciation: "Tamrun", emoji: "🌴", exampleArabic: "التَّمْرُ مُفِيدٌ لِلْجِسْمِ", exampleMeaning: "Kurma bermanfaat bagi tubuh" },
      { id: "fru-10", arabic: "جَوَّافَةٌ", meaning: "Jambu Biji", pronunciation: "Jawwaafatun", emoji: "🍐", exampleArabic: "هَذِهِ جَوَّافَةٌ طَازَجَةٌ", exampleMeaning: "Ini jambu biji yang segar" }
    ],
    dialogues: [
      { speaker: "Ibu", arabic: "مَاذَا تُحِبُّ مِنَ الْفَوَاكِهِ؟", pronunciation: "Maadzaa tuhibbu minal fawaakihi?", meaning: "Buah apa yang kamu suka?" },
      { speaker: "Hasan", arabic: "أُحِبُّ التُّفَّاحَةَ وَالتَّمْرَ.", pronunciation: "Uhibbut tuffaahata wat tamra.", meaning: "Aku suka apel dan kurma." }
    ],
    evaluations: [
      {
        id: "ev-fru-1",
        type: "arabic-to-meaning",
        question: "Apa arti dari kata berikut?",
        arabicPrompt: "تَمْرٌ",
        answer: "Kurma",
        choices: ["Kurma", "Anggur", "Stroberi", "Semangka"],
        explanation: "تَمْرٌ (Tamrun) artinya Kurma."
      },
      {
        id: "ev-fru-2",
        type: "emoji-to-arabic",
        question: "Pilih Bahasa Arab untuk buah ini:",
        emojiPrompt: "🍓",
        answer: "فَرَاوِلَةٌ",
        choices: ["فَرَاوِلَةٌ", "بِطِّيخٌ", "مَوْزٌ", "بُرْتُقَالٌ"],
        explanation: "فَرَاوِلَةٌ (Faraawilatun) artinya Stroberi."
      },
      {
        id: "ev-fru-3",
        type: "meaning-to-arabic",
        question: "Bahasa Arab dari 'Nanas' adalah...",
        answer: "أَنَانَاسٌ",
        choices: ["عِنَبٌ", "أَنَانَاسٌ", "تُفَّاحَةٌ", "مَانْجُو"],
        explanation: "أَنَانَاسٌ (Anaanaasun) artinya Nanas."
      },
      {
        id: "ev-fru-4",
        type: "arabic-to-meaning",
        question: "Buah apakah ini?",
        arabicPrompt: "بِطِّيخٌ",
        answer: "Semangka",
        choices: ["Pisang", "Jeruk", "Semangka", "Mangga"],
        explanation: "بِطِّيخٌ (Biththiikhun) artinya Semangka."
      },
      {
        id: "ev-fru-5",
        type: "sentence-complete",
        question: "Lengkapi: أُحِبُّ ... (Aku suka anggur)",
        arabicPrompt: "أُحِبُّ ...",
        answer: "الْعِنَبَ",
        choices: ["الْعِنَبَ", "الْمَوْزَ", "التَّمْرَ", "الْمَانْجُو"],
        explanation: "الْعِنَبَ (Al-'inaba) artinya Anggur."
      }
    ]
  },
  {
    chapter: 4,
    slug: "family",
    title: "Bab 4: Dunia Keluarga",
    arabic: "عَالَمُ الْأُسْرَةِ",
    subtitle: "Kenali panggilan anggota keluarga tercinta",
    emoji: "👨‍👩‍👧‍👦",
    color: "bg-lilac",
    words: [
      { id: "fam-1", arabic: "أَبٌ", meaning: "Ayah", pronunciation: "Abun", emoji: "👨", exampleArabic: "أَبِي يَذْهَبُ إِلَى الْعَمَلِ", exampleMeaning: "Ayahku pergi bekerja" },
      { id: "fam-2", arabic: "أُمٌّ", meaning: "Ibu", pronunciation: "Ummun", emoji: "👩", exampleArabic: "أُمِّي تَطْبُخُ الطَّعَامَ", exampleMeaning: "Ibuku memasak makanan" },
      { id: "fam-3", arabic: "أَخٌ", meaning: "Saudara Laki-laki", pronunciation: "Akhun", emoji: "👦", exampleArabic: "هَذَا أَخِي الصَّغِيرُ", exampleMeaning: "Ini adik laki-lakiku" },
      { id: "fam-4", arabic: "أُخْتٌ", meaning: "Saudara Perempuan", pronunciation: "Ukhtun", emoji: "👧", exampleArabic: "هَذِهِ أُخْتِي الْكَبِيرَةُ", exampleMeaning: "Ini kakak perempuanku" },
      { id: "fam-5", arabic: "جَدٌّ", meaning: "Kakek", pronunciation: "Jaddun", emoji: "👴", exampleArabic: "جَدِّي يَقْرَأُ الْقُرْآنَ", exampleMeaning: "Kakekku membaca Al-Qur'an" },
      { id: "fam-6", arabic: "جَدَّةٌ", meaning: "Nenek", pronunciation: "Jaddatun", emoji: "👵", exampleArabic: "جَدَّتِي حَنُونَةٌ", exampleMeaning: "Nenekku penyayang" },
      { id: "fam-7", arabic: "عَمٌّ", meaning: "Paman", pronunciation: "'Ammun", emoji: "🧔", exampleArabic: "عَمِّي يَسْكُنُ فِي الْقَرْيَةِ", exampleMeaning: "Pamanku tinggal di desa" },
      { id: "fam-8", arabic: "عَمَّةٌ", meaning: "Bibi", pronunciation: "'Ammatun", emoji: "🧕", exampleArabic: "عَمَّتِي مُعَلِّمَةٌ", exampleMeaning: "Bibiku seorang guru" },
      { id: "fam-9", arabic: "طِفْلٌ", meaning: "Bayi / Anak Kecil", pronunciation: "Thiflun", emoji: "👶", exampleArabic: "الطِّفْلُ يَبْتَسِمُ", exampleMeaning: "Bayi itu tersenyum" },
      { id: "fam-10", arabic: "أُسْرَةٌ", meaning: "Keluarga", pronunciation: "Usratun", emoji: "🏡", exampleArabic: "أُحِبُّ أُسْرَتِي كَثِيرًا", exampleMeaning: "Aku sangat mencintai keluargaku" }
    ],
    dialogues: [
      { speaker: "Salma", arabic: "مَنْ هَذِهِ يَا مَرْيَمُ؟", pronunciation: "Man haadzihi yaa Maryamu?", meaning: "Siapa ini wahai Maryam?" },
      { speaker: "Maryam", arabic: "هَذِهِ جَدَّتِي وَهَذَا جَدِّي.", pronunciation: "Haadzihi jaddatii wa haadzaa jaddii.", meaning: "Ini nenekku dan ini kakekku." }
    ],
    evaluations: [
      {
        id: "ev-fam-1",
        type: "arabic-to-meaning",
        question: "Siapakah yang dimaksud kata berikut?",
        arabicPrompt: "جَدَّةٌ",
        answer: "Nenek",
        choices: ["Ibu", "Nenek", "Bibi", "Saudara Perempuan"],
        explanation: "جَدَّةٌ (Jaddatun) artinya Nenek."
      },
      {
        id: "ev-fam-2",
        type: "meaning-to-arabic",
        question: "Bahasa Arab dari 'Paman' adalah...",
        answer: "عَمٌّ",
        choices: ["عَمٌّ", "جَدٌّ", "أَخٌ", "أَبٌ"],
        explanation: "عَمٌّ ('Ammun) artinya Paman."
      },
      {
        id: "ev-fam-3",
        type: "emoji-to-arabic",
        question: "Pilih kata yang tepat untuk gambar keluarga:",
        emojiPrompt: "🏡",
        answer: "أُسْرَةٌ",
        choices: ["أُسْرَةٌ", "طِفْلٌ", "أُمٌّ", "عَمَّةٌ"],
        explanation: "أُسْرَةٌ (Usratun) artinya Keluarga."
      },
      {
        id: "ev-fam-4",
        type: "arabic-to-meaning",
        question: "Apa arti dari kata berikut?",
        arabicPrompt: "أُخْتٌ",
        answer: "Saudara Perempuan",
        choices: ["Saudara Laki-laki", "Saudara Perempuan", "Bibi", "Ibu"],
        explanation: "أُخْتٌ (Ukhtun) artinya Saudara Perempuan."
      },
      {
        id: "ev-fam-5",
        type: "sentence-complete",
        question: "Lengkapi: هَذَا ... (Ini ayahku)",
        arabicPrompt: "هَذَا ...",
        answer: "أَبِي",
        choices: ["أَبِي", "أُمِّي", "جَدَّتِي", "أُخْتِي"],
        explanation: "هَذَا digunakan untuk laki-laki, sehingga pasangannya adalah أَبِي (Ayahku)."
      }
    ]
  },
  {
    chapter: 5,
    slug: "numbers",
    title: "Bab 5: Dunia Angka 1–10",
    arabic: "عَالَمُ الْأَرْقَامِ",
    subtitle: "Berhitung dari satu sampai sepuluh dalam Bahasa Arab",
    emoji: "🔢",
    color: "bg-mango",
    words: [
      { id: "num-1", arabic: "وَاحِدٌ", meaning: "Satu (1)", pronunciation: "Waahidun", emoji: "1️⃣", exampleArabic: "عِنْدِي قَلَمٌ وَاحِدٌ", exampleMeaning: "Saya punya satu pulpen" },
      { id: "num-2", arabic: "اِثْنَانِ", meaning: "Dua (2)", pronunciation: "Itsnaani", emoji: "2️⃣", exampleArabic: "عِنْدِي كِتَابَانِ اثْنَانِ", exampleMeaning: "Saya punya dua buku" },
      { id: "num-3", arabic: "ثَلَاثَةٌ", meaning: "Tiga (3)", pronunciation: "Tsalaatsatun", emoji: "3️⃣", exampleArabic: "ثَلَاثَةُ أَقْلَامٍ", exampleMeaning: "Tiga buah pulpen" },
      { id: "num-4", arabic: "أَرْبَعَةٌ", meaning: "Empat (4)", pronunciation: "Arba'atun", emoji: "4️⃣", exampleArabic: "أَرْبَعَةُ كُتُبٍ", exampleMeaning: "Empat buah buku" },
      { id: "num-5", arabic: "خَمْسَةٌ", meaning: "Lima (5)", pronunciation: "Khamsatun", emoji: "5️⃣", exampleArabic: "خَمْسُ أَصَابِعَ", exampleMeaning: "Lima jari" },
      { id: "num-6", arabic: "سِتَّةٌ", meaning: "Enam (6)", pronunciation: "Sittatun", emoji: "6️⃣", exampleArabic: "سِتُّ تُفَّاحَاتٍ", exampleMeaning: "Enam buah apel" },
      { id: "num-7", arabic: "سَبْعَةٌ", meaning: "Tujuh (7)", pronunciation: "Sab'atun", emoji: "7️⃣", exampleArabic: "سَبْعَةُ أَيَّامٍ", exampleMeaning: "Tujuh hari" },
      { id: "num-8", arabic: "ثَمَانِيَةٌ", meaning: "Delapan (8)", pronunciation: "Tsamaaniyatun", emoji: "8️⃣", exampleArabic: "ثَمَانِي سَاعَاتٍ", exampleMeaning: "Delapan jam" },
      { id: "num-9", arabic: "تِسْعَةٌ", meaning: "Sembilan (9)", pronunciation: "Tis'atun", emoji: "9️⃣", exampleArabic: "تِسْعُ نَجْمَاتٍ", exampleMeaning: "Sembilan bintang" },
      { id: "num-10", arabic: "عَشَرَةٌ", meaning: "Sepuluh (10)", pronunciation: "'Asyaratun", emoji: "🔟", exampleArabic: "عَشَرَةُ طُلَّابٍ", exampleMeaning: "Sepuluh siswa" }
    ],
    dialogues: [
      { speaker: "Guru", arabic: "كَمْ كِتَابًا عِنْدَكَ؟", pronunciation: "Kam kitaaban 'indaka?", meaning: "Berapa buku yang kamu miliki?" },
      { speaker: "Umar", arabic: "عِنْدِي سَبْعَةُ كُتُبٍ.", pronunciation: "'Indii sab'atu kutubin.", meaning: "Saya memiliki tujuh buku." }
    ],
    evaluations: [
      {
        id: "ev-num-1",
        type: "arabic-to-meaning",
        question: "Angka berapakah kata Bahasa Arab ini?",
        arabicPrompt: "سَبْعَةٌ",
        answer: "Tujuh (7)",
        choices: ["Enam (6)", "Tujuh (7)", "Delapan (8)", "Sembilan (9)"],
        explanation: "سَبْعَةٌ (Sab'atun) artinya Tujuh (7)."
      },
      {
        id: "ev-num-2",
        type: "meaning-to-arabic",
        question: "Bahasa Arab dari angka 'Sepuluh (10)' adalah...",
        answer: "عَشَرَةٌ",
        choices: ["خَمْسَةٌ", "تِسْعَةٌ", "عَشَرَةٌ", "ثَمَانِيَةٌ"],
        explanation: "عَشَرَةٌ ('Asyaratun) artinya Sepuluh (10)."
      },
      {
        id: "ev-num-3",
        type: "emoji-to-arabic",
        question: "Pilih kata Bahasa Arab untuk angka berikut:",
        emojiPrompt: "8️⃣",
        answer: "ثَمَانِيَةٌ",
        choices: ["ثَلَاثَةٌ", "ثَمَانِيَةٌ", "سِتَّةٌ", "أَرْبَعَةٌ"],
        explanation: "ثَمَانِيَةٌ (Tsamaaniyatun) artinya Delapan (8)."
      },
      {
        id: "ev-num-4",
        type: "arabic-to-meaning",
        question: "Berapakah nilai dari angka ini?",
        arabicPrompt: "تِسْعَةٌ",
        answer: "Sembilan (9)",
        choices: ["Empat (4)", "Lima (5)", "Sembilan (9)", "Sepuluh (10)"],
        explanation: "تِسْعَةٌ (Tis'atun) artinya Sembilan (9)."
      },
      {
        id: "ev-num-5",
        type: "sentence-complete",
        question: "Urutan angka setelah خَمْسَةٌ (5) adalah...",
        arabicPrompt: "خَمْسَةٌ ، ... ، سَبْعَةٌ",
        answer: "سِتَّةٌ",
        choices: ["سِتَّةٌ", "أَرْبَعَةٌ", "ثَمَانِيَةٌ", "اِثْنَانِ"],
        explanation: "Setelah 5 (خَمْسَةٌ) adalah 6 (سِتَّةٌ)."
      }
    ]
  }
];

export function speakArabic(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-SA";
  utterance.rate = 0.78;
  window.speechSynthesis.speak(utterance);
}
