import { QuestionItem, StudyGuideItem } from '../types/quiz';
import {
  uzbekGrades56Questions,
  uzbekGrades56StudyGuide,
  uzbekGrades56Topics,
} from './grades56Humanities';
import { expandGrades56SubjectBank } from './grades56BankGenerator';
import {
  UZBEK_GRADE7_STUDY_GUIDE,
  UZBEK_GRADE7_TOPICS,
  buildUzbekExamBank,
  buildUzbekTestBank,
} from './uzbekBanks';

export const uzbekTopics: string[] = [
  ...UZBEK_GRADE7_TOPICS,
  ...uzbekGrades56Topics,
];

export const uzbekStudyGuide: StudyGuideItem[] = [
  ...UZBEK_GRADE7_STUDY_GUIDE,
  ...uzbekGrades56StudyGuide,
];

const uzbekBaseQuestions: QuestionItem[] = [
  // 1. Olinma so‘zlar imlosi
  {
    id: 'uzb-g7-base-1',
    topic: UZBEK_GRADE7_TOPICS[0],
    difficulty: 'easy',
    q: "Qaysi qatordagi barcha olinma so‘zlar imlo qoidalariga muvofiq to‘g‘ri yozilgan?",
    opts: [
      "akvapark, aviabilet, megabayt, ekologiya",
      "akva-park, avia bilet, mega bayt, ikologiya",
      "akvapark, aviyabilet, megobayt, ekalogiya",
      "akvopark, avia-bilet, megabayit, ekologiyya",
    ],
    answer: 0,
    explain: "akva-, avia-, mega- kabi baynalmilal old qismlar va -logiya qo‘shimchali so‘zlar qo‘shib va asosiy imlosi saqlanib yoziladi.",
  },
  {
    id: 'uzb-g7-base-2',
    topic: UZBEK_GRADE7_TOPICS[0],
    difficulty: 'medium',
    q: "Qo‘sh undoshli olinma so‘zga qo‘shimcha qo‘shilganda imlo o‘zgarishi to‘g‘ri ko‘rsatilgan variantni toping:",
    opts: [
      "metall + lar -> metallar (uchta l yozilmaydi)",
      "kongress + ga -> kongresga (s tushadi)",
      "grammatika -> gramatika (m tushadi)",
      "professor + i -> profesori (s tushadi)",
    ],
    answer: 0,
    explain: "Qo‘sh undosh bilan tugagan «metall» so‘ziga l bilan boshlanuvchi -lar qo‘shilganda uchta bir xil undosh yonma-yon kelmasligi uchun bittasi tushib «metallar» tarzida yoziladi.",
  },
  {
    id: 'uzb-g7-base-3',
    topic: UZBEK_GRADE7_TOPICS[0],
    difficulty: 'hard',
    q: "«-logiya» qismi bilan yasalgan olinma atamalardan qaysi biri «tilshunoslik» yoki «so‘zning kelib chiqishini o‘rganuvchi fan»ni bildiradi?",
    opts: [
      "etimologiya",
      "gidrologiya",
      "kardiologiya",
      "meteorologiya",
    ],
    answer: 0,
    explain: "Etimologiya — so‘zlarning kelib chiqishi va tarixiy taraqqiyotini o‘rganadigan tilshunoslik bo‘limi; gidrologiya (suv), kardiologiya (yurak), meteorologiya (ob-havo).",
  },

  // 2. Fe’lning munosabat shakllari
  {
    id: 'uzb-g7-base-4',
    topic: UZBEK_GRADE7_TOPICS[1],
    difficulty: 'easy',
    q: "Fe’lning qaysi shakllari uni gapda kesim vazifasiga moslashtiruvchi munosabat shakllari hisoblanadi?",
    opts: [
      "Mayl, zamon va shaxs-son shakllari",
      "Faqat bo‘lishli va bo‘lishsizlik shakllari",
      "Nisbat va o‘zgalovchi ravishdosh shakllari",
      "Sifatdosh va harakat nomi qo‘shimchalari",
    ],
    answer: 0,
    explain: "Fe’lni bevosita kesim sifatida shakllantiradigan kategoriyalar mayl, zamon hamda shaxs-son qo‘shimchalaridir.",
  },
  {
    id: 'uzb-g7-base-5',
    topic: UZBEK_GRADE7_TOPICS[1],
    difficulty: 'medium',
    q: "«Agar darslarni qunt bilan takrorlasangiz, imtihondan yuqori ball olasiz» gapidagi fe’llar qaysi mayllarda qo‘llangan?",
    opts: [
      "Birinchisi shart mayli, ikkinchisi xabar mayli",
      "Ikkalasi ham buyruq-istak maylida",
      "Birinchisi xabar mayli, ikkinchisi shart mayli",
      "Birinchisi buyruq-istak mayli, ikkinchisi xabar mayli",
    ],
    answer: 0,
    explain: "«takrorlasangiz» (-sa) — shart mayli, «olasiz» (-a + -siz) — kelasi zamon xabar mayli shaklida.",
  },
  {
    id: 'uzb-g7-base-6',
    topic: UZBEK_GRADE7_TOPICS[1],
    difficulty: 'hard',
    q: "«Hozirgi-kelasi zamon» ma’nosini ham, shaxs-son ko‘rsatkichini ham o‘zida jamlagan fe’l qaysi qatorda berilgan?",
    opts: [
      "tayyorlanmoqdamiz (1-shaxs ko‘plik, hozirgi zamon)",
      "tayyorlangani (sifatdosh)",
      "tayyorlab (ravishdosh)",
      "tayyorlanish (harakat nomi)",
    ],
    answer: 0,
    explain: "«tayyorlanmoqdamiz» fe’li -moqda (hozirgi zamon) va -miz (I shaxs ko‘plik) munosabat shakllariga ega kesimlik shaklidadir.",
  },

  // 3. Olmoshlar va ularning ma’no turlari
  {
    id: 'uzb-g7-base-7',
    topic: UZBEK_GRADE7_TOPICS[2],
    difficulty: 'easy',
    q: "Quyidagi olmoshlarning barchasi belgilash olmoshlari qatoriga kiradigan javobni toping:",
    opts: [
      "hamma, barcha, har kim, har bir",
      "kimdir, allanima, biror narsa",
      "hech kim, hech qachon, hech narsa",
      "men, sen, u, biz, siz",
    ],
    answer: 0,
    explain: "«hamma, barcha, bari, har kim, har bir, har qanday» jamlab yoki ajratib ko‘rsatuvchi belgilash olmoshlaridir.",
  },
  {
    id: 'uzb-g7-base-8',
    topic: UZBEK_GRADE7_TOPICS[2],
    difficulty: 'medium',
    q: "Qaysi gapda ko‘rsatish olmoshi kelishik qo‘shimchasini olganda tovush orttirilishi hodisasi to‘g‘ri yozilgan?",
    opts: [
      "Shundan keyin u do‘stiga minnatdorlik bildirdi.",
      "Shu-dan keyin u do‘stiga minnatdorlik bildirdi.",
      "Bu-da hamma kitoblar tartib bilan taxlangan.",
      "U-ga berilgan topshiriq o‘z vaqtida bajarildi.",
    ],
    answer: 0,
    explain: "«u, bu, shu, o‘sha» ko‘rsatish olmoshlariga -ga, -da, -dan qo‘shimchalari qo‘shilganda bitta «n» tovushi orttiriladi: shundan, bunda, unga.",
  },
  {
    id: 'uzb-g7-base-9',
    topic: UZBEK_GRADE7_TOPICS[2],
    difficulty: 'hard',
    q: "«O‘z ustida ishlagan o‘quvchi hech qachon qiyinchilikdan qo‘rqmaydi» gapida qanday olmoshlar qatnashgan?",
    opts: [
      "O‘zlik olmoshi (o‘z) va bo‘lishsizlik olmoshi (hech qachon)",
      "Kishilik olmoshi va gumon olmoshi",
      "Ko‘rsatish olmoshi va so‘roq olmoshi",
      "Belgilash olmoshi va o‘zlik olmoshi",
    ],
    answer: 0,
    explain: "«o‘z» — o‘zlik olmoshi, «hech qachon» — bo‘lishsizlik olmoshi (gapdagi kesim bo‘lishsiz shaklda bo‘ladi).",
  },

  // 4. Gapning uyushiq bo‘laklari
  {
    id: 'uzb-g7-base-10',
    topic: UZBEK_GRADE7_TOPICS[3],
    difficulty: 'easy',
    q: "Qanday gap bo‘laklari uyushiq bo‘laklar deyiladi?",
    opts: [
      "Bir xil so‘roqqa javob bo‘lib, bitta bo‘lakka tobelanadigan teng huquqli bo‘laklar",
      "Har xil so‘roqqa javob beradigan bosh va ergash gaplar",
      "Faqat kesim vazifasida keladigan yordamchi so‘zlar",
      "Gap oxirida keluvchi kirish va undalma so‘zlar",
    ],
    answer: 0,
    explain: "Uyushiq bo‘laklar gapda bir xil sintaktik vazifada keladi, bir xil so‘roqqa javob beradi va o‘zaro sanash ohangi yoki teng bog‘lovchilar bilan bog‘lanadi.",
  },
  {
    id: 'uzb-g7-base-11',
    topic: UZBEK_GRADE7_TOPICS[3],
    difficulty: 'medium',
    q: "Uyushiq bo‘laklar orasida tinish belgisi to‘g‘ri qo‘yilgan gapni aniqlang:",
    opts: [
      "Bog‘da olma, nok, shaftoli va giloslar g‘arq pishgan edi.",
      "Bog‘da olma nok shaftoli, va giloslar g‘arq pishgan edi.",
      "U ko‘p o‘qidi, va tez orada musobaqada g‘olib bo‘ldi.",
      "Na ukasi na singlisi, bu xabardan bexabar emasdi.",
    ],
    answer: 0,
    explain: "Bog‘lovchisiz uyushgan bo‘laklar orasida vergul qo‘yiladi; yakka «va» bog‘lovchisi oldidan esa vergul qo‘yilmaydi.",
  },
  {
    id: 'uzb-g7-base-12',
    topic: UZBEK_GRADE7_TOPICS[3],
    difficulty: 'hard',
    q: "«Barcha fanlar: matematika, ona tili, tarix va fizika biz uchun muhim» gapida ikki nuqta (:) nima sababdan qo‘yilgan?",
    opts: [
      "Umumlashtiruvchi so‘z uyushiq bo‘laklardan oldin kelgani uchun",
      "Uyushiq bo‘laklar umumlashtiruvchi so‘zdan oldin kelgani uchun",
      "Ko‘chirma gapni muallif gapidan ajratish uchun",
      "Zidlov bog‘lovchisi tushib qolgani uchun",
    ],
    answer: 0,
    explain: "Umumlashtiruvchi so‘z («barcha fanlar») uyushiq bo‘laklardan oldin kelsa, undan keyin ikki nuqta qo‘yiladi.",
  },

  // 5. Miqdor va tartib sonlar
  {
    id: 'uzb-g7-base-13',
    topic: UZBEK_GRADE7_TOPICS[4],
    difficulty: 'easy',
    q: "Arab va rim raqamlari bilan berilgan tartib sonlar imlosi qaysi qatorda to‘g‘ri yozilgan?",
    opts: [
      "7-sinf, 2026-yil, XXI asr, II bob",
      "7 sinf, 2026 yil, XXI-asr, II-bob",
      "7-nchi sinf, 2026-inchi yil, XXI-asr",
      "7 sinf, XXI-chi asr, II-nchi bob",
    ],
    answer: 0,
    explain: "Arab raqamidan keyin tartib son o‘rnida chiziqcha qo‘yiladi (7-sinf); rim raqamidan keyin esa chiziqcha qo‘yilmaydi (XXI asr).",
  },
  {
    id: 'uzb-g7-base-14',
    topic: UZBEK_GRADE7_TOPICS[4],
    difficulty: 'medium',
    q: "«ikkovlon, uchala, beshov» so‘zlari miqdor sonning qaysi ma’no turiga kiradi?",
    opts: [
      "Jamlovchi son",
      "Taqsim son",
      "Chama son",
      "Dona son",
    ],
    answer: 0,
    explain: "Jamlovchi sonlar -ov, -ala, -ovlon qo‘shimchalari orqali yasalib, shaxs yoki predmetning jamini bildiradi.",
  },
  {
    id: 'uzb-g7-base-15',
    topic: UZBEK_GRADE7_TOPICS[4],
    difficulty: 'hard',
    q: "Quyidagi gaplarning qaysi birida chama son hamda taqsim son birgalikda qo‘llangan?",
    opts: [
      "O‘ntacha o‘quvchiga ikkitadan yangi daftar tarqatildi.",
      "To‘rttadan savolga ikkovimiz javob berdik.",
      "Sinfimizda yigirma beshta o‘quvchi bor.",
      "Uchdan bir qismi kecha tugatildi.",
    ],
    answer: 0,
    explain: "«o‘ntacha» (-tacha) — chama son (taxminiy miqdor), «ikkitadan» (-tadan) — taqsim son (teng taqsimlash).",
  },

  // 6. Sifatlar va ularning tuzilishi
  {
    id: 'uzb-g7-base-16',
    topic: UZBEK_GRADE7_TOPICS[5],
    difficulty: 'easy',
    q: "Qaysi qatordagi barcha sifatlar tuzilishiga ko‘ra qo‘shma sifat hisoblanadi?",
    opts: [
      "mehnatsevar, xushfe’l, tinchliksevar, sofdil",
      "katta-kichik, achchiq-chuchuk, baland-past",
      "bilimli, aqlli, serhosil, suvli",
      "baland-baland, shirin-shirin, oq-oppoq",
    ],
    answer: 0,
    explain: "Ikki yoki undan ortiq asosning birikishidan hosil bo‘lib bitta ma’no anglatadigan va qo‘shib yoziladigan sifatlar qo‘shma sifatlardir.",
  },
  {
    id: 'uzb-g7-base-17',
    topic: UZBEK_GRADE7_TOPICS[5],
    difficulty: 'medium',
    q: "Juft va takroriy sifatlarning yozilishiga oid to‘g‘ri qoida qaysi javobda berilgan?",
    opts: [
      "Har doim chiziqcha bilan ajratib yoziladi (katta-kichik, shirin-shirin)",
      "Har doim qo‘shib yoziladi (kattakichik, shirinshirin)",
      "Juft sifatlar qo‘shib, takroriylari chiziqcha bilan yoziladi",
      "Faqat bosh harf bilan yoziladi",
    ],
    answer: 0,
    explain: "Juft sifatlar (katta-kichik, yaxshi-yomon) hamda takroriy sifatlar (baland-baland, qizil-qizil) imlo qoidasiga ko‘ra chiziqcha bilan yoziladi.",
  },
  {
    id: 'uzb-g7-base-18',
    topic: UZBEK_GRADE7_TOPICS[5],
    difficulty: 'hard',
    q: "Sodda yasama sifatlar qatorini aniqlang:",
    opts: [
      "serhosil, bexato, bilimdon, ko‘chma",
      "oq, ko‘k, baland, achchiq",
      "havo rang, to‘q qizil, jigarrang",
      "uzoq-yaqin, issiq-sovuq",
    ],
    answer: 0,
    explain: "ser-, be-, -don, -ma so‘z yasovchi qo‘shimchalari bilan yasalgan bitta o‘zakli sifatlar sodda yasama sifatlardir.",
  },

  // 7. Bog‘lovchilar va ularning vazifalari
  {
    id: 'uzb-g7-base-19',
    topic: UZBEK_GRADE7_TOPICS[6],
    difficulty: 'easy',
    q: "Zidlov bog‘lovchilari to‘g‘ri ko‘rsatilgan qatorni toping:",
    opts: [
      "ammo, lekin, biroq",
      "va, hamda, bilan",
      "yo, yoki, yoxud",
      "chunki, shuning uchun, agar",
    ],
    answer: 0,
    explain: "«ammo, lekin, biroq» teng bog‘lovchilarning zidlov turi bo‘lib, o‘zaro zid bo‘lak yoki gaplarni bog‘laydi.",
  },
  {
    id: 'uzb-g7-base-20',
    topic: UZBEK_GRADE7_TOPICS[6],
    difficulty: 'medium',
    q: "«U musobaqaga puxta tayyorlandi, chunki g‘alaba qozonishni istardi» gapida «chunki» bog‘lovchisi qanday vazifani bajargan?",
    opts: [
      "Sabab ergash gapni bosh gapga bog‘lovchi ergashtiruvchi bog‘lovchi",
      "Uyushiq egalarni bog‘lovchi biriktiruv bog‘lovchisi",
      "Zid ma’no beruvchi teng bog‘lovchi",
      "Ikki holatdan birini tanlashni bildiruvchi ayiruv bog‘lovchisi",
    ],
    answer: 0,
    explain: "«chunki» ergashtiruvchi sabab bog‘lovchisi bo‘lib, sabab ergash gapni bosh gapga tobelab bog‘laydi.",
  },
  {
    id: 'uzb-g7-base-21',
    topic: UZBEK_GRADE7_TOPICS[6],
    difficulty: 'hard',
    q: "Takroriy ayiruv bog‘lovchisi ishtirok etgan va tinish belgisi to‘g‘ri qo‘yilgan gapni toping:",
    opts: [
      "Yo sen kutubxonaga borasan, yo men o‘zim kitobni olib kelaman.",
      "Yo sen kutubxonaga borasan yo men o‘zim kitobni olib kelaman.",
      "Sen hamda men bugun kutubxonaga boramiz.",
      "U keldi, ammo kechroq yetib keldi.",
    ],
    answer: 0,
    explain: "Takroriy «yo... yo...», «yoki... yoki...» ayiruv bog‘lovchilarining ikkinchisidan oldin vergul qo‘yiladi.",
  },

  // 8. Ko‘makchilar va ularning qo‘llanilishi
  {
    id: 'uzb-g7-base-22',
    topic: UZBEK_GRADE7_TOPICS[7],
    difficulty: 'easy',
    q: "Quyidagi so‘zlardan qaysi biri sof ko‘makchi hisoblanadi?",
    opts: [
      "uchun, bilan, kabi, singari, orqali",
      "old, orqa, ust, ost, yon",
      "ammo, lekin, biroq, chunki",
      "hatto, axir, faqat, -gina",
    ],
    answer: 0,
    explain: "«uchun, bilan, kabi, singari, orqali, sari, qadar» faqat yordamchi vazifada keladigan sof ko‘makchilardir.",
  },
  {
    id: 'uzb-g7-base-23',
    topic: UZBEK_GRADE7_TOPICS[7],
    difficulty: 'medium',
    q: "«Maktab tomon yo‘l oldik» va «Uydan tashqari hech qayerga chiqmadi» gaplaridagi ko‘makchilar qaysi turga mansub?",
    opts: [
      "Ko‘makchi vazifasida keluvchi mustaqil so‘zlar (ko‘makchi ot va ravish)",
      "Faqat sof ko‘makchilar",
      "Teng bog‘lovchilar",
      "So‘roq yuklamalari",
    ],
    answer: 0,
    explain: "«tomon», «tashqari», «boshqa», «old», «ust» kabi mustaqil so‘zlar ma’lum kelishiklar bilan kelganda vazifadosh ko‘makchiga aylanadi.",
  },
  {
    id: 'uzb-g7-base-24',
    topic: UZBEK_GRADE7_TOPICS[7],
    difficulty: 'hard',
    q: "«Boshqa», «tashqari», «avval», «keyin» ko‘makchilari o‘zidan oldingi so‘zni qaysi kelishikda boshqaradi?",
    opts: [
      "Chiqish kelishigida (-dan)",
      "Jo‘nalish kelishigida (-ga)",
      "Tushum kelishigida (-ni)",
      "O‘rin-payt kelishigida (-da)",
    ],
    answer: 0,
    explain: "Bu ko‘makchilar chiqish kelishigidagi so‘zlar bilan bog‘lanadi: bundan boshqa, darsdan keyin, shundan tashqari.",
  },

  // 9. Yuklamalar va ularning turlari
  {
    id: 'uzb-g7-base-25',
    topic: UZBEK_GRADE7_TOPICS[8],
    difficulty: 'easy',
    q: "Yuklamalarning imlo qoidasi qaysi qatorda to‘g‘ri berilgan?",
    opts: [
      "-mi, -gina qo‘shib; -chi, -ku, -da, -u/-yu, -a/-ya chiziqcha bilan yoziladi",
      "Barcha qo‘shimcha yuklamalar so‘zdan ajratib yoziladi",
      "-chi, -ku qo‘shib; -mi, -gina chiziqcha bilan yoziladi",
      "Faqat -mi yuklamasi chiziqcha bilan yoziladi",
    ],
    answer: 0,
    explain: "-mi, -gina/-kina/-qina, -oq/-yoq so‘zga qo‘shib yoziladi; -chi, -ku, -da, -u/-yu, -a/-ya yuklamalari esa chiziqcha bilan ajratiladi.",
  },
  {
    id: 'uzb-g7-base-26',
    topic: UZBEK_GRADE7_TOPICS[8],
    difficulty: 'medium',
    q: "«Bu xabarni faqat sen-gina bilishing kerak» jumlasida qanday imlo xatosiga yo‘l qo‘yilgan?",
    opts: [
      "-gina ayiruv-chegaralov yuklamasi chiziqchasiz, qo‘shib «sengina» tarzida yozilishi kerak",
      "«faqat» so‘zi chiziqcha bilan yozilishi kerak edi",
      "-gina yuklamasi ajratib yozilishi kerak edi",
      "Hech qanday xato yo‘q",
    ],
    answer: 0,
    explain: "-gina (-kina, -qina) ayiruv-chegaralov yuklamasi so‘zga har doim qo‘shib yoziladi: «sengina».",
  },
  {
    id: 'uzb-g7-base-27',
    topic: UZBEK_GRADE7_TOPICS[8],
    difficulty: 'hard',
    q: "«Na kechasi uyqu bor, na kunduzi halovat» gapidagi «na... na...» yuklamasi qaysi ma’no turiga kiradi?",
    opts: [
      "Inkor yuklamasi",
      "Kuchaytiruv-ta’kid yuklamasi",
      "So‘roq-taajjub yuklamasi",
      "Gumon yuklamasi",
    ],
    answer: 0,
    explain: "Takroriy «na... na...» inkor yuklamasi bo‘lib, gapda inkor ma’nosini kuchaytiradi (kesim esa ko‘pincha tasdiq shaklida keladi).",
  },

  // 10. Gap bo‘laklari tahlili
  {
    id: 'uzb-g7-base-28',
    topic: UZBEK_GRADE7_TOPICS[9],
    difficulty: 'easy',
    q: "Gapning bosh bo‘laklari va ikkinchi darajali bo‘laklari to‘g‘ri ajratilgan javobni toping:",
    opts: [
      "Bosh: ega, kesim; Ikkinchi darajali: aniqlovchi, to‘ldiruvchi, hol",
      "Bosh: ega, hol; Ikkinchi darajali: kesim, aniqlovchi",
      "Bosh: aniqlovchi, kesim; Ikkinchi darajali: ega, to‘ldiruvchi",
      "Bosh: kesim, to‘ldiruvchi; Ikkinchi darajali: ega, hol",
    ],
    answer: 0,
    explain: "Gapning grammatik asosini tashkil etuvchi ega va kesim bosh bo‘laklar; aniqlovchi, to‘ldiruvchi va hol esa ikkinchi darajali bo‘laklardir.",
  },
  {
    id: 'uzb-g7-base-29',
    topic: UZBEK_GRADE7_TOPICS[9],
    difficulty: 'medium',
    q: "«Erta tongda iqtidorli o‘quvchilar maktab hovlisiga jamlandilar» gapida «iqtidorli» so‘zi qaysi gap bo‘lagi vazifasida kelgan?",
    opts: [
      "Aniqlovchi (qanday?)",
      "Payt holi (qachon?)",
      "Vositasiz to‘ldiruvchi (kimni?)",
      "Ega (kimlar?)",
    ],
    answer: 0,
    explain: "«iqtidorli» so‘zi «o‘quvchilar» egasining belgisini bildirib, «qanday?» so‘rog‘iga javob bo‘lgan sifatlovchi aniqlovchidir.",
  },
  {
    id: 'uzb-g7-base-30',
    topic: UZBEK_GRADE7_TOPICS[9],
    difficulty: 'hard',
    q: "Sintaktik tahlil tartibiga ko‘ra, gap bo‘laklarini aniqlash nimadan boshlanishi maqsadga muvofiq?",
    opts: [
      "Avval kesim va ega (bosh bo‘laklar), so‘ng ularga tobe bo‘lgan ikkinchi darajali bo‘laklar aniqlanadi",
      "Avval hol va aniqlovchilar, oxirida kesim topiladi",
      "Faqat so‘z turkumlarini yozib chiqishdan boshlanadi",
      "Gap oxiridan boshlab har bir so‘zga ko‘makchi qo‘shib ko‘riladi",
    ],
    answer: 0,
    explain: "Sintaktik tahlilda avval gapning asosi — kesim va ega topiladi, so‘ng ega guruhi va kesim guruhiga oid aniqlovchi, to‘ldiruvchi va hollar aniqlanadi.",
  },

  // 11. Adabiyot: Nazariy atamalar (Syujet, Tagma’no, Peyzaj, Detal, Tashbeh)
  {
    id: 'uzb-g7-base-31',
    topic: UZBEK_GRADE7_TOPICS[10],
    difficulty: 'easy',
    q: "Badiiy asardagi voqealarning o‘zaro bog‘langan tizimi va rivojlanish jarayoni («Oqbo‘yin» qissasidagi voqealar rivoji) nima deb ataladi?",
    opts: [
      "Syujet",
      "Peyzaj",
      "Tashbeh",
      "Lirik qahramon",
    ],
    answer: 0,
    explain: "Syujet — asardagi voqealarning izchil zanjiri va rivoji (ekspozitsiya, tugun, voqealar rivoji, kulminatsiya, yechim).",
  },
  {
    id: 'uzb-g7-base-32',
    topic: UZBEK_GRADE7_TOPICS[10],
    difficulty: 'medium',
    q: "E. Hemingueyning «Chol va dengiz» qissasida Santyagoning ulkan baliq bilan kurashi orqali ochiq aytilmagan, ammo obrazlar zamirida yashiringan chuqur matonat g‘oyasi qaysi adabiy atama bilan izohlanadi?",
    opts: [
      "Tagma’no",
      "Peyzaj",
      "Tashbeh",
      "Mubolag‘a",
    ],
    answer: 0,
    explain: "Tagma’no — matnda yuzaki bayon ortida yashiringan chuqur ramziy-falsafiy ma’no va g‘oyadir.",
  },
  {
    id: 'uzb-g7-base-33',
    topic: UZBEK_GRADE7_TOPICS[10],
    difficulty: 'hard',
    q: "Zulfiyaning «Sog‘inib» she’ridagi kuz tasviri (I) va «Lobo» hikoyasidagi bo‘ri izlari hamda tuzoq tafsiloti (II) mos ravishda qaysi atamalarga misol bo‘ladi?",
    opts: [
      "I — Peyzaj; II — Badiiy detal",
      "I — Tashbeh; II — Syujet",
      "I — Tagma’no; II — Doston",
      "I — Badiiy detal; II — Peyzaj",
    ],
    answer: 0,
    explain: "Tabiat va fasl manzarasi tasviri — peyzaj; qahramon xarakteri va voqea mohiyatini ochuvchi muhim kichik tafsilot — badiiy detaldir (Vatanni ko‘z qorachig‘iga qiyoslash esa tashbehdir).",
  },

  // 12. Adabiyot: Epik va lirik janrlar («Qissa», «Doston», «Lirik qahramon»)
  {
    id: 'uzb-g7-base-34',
    topic: UZBEK_GRADE7_TOPICS[11],
    difficulty: 'easy',
    q: "Hajm jihatidan hikoyadan katta, romandan kichik bo‘lgan epik janr («Oqbo‘yin» va «Chol va dengiz» asarlari) qaysi?",
    opts: [
      "Qissa",
      "Doston",
      "Ruboiy",
      "Masal",
    ],
    answer: 0,
    explain: "Qissa — o‘rta hajmli epik janr bo‘lib, hikoyaga qaraganda kengroq, romanga qaraganda ixchamroq hayotiy voqealarni qamrab oladi.",
  },
  {
    id: 'uzb-g7-base-35',
    topic: UZBEK_GRADE7_TOPICS[11],
    difficulty: 'medium',
    q: "Muhammad Alining «Gumbazdagi nur» asari qaysi janrga mansub bo‘lib, u qanday xususiyatga ega?",
    opts: [
      "Doston — voqeaband syujetga ega, asosan she’riy shaklda yoziladigan yirik badiiy asar",
      "Qissa — kichik hajmli nasriy hikoya",
      "G‘azal — baytli kichik lirik she’r",
      "Drama — faqat sahna uchun yozilgan pyesa",
    ],
    answer: 0,
    explain: "Doston — she’riy shaklda (ba’zan nasriy parchalar bilan) yoziladigan, keng ko‘lamli voqeaband syujetga ega yirik liro-epik asar.",
  },
  {
    id: 'uzb-g7-base-36',
    topic: UZBEK_GRADE7_TOPICS[11],
    difficulty: 'hard',
    q: "Sirojiddin Sayyid va Rasul Hamzatov she’rlarida shoirning his-tuyg‘ulari, Vatanga muhabbati va kechinmalarini ifodalovchi obraz nima deb ataladi?",
    opts: [
      "Lirik qahramon",
      "Badiiy detal",
      "Syujet tuguni",
      "Tagma’no",
    ],
    answer: 0,
    explain: "Lirik qahramon — she’riy asarda muallifning qalb kechinmalari, quvonch-iztiroblari va dunyoqarashini gavdalantiruvchi badiiy obrazdir.",
  },
];

const uzbekGrade7TestQuestions: QuestionItem[] = [
  ...uzbekBaseQuestions,
  ...buildUzbekTestBank(uzbekBaseQuestions),
];

export const uzbekExamQuestions: QuestionItem[] = buildUzbekExamBank(
  uzbekGrade7TestQuestions
);

export const uzbekTestQuestions: QuestionItem[] = [
  ...uzbekGrade7TestQuestions,
  ...expandGrades56SubjectBank('uzbek', uzbekGrades56Questions),
];

export const uzbekQuestions: QuestionItem[] = [
  ...uzbekTestQuestions,
  ...uzbekExamQuestions,
];
