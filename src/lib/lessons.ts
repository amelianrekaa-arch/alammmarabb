export type Word = { arabic: string; latin: string; meaning: string; emoji: string; sentence: string };
export type Lesson = { id: string; title: string; arabicTitle: string; emoji: string; color: string; description: string; words: Word[] };
export const lessons: Lesson[] = [
 { id:"fruits", title:"Buah-buahan", arabicTitle:"الْفَوَاكِهُ", emoji:"🍎", color:"peach", description:"Kenali buah-buahan yang lezat!", words:[
  {arabic:"تُفَّاحَةٌ",latin:"Tuffāḥatun",meaning:"Apel",emoji:"🍎",sentence:"هَذِهِ تُفَّاحَةٌ"},
  {arabic:"مَوْزٌ",latin:"Mauzun",meaning:"Pisang",emoji:"🍌",sentence:"هَذَا مَوْزٌ"},
  {arabic:"بُرْتُقَالٌ",latin:"Burtuqālun",meaning:"Jeruk",emoji:"🍊",sentence:"هَذَا بُرْتُقَالٌ"},
  {arabic:"عِنَبٌ",latin:"‘Inabun",meaning:"Anggur",emoji:"🍇",sentence:"هَذَا عِنَبٌ"},
  {arabic:"فَرَاوِلَةٌ",latin:"Farāwilatun",meaning:"Stroberi",emoji:"🍓",sentence:"هَذِهِ فَرَاوِلَةٌ"}
 ]},
 { id:"animals", title:"Hewan", arabicTitle:"الْحَيَوَانَاتُ", emoji:"🐯", color:"mint", description:"Ayo berteman dengan hewan!", words:[
  {arabic:"قِطَّةٌ",latin:"Qiṭṭatun",meaning:"Kucing",emoji:"🐱",sentence:"هَذِهِ قِطَّةٌ"},
  {arabic:"كَلْبٌ",latin:"Kalbun",meaning:"Anjing",emoji:"🐶",sentence:"هَذَا كَلْبٌ"},
  {arabic:"أَسَدٌ",latin:"Asadun",meaning:"Singa",emoji:"🦁",sentence:"هَذَا أَسَدٌ"},
  {arabic:"فِيلٌ",latin:"Fīlun",meaning:"Gajah",emoji:"🐘",sentence:"هَذَا فِيلٌ"},
  {arabic:"طَائِرٌ",latin:"Ṭā’irun",meaning:"Burung",emoji:"🐦",sentence:"هَذَا طَائِرٌ"}
 ]},
 { id:"school", title:"Benda di Sekolah", arabicTitle:"أَشْيَاءُ الْمَدْرَسَةِ", emoji:"🎒", color:"blue", description:"Temukan benda di dalam kelas!", words:[
  {arabic:"كِتَابٌ",latin:"Kitābun",meaning:"Buku",emoji:"📘",sentence:"هَذَا كِتَابٌ"},
  {arabic:"قَلَمٌ",latin:"Qalamun",meaning:"Pulpen",emoji:"🖊️",sentence:"هَذَا قَلَمٌ"},
  {arabic:"مِمْحَاةٌ",latin:"Mimḥātun",meaning:"Penghapus",emoji:"🧽",sentence:"هَذِهِ مِمْحَاةٌ"},
  {arabic:"حَقِيبَةٌ",latin:"Ḥaqībatun",meaning:"Tas",emoji:"🎒",sentence:"هَذِهِ حَقِيبَةٌ"},
  {arabic:"مِسْطَرَةٌ",latin:"Misṭaratun",meaning:"Penggaris",emoji:"📏",sentence:"هَذِهِ مِسْطَرَةٌ"}
 ]},
 { id:"colors", title:"Warna", arabicTitle:"الْأَلْوَانُ", emoji:"🌈", color:"lilac", description:"Dunia penuh warna!", words:[
  {arabic:"أَحْمَرُ",latin:"Aḥmaru",meaning:"Merah",emoji:"🟥",sentence:"اللَّوْنُ أَحْمَرُ"},
  {arabic:"أَزْرَقُ",latin:"Azraqu",meaning:"Biru",emoji:"🟦",sentence:"اللَّوْنُ أَزْرَقُ"},
  {arabic:"أَصْفَرُ",latin:"Aṣfaru",meaning:"Kuning",emoji:"🟨",sentence:"اللَّوْنُ أَصْفَرُ"},
  {arabic:"أَخْضَرُ",latin:"Akhdaru",meaning:"Hijau",emoji:"🟩",sentence:"اللَّوْنُ أَخْضَرُ"}
 ]}
];
export const quiz = [
 {q:"Apa bahasa Arab dari apel?", options:["مَوْزٌ","تُفَّاحَةٌ","عِنَبٌ"], answer:"تُفَّاحَةٌ", emoji:"🍎"},
 {q:"Apa arti dari كِتَابٌ?", options:["Pulpen","Buku","Tas"], answer:"Buku", emoji:"📘"},
 {q:"Manakah bahasa Arab dari kucing?", options:["قِطَّةٌ","أَسَدٌ","فِيلٌ"], answer:"قِطَّةٌ", emoji:"🐱"},
 {q:"أَزْرَقُ artinya ...", options:["Merah","Kuning","Biru"], answer:"Biru", emoji:"🖍️"},
 {q:"Apa bahasa Arab dari gajah?", options:["طَائِرٌ","فِيلٌ","كَلْبٌ"], answer:"فِيلٌ", emoji:"🐘"}
];
