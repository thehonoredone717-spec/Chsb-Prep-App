import { DifficultyLevel, QuestionItem, StudyGuideItem } from '../types/quiz';

export const UZBEK_GRADE7_TOPICS: string[] = [
  "1. Olinma so‘zlar imlosi",
  "2. Fe’lning munosabat shakllari",
  "3. Olmoshlar va ularning ma’no turlari",
  "4. Gapning uyushiq bo‘laklari",
  "5. Miqdor va tartib sonlar",
  "6. Sifatlar va ularning tuzilishi",
  "7. Bog‘lovchilar va ularning vazifalari",
  "8. Ko‘makchilar va ularning qo‘llanilishi",
  "9. Yuklamalar va ularning turlari",
  "10. Gap bo‘laklari tahlili",
  "11. Adabiyot: Nazariy atamalar (Syujet, Tagma’no, Peyzaj, Detal, Tashbeh)",
  "12. Adabiyot: Epik va lirik janrlar («Qissa», «Doston», «Lirik qahramon»)",
];

export const UZBEK_GRADE7_STUDY_GUIDE: StudyGuideItem[] = [
  {
    title: "Ona tili (1–5): Olinma so‘zlar, Fe’l, Olmosh, Uyushiq bo‘lak, Son",
    points: [
      "1. Olinma so‘zlar imlosi: boshqa tillardan o‘zlashgan akva-, avia-, mega-, mikro-, -logiya qismli so‘zlar (akvapark, aviabilet, megabayt, biologiya) qo‘shib yoziladi; qo‘sh undoshli olinma so‘zlar (metall, grammatika, kasseta, professor) ikki undosh bilan yoziladi.",
      "2. Fe’lning munosabat shakllari: fe’lni gapda kesim sifatida shakllantiradigan mayl (xabar, buyruq-istak, shart -sa), zamon (o‘tgan -di/-gan, hozirgi -yap/-moqda, kelasi -ajak/-moqchi) va shaxs-son (-man, -san, -di, -miz, -siz, -dilar) qo‘shimchalaridir.",
      "3. Olmoshlarning 7 ma’no turi: kishilik (men, sen, u), o‘zlik (o‘z), ko‘rsatish (bu, shu, o‘sha), so‘roq (kim, nima, qanday), belgilash (hamma, barcha, har bir), bo‘lishsizlik (hech kim, hech narsa), gumon (kimdir, allakim). «U», «bu», «shu» ko‘rsatish olmoshlaridan keyin -ga/-da/-dan qo‘shilsa, bitta n orttiriladi (unga, bunda, shundan).",
      "4. Uyushiq bo‘laklar: bir xil so‘roqqa javob bo‘lib, bitta bo‘lakka tobelanadigan teng huquqli bo‘laklardir. Ular orasida bog‘lovchisiz holatda vergul qo‘yiladi; yakka «va», «hamda» oldidan vergul qo‘yilmaydi, ammo «ammo», «lekin», «biroq» hamda takroriy «ham... ham...», «yo... yo...» bog‘lovchilaridan oldin vergul qo‘yiladi.",
      "5. Miqdor va tartib sonlar: miqdor sonlar sanoq (besh), dona (-ta: beshta), chama (-tacha, -lab: o‘ntacha, yuzlab), jamlovchi (-ov, -ala: ikkov, uchala), taqsim (-tadan: ikkitadan) va kasr (uchdan bir) turlarga bo‘linadi. Tartib son -inchi/-nchi bilan yasaladi; arab raqamidan keyin chiziqcha (7-sinf), rim raqamidan keyin esa chiziqcha qo‘yilmaydi (VII sinf).",
    ],
  },
  {
    title: "Ona tili (6–10): Sifat, Yordamchi so‘zlar va Gap bo‘laklari",
    points: [
      "6. Sifatlar tuzilishiga ko‘ra: sodda tub (oq, baland), sodda yasama (bilimli, serhosil), qo‘shma (mehnatsevar, xushfe’l — qo‘shib yoziladi), juft (katta-kichik, achchiq-chuchuk — chiziqcha bilan) va takroriy (baland-baland, shirin-shirin — chiziqcha bilan) bo‘ladi.",
      "7. Bog‘lovchilar: teng bog‘lovchilar — biriktiruv (va, hamda), zidlov (ammo, lekin, biroq), ayiruv (yo, yoki, yoxud); ergashtiruvchi bog‘lovchilar — chunki, shuning uchun, agar, toki, garchi.",
      "8. Ko‘makchilar: sof ko‘makchilar (uchun, bilan, kabi, singari, orqali, sari, qadar) va ko‘makchi vazifasida keluvchi mustaqil so‘zlar (tomon, old, orqa, ust, ost, boshqa, tashqari). Ko‘makchilar bosh, qaratqich, jo‘nalish yoki chiqish kelishigidagi so‘zlarga bog‘lanadi.",
      "9. Yuklamalar: so‘roq-taajjub (-mi, -chi, -a/-ya), kuchaytiruv-ta’kid (-ku, -da, -u/-yu, hatto, axir), ayiruv-chegaralov (faqat, -gina/-kina/-qina), gumon (-dir) va inkor (na... na...). Imlo: -mi, -gina, -oq/-yoq qo‘shib; -chi, -ku, -da, -u/-yu, -a/-ya chiziqcha bilan; so‘z yuklamalar ajratib yoziladi.",
      "10. Gap bo‘laklari tahlili: bosh bo‘laklar — ega (kim? nima? qayer?) va kesim (nima qildi? kimdir?); ikkinchi darajali bo‘laklar — aniqlovchi (qanday? qaysi? kimning?), to‘ldiruvchi (kimni? nimani? kimga? nimada?) va hol (qachon? qayerda? qay tarzda? nega?).",
    ],
  },
  {
    title: "Adabiyot (1-semestr): Nazariy tushunchalar va Janrlar",
    points: [
      "Syujet — badiiy asardagi o‘zaro bog‘liq voqealar tizimi va rivoji (masalan, «Oqbo‘yin» qissasida kuchukcha va bolalik voqealarining izchil kechishi). Bosqichlari: ekspozitsiya, tugun, voqealar rivoji, kulminatsiya, yechim.",
      "Tagma’no — asarda yuzaki voqealar ortida yashiringan chuqur falsafiy-ramziy ma’no (masalan, E. Hemingueyning «Chol va dengiz» qissasidagi qariya Santyagoning matonati va inson irodasining yengilmasligi).",
      "Peyzaj — badiiy asarda tabiat manzarasi tasviri (masalan, Zulfiyaning «Sog‘inib» she’ridagi kuz fasli, barglar va shamol tasviri orqali lirik qahramon ruhiyatining berilishi).",
      "Badiiy detal — qahramon ruhiyati, fe’l-atvori yoki voqea mohiyatini yorqin ochib beruvchi kichik, ammo muhim tafsilot (masalan, E. Seton-Tompsonning «Lobo» hikoyasidagi bo‘rining izlari, Blankaning qoldirgan belgisi va tuzoq tafsilotlari).",
      "Tashbeh — bir narsa yoki hodisani boshqa o‘xshash narsa bilan qiyoslash badiiy san’ati (masalan, Vatanni ko‘z qorachig‘iga o‘xshatish).",
      "Janrlar va Lirik qahramon: Qissa — hajman hikoyadan katta, romandan kichik epik janr («Oqbo‘yin», «Chol va dengiz»); Doston — voqeaband syujetli yirik she’riy asar (Muhammad Alining «Gumbazdagi nur» dostoni); Lirik qahramon — she’rda shoir kechinmalari va dunyoqarashini ifodalovchi obraz (Sirojiddin Sayyid, Rasul Hamzatov she’rlari).",
    ],
  },
];

interface RuleSeed {
  topicIdx: number;
  diff: DifficultyLevel;
  title: string;
  testStem: string;
  examStem: string;
  answer: string;
  wrongs: [string, string, string];
  explain: string;
}

const RULE_SEEDS: RuleSeed[] = [
  // 0: Olinma so'zlar imlosi
  {
    topicIdx: 0, diff: 'easy', title: "Old va qo‘shimcha unsurlar",
    testStem: "«akvapark», «aviabilet», «megabayt» so‘zlari qanday imlo qoidasi asosida yozilgan?",
    examStem: "Olinma «akva-», «avia-», «mega-» qismli so‘zlarni yozishda qaysi me’yorga amal qilinadi?",
    answer: "Old qo‘shimcha sifatida o‘zakka qo‘shib yoziladi",
    wrongs: ["Har doim chiziqcha bilan ajratib yoziladi", "Bo‘g‘in ko‘chirilgandek bo‘sh joy bilan ajratiladi", "Faqat bosh harf bilan yoziladi"],
    explain: "akva-, avia-, mega-, mikro-, avto- kabi baynalmilal unsurlar so‘zlarga qo‘shib yoziladi.",
  },
  {
    topicIdx: 0, diff: 'medium', title: "Qo‘sh undoshli olinma so‘zlar",
    testStem: "Qaysi qatordagi barcha olinma so‘zlar imlo jihatidan to‘g‘ri yozilgan?",
    examStem: "Qo‘sh undoshli olinma so‘zlarning to‘g‘ri yozilgan qatorini toping:",
    answer: "metall, grammatika, kasseta, professor",
    wrongs: ["metal, gramatika, kaseta, profesor", "mettal, grammaatika, kassetta, proffesor", "metal, grammatika, kasseta, profesor"],
    explain: "O‘zlashgan so‘zlardagi ikkilangan undoshlar (ll, mm, ss) imloda saqlanadi; ammo «metall»ga -l bilan boshlanadigan qo‘shimcha qo‘shilganda bittasi tushadi (metallar).",
  },
  {
    topicIdx: 0, diff: 'hard', title: "-logiya va qo‘sh undosh qoidasi",
    testStem: "«metall» so‘ziga «-lar» ko‘plik qo‘shimchasi qo‘shilganda qanday imlo o‘zgarishi yuz beradi?",
    examStem: "Oxirida qo‘sh undoshi bor olinma so‘zga shu undosh bilan boshlanuvchi qo‘shimcha qo‘shilsa nima bo‘ladi?",
    answer: "Uchta bir xil undosh yonma-yon kelmasligi uchun bitta «l» tushib, «metallar» yoziladi",
    wrongs: ["Uchta «l» saqlanib «metalllar» shaklida yoziladi", "O‘rtasiga chiziqcha qo‘yilib «metall-lar» yoziladi", "«metall» so‘ziga umuman ko‘plik qo‘shimchasi qo‘shilmaydi"],
    explain: "O‘zbek imlosiga ko‘ra bir xil undosh ketma-ket uch marta yozilmaydi: metall + lar -> metallar.",
  },

  // 1: Fe'lning munosabat shakllari
  {
    topicIdx: 1, diff: 'easy', title: "Mayl shakllari",
    testStem: "«Agar ko‘proq mashq qilsangiz, natijangiz yaxshilanadi» gapidagi «qilsangiz» fe’li qaysi maylda?",
    examStem: "Fe’lning -sa qo‘shimchasi bilan yasalib, harakatning bajarilish shartini bildiruvchi munosabat shakli:",
    answer: "Shart mayli",
    wrongs: ["Buyruq-istak mayli", "Xabar (aniqlik) mayli", "Majhul nisbat shakli"],
    explain: "-sa qo‘shimchasi ish-harakatning bajarilishi uchun shartni ifodalovchi shart maylini hosil qiladi.",
  },
  {
    topicIdx: 1, diff: 'medium', title: "Zamon va shaxs-son qo‘shimchalari",
    testStem: "«Biz ertaga muzeyga bormoqchimiz» gapidagi kesimda qaysi munosabat shakllari ishtirok etgan?",
    examStem: "«bormoqchimiz» fe’lining zamon va shaxs-son ko‘rsatkichlarini aniqlang:",
    answer: "Maqsad fe’li (kelasi zamon ma’nosi: -moqchi) + I shaxs ko‘plik (-miz)",
    wrongs: ["O‘tgan zamon (-di) + II shaxs birlik (-san)", "Hozirgi zamon (-yap) + III shaxs (-ti)", "Shart mayli (-sa) + I shaxs birlik (-man)"],
    explain: "-moqchi maqsad-kelasi zamonni, -miz esa I shaxs ko‘plik shaxs-son munosabatini bildiradi.",
  },
  {
    topicIdx: 1, diff: 'hard', title: "Munosabat shakllarining vazifasi",
    testStem: "Nima uchun mayl, zamon va shaxs-son qo‘shimchalari «fe’lning munosabat shakllari» deb ataladi?",
    examStem: "Fe’lning munosabat shakllari gapda qanday asosiy sintaktik vazifani ta’minlaydi?",
    answer: "Fe’lni ega bilan bog‘lab, gapning tugallangan kesimi sifatida shakllantiradi",
    wrongs: ["Fe’ldan yangi ot va sifat yasaydi", "Faqat so‘z birikmasida aniqlovchi bo‘lishga xizmat qiladi", "Harakatning boshqa shaxsga ko‘chishini bildiradi (nisbat)"],
    explain: "Mayl, zamon va shaxs-son qo‘shimchalari so‘zlovchining voqelikka munosabatini ifodalab, fe’lni kesimga aylantiradi.",
  },

  // 2: Olmoshlar va ularning ma'no turlari
  {
    topicIdx: 2, diff: 'easy', title: "Olmoshning ma’no turlari",
    testStem: "«Men, sen, u, biz, siz, ular» so‘zlari olmoshning qaysi ma’no turiga kiradi?",
    examStem: "Uchta nutqiy shaxsdan birini ko‘rsatadigan olmoshlar guruhini belgilang:",
    answer: "Kishilik olmoshlari",
    wrongs: ["Belgilash olmoshlari", "Ko‘rsatish olmoshlari", "Gumon olmoshlari"],
    explain: "Kishilik olmoshlari so‘zlovchi (I), tinglovchi (II) va o‘zga (III) shaxslarni bildiradi.",
  },
  {
    topicIdx: 2, diff: 'medium', title: "Tovush ortishi va talaffuz",
    testStem: "«U», «bu», «shu» ko‘rsatish olmoshlariga jo‘nalish (-ga) yoki chiqish (-dan) kelishigi qo‘shilganda qanday o‘zgarish bo‘ladi?",
    examStem: "«u + ga», «bu + da», «shu + dan» shakllarining to‘g‘ri imlosi va talaffuzi qaysi qatorda?",
    answer: "O‘zak va qo‘shimcha orasida bitta «n» tovushi ortadi: unga, bunda, shundan",
    wrongs: ["Ikki «n» ortadi: unnga, bunnda, shunndan", "Hech qanday tovush ortmaydi: uga, buda, shudan", "«u» tovushi tushib qoladi: nga, nda, ndan"],
    explain: "Ko‘rsatish va III shaxs kishilik olmoshlari -ga, -da, -dan qo‘shimchalarini olganda bitta «n» ortadi.",
  },
  {
    topicIdx: 2, diff: 'hard', title: "Gumon va bo‘lishsizlik olmoshlari",
    testStem: "«Kimdir» va «hech kim» olmoshlarining ma’no turi hamda imlosidagi farq nimada?",
    examStem: "Gumon va bo‘lishsizlik olmoshlarining yasalishi hamda imlo qoidasini ko‘rsating:",
    answer: "«kimdir» — gumon olmoshi (qo‘shib yoziladi), «hech kim» — bo‘lishsizlik olmoshi (ajratib yoziladi)",
    wrongs: ["Ikkalasi ham belgilash olmoshi bo‘lib, chiziqcha bilan yoziladi", "«kimdir» ajratib, «hech kim» esa qo‘shib yoziladi", "«kimdir» bo‘lishsizlik, «hech kim» esa so‘roq olmoshidir"],
    explain: "-dir va alla- bilan yasaluvchi gumon olmoshlari qo‘shib, «hech» so‘zi bilan keluvchi bo‘lishsizlik olmoshlari esa ajratib yoziladi.",
  },

  // 3: Gapning uyushiq bo'laklari
  {
    topicIdx: 3, diff: 'easy', title: "Uyushiq bo‘lak tushunchasi",
    testStem: "«Bog‘imizda olma, anor, uzum va shaftolilar pishdi» gapida qaysi bo‘lak uyushib kelgan?",
    examStem: "Bir xil so‘roqqa javob bo‘lib, bitta kesimga bog‘langan «olma, anor, uzum va shaftolilar» qaysi uyushiq bo‘lak?",
    answer: "Uyushiq ega (nima pishdi?)",
    wrongs: ["Uyushiq hol", "Uyushiq aniqlovchi", "Uyushiq kesim"],
    explain: "Tarkibdagi barcha meva nomlari «nima?» so‘rog‘iga javob bo‘lib, «pishdi» kesimiga bog‘langan uyushiq egalardir.",
  },
  {
    topicIdx: 3, diff: 'medium', title: "Uyushiq bo‘laklarda vergul",
    testStem: "Qaysi gapda uyushiq bo‘laklar orasida tinish belgisi (vergul) to‘g‘ri qo‘yilgan?",
    examStem: "Yakka va takroriy bog‘lovchilar ishtirokidagi uyushiq bo‘laklarda vergul qoidasiga mos gapni toping:",
    answer: "U ham bilimdon, ham kamtarin, ammo qat’iyatli o‘quvchi edi.",
    wrongs: ["U ham bilimdon ham kamtarin ammo qat’iyatli o‘quvchi edi.", "U kitob, va daftarini sumkasiga, soldi.", "Biz bog‘da o‘ynadik, va kuyladik."],
    explain: "Yakka «va» oldidan vergul qo‘yilmaydi; takroriy «ham... ham...» hamda zidlovchi «ammo» oldidan esa vergul qo‘yiladi.",
  },
  {
    topicIdx: 3, diff: 'hard', title: "Umumlashtiruvchi so‘z",
    testStem: "Uyushiq bo‘laklardan oldin umumlashtiruvchi so‘z kelsa («Hamma mevalar: olma, nok, uzum»), undan keyin qaysi tinish belgisi qo‘yiladi?",
    examStem: "Umumlashtiruvchi so‘z uyushiq bo‘laklardan oldin yoki keyin kelganda qaysi tinish belgilari ishlatiladi?",
    answer: "Oldin kelsa — ikki nuqta (:), uyushiq bo‘laklardan keyin kelsa — tire (—)",
    wrongs: ["Har ikki holatda faqat nuqtali vergul (;)", "Oldin kelsa — so‘roq (?), keyin kelsa — undov (!)", "Hech qanday tinish belgisi qo‘yilmaydi"],
    explain: "Umumlashtiruvchi so‘z oldin kelsa ikki nuqta (:), uyushiq bo‘laklardan keyin kelsa tire (—) qo‘yiladi.",
  },

  // 4: Miqdor va tartib sonlar
  {
    topicIdx: 4, diff: 'easy', title: "Miqdor sonlarning turlari",
    testStem: "«Ikkovimiz», «uchala», «beshovlon» so‘zlari miqdor sonning qaysi turiga mansub?",
    examStem: "Shaxslarni jamlab ko‘rsatuvchi -ov, -ala qo‘shimchali sonlar qanday ataladi?",
    answer: "Jamlovchi son",
    wrongs: ["Taqsim son", "Chama son", "Tartib son"],
    explain: "-ov, -ovlon, -ala qo‘shimchalari bilan yasalib, to‘dali jamlikni bildiruvchi sonlar jamlovchi sondir.",
  },
  {
    topicIdx: 4, diff: 'medium', title: "Arab va rim raqamlari imlosi",
    testStem: "Tartib sonlar arab va rim raqamlari bilan yozilganda qaysi qator imlo qoidasiga to‘g‘ri keladi?",
    examStem: "Tartib sonlarda chiziqcha qo‘yilish va qo‘yilmaslik qoidasini aniqlang:",
    answer: "7-sinf, 2025-yil, XXI asr, VII bob",
    wrongs: ["7 sinf, 2025 yil, XXI-asr, VII-bob", "7-nchi sinf, XXI-chi asr", "7inchi sinf, VIIinchi bob"],
    explain: "Arab raqamidan keyin chiziqcha qo‘yiladi (7-sinf), rim raqamidan keyin esa chiziqcha qo‘yilmaydi (XXI asr).",
  },
  {
    topicIdx: 4, diff: 'hard', title: "Chama, taqsim va kasr sonlar",
    testStem: "«O‘quvchilar ikkitadan bo‘lib saflanishdi, har guruhda o‘ntacha bola bor edi» gapidagi son turlarini aniqlang:",
    examStem: "«uchdan ikki» (kasr), «beshtadan» (taqsim) va «yigirmatacha» (chama) sonlarining yasalishini toping:",
    answer: "«ikkitadan» — taqsim son (-tadan), «o‘ntacha» — chama son (-tacha)",
    wrongs: ["«ikkitadan» — jamlovchi son, «o‘ntacha» — tartib son", "«ikkitadan» — kasr son, «o‘ntacha» — sanoq son", "Ikkalasi ham faqat tartib son"],
    explain: "-tadan qo‘shimchasi teng taqsimlashni (taqsim son), -tacha/-lab esa taxminiy miqdorni (chama son) bildiradi.",
  },

  // 5: Sifatlar va ularning tuzilishi
  {
    topicIdx: 5, diff: 'easy', title: "Yasama va qo‘shma sifatlar",
    testStem: "«Mehnatsevar», «xushfe’l», «kamgap» sifatlari tuzilishiga ko‘ra qaysi turga kiradi va qanday yoziladi?",
    examStem: "Ikki so‘zning birikib bitta sifat ma’nosini anglatishi va qo‘shib yozilishi qaysi sifat turiga xos?",
    answer: "Qo‘shma sifat bo‘lib, qo‘shib yoziladi",
    wrongs: ["Juft sifat bo‘lib, chiziqcha bilan yoziladi", "Sodda tub sifat bo‘lib, ajratib yoziladi", "Takroriy sifat bo‘lib, vergul bilan yoziladi"],
    explain: "Qo‘shma sifatlar (mehnatsevar, tinchliksevar, kamgap, ochiqko‘ngil) hamisha qo‘shib yoziladi.",
  },
  {
    topicIdx: 5, diff: 'medium', title: "Juft va takroriy sifatlar imlosi",
    testStem: "«Katta-kichik», «baland-past» hamda «uzun-uzun», «oppoq-oppoq» sifatlarining tuzilishi va imlosi:",
    examStem: "Juft va takroriy sifatlarning yozilishida qanday umumiy imlo qoidasi mavjud?",
    answer: "Juft va takroriy sifatlar orasiga chiziqcha (defis) qo‘yib yoziladi",
    wrongs: ["Ular bir-biriga qo‘shib yoziladi", "Ular orasiga ikki nuqta qo‘yiladi", "Ular vergul bilan ajratiladi"],
    explain: "Qarama-qarshi/yaqin ma’noli juft sifatlar (katta-kichik) va ayni bir sifatning takrori (uzun-uzun) chiziqcha bilan yoziladi.",
  },
  {
    topicIdx: 5, diff: 'hard', title: "Sifat darajalari va yasama sifat",
    testStem: "«bilimli», «serhosil», «baquvvat» so‘zlarining tuzilish turi hamda «ko‘m-ko‘k» sifatining ma’no darajasi:",
    examStem: "Qaysi qatorda yasama sifatlar va kuchaytirma darajadagi sifatlar to‘g‘ri izohlangan?",
    answer: "«bilimli», «serhosil» — sodda yasama sifatlar; «ko‘m-ko‘k» — orttirma (kuchaytirma) daraja",
    wrongs: ["«bilimli» — qo‘shma sifat; «ko‘m-ko‘k» — ozaytirma daraja", "«serhosil» — juft sifat; «ko‘m-ko‘k» — qiyosiy daraja", "Barchasi sodda tub sifatlardir"],
    explain: "-li, ser-, ba- qo‘shimchalari bilan sodda yasama sifatlar yasaladi; ko‘m-ko‘k, qip-qizil esa orttirma daraja bo‘lib chiziqcha bilan yoziladi.",
  },

  // 6: Bog'lovchilar va ularning vazifalari
  {
    topicIdx: 6, diff: 'easy', title: "Teng bog‘lovchilar guruhi",
    testStem: "«Va», «hamda» bog‘lovchilari teng bog‘lovchilarning qaysi turiga kiradi?",
    examStem: "Uyushiq bo‘laklar va teng huquqli gaplarni o‘zaro birlashtiruvchi biriktiruv bog‘lovchilarini toping:",
    answer: "Biriktiruv bog‘lovchilari",
    wrongs: ["Zidlov bog‘lovchilari", "Ayiruv bog‘lovchilari", "Ergashtiruvchi sabab bog‘lovchilari"],
    explain: "Va, hamda, ham... ham... so‘zlari biriktiruv bog‘lovchilaridir.",
  },
  {
    topicIdx: 6, diff: 'medium', title: "Zidlov va ayiruv bog‘lovchilari",
    testStem: "«Havo bulutli edi, biroq yomg‘ir yog‘madi» va «Yo siz keling, yo biz boraylik» gaplaridagi bog‘lovchilar:",
    examStem: "«Ammo, lekin, biroq» hamda «yo, yoki, yoxud» bog‘lovchilarining vazifasidagi farq nimada?",
    answer: "«biroq» — zidlov bog‘lovchisi (qarama-qarshilik); «yo... yo...» — ayiruv bog‘lovchisi (tanlash/gallash)",
    wrongs: ["Ikkalasi ham ergashtiruvchi shart bog‘lovchisidir", "«biroq» — biriktiruv, «yo» — sabab bog‘lovchisi", "Ular so‘z yasovchi qo‘shimchalardir"],
    explain: "Ammo, lekin, biroq — zidlov; yo, yoki, yoxud, dam... dam... — ayiruv bog‘lovchilaridir.",
  },
  {
    topicIdx: 6, diff: 'hard', title: "Ergashtiruvchi bog‘lovchilar",
    testStem: "«Men kutubxonaga shoshildim, chunki yangi kitob kelganini eshitdim» gapidagi «chunki» bog‘lovchisining turi:",
    examStem: "«chunki», «shuning uchun», «agar», «garchi» bog‘lovchilari qo‘shma gap tarkibida qanday vazifa bajaradi?",
    answer: "Ergashtiruvchi bog‘lovchi bo‘lib, ergash gapni bosh gapga tobelab bog‘laydi",
    wrongs: ["Faqat uyushiq egalarni bog‘laydi", "Teng bog‘lovchining ayiruv turiga kiradi", "So‘roq yuklamasi vazifasini bajaradi"],
    explain: "Chunki (sabab), shuning uchun (natija), agar (shart), garchi (to‘siqsizlik) ergashtiruvchi bog‘lovchilardir.",
  },

  // 7: Ko'makchilar va ularning qo'llanilishi
  {
    topicIdx: 7, diff: 'easy', title: "Sof ko‘makchilar",
    testStem: "«Qalam bilan yozdi», «kelajak uchun o‘qiyapti», «qush kabi uchdi» birikmalaridagi «bilan, uchun, kabi» so‘zlari:",
    examStem: "Mustaqil ma’noga ega bo‘lmay, ot va olmoshlarni boshqa so‘zlarga tobelab bog‘laydigan so‘zlar:",
    answer: "Sof ko‘makchilar",
    wrongs: ["Zidlov bog‘lovchilari", "Holat ravishlari", "So‘roq olmoshlari"],
    explain: "Bilan, uchun, kabi, singari, orqali, sari, qadar sof ko‘makchilar hisoblanadi.",
  },
  {
    topicIdx: 7, diff: 'medium', title: "Ko‘makchi vazifasidagi mustaqil so‘zlar",
    testStem: "«Darsdan so‘ng», «tog‘ tomon», «uyning oldida» birikmalaridagi ko‘makchi vazifasida kelgan so‘zlar:",
    examStem: "Aslida mustaqil so‘z turkumi (ot, ravish, fe’l) bo‘lib, gapda ko‘makchi vazifasini bajaruvchi so‘zlar:",
    answer: "Vazifadosh ko‘makchilar (so‘ng, tomon, old, keyin, boshqa, qarab)",
    wrongs: ["Kishilik olmoshlari", "Jamlovchi sonlar", "Chiziqcha bilan yoziladigan yuklamalar"],
    explain: "Tomon, old, orqa, so‘ng, keyin, boshqa, tashqari kabi so‘zlar ko‘makchi vazifasida qo‘llana oladi.",
  },
  {
    topicIdx: 7, diff: 'hard', title: "Ko‘makchilarning kelishiklar bilan munosabati",
    testStem: "«Sen uchun», «ukam bilan» birikmalarida olmosh va ot qaysi kelishikda kelgan, «uyga tomon»da-chi?",
    examStem: "«qadar», «tomon», «ko‘ra» ko‘makchilari qaysi kelishikdagi so‘zlarni boshqaradi?",
    answer: "«uchun», «bilan» bosh (yoki qaratqich: «sening uchun»); «tomon», «qadar», «ko‘ra» esa jo‘nalish kelishigini (-ga) talab qiladi",
    wrongs: ["Barchasi faqat chiqish kelishigi (-dan) bilan keladi", "Ko‘makchilar kelishiklarga umuman bog‘lanmaydi", "«tomon» faqat tushum kelishigi (-ni) bilan qo‘llanadi"],
    explain: "Ko‘makchilar o‘zi birikadigan so‘zning ma’lum kelishikda kelishini talab qiladi (masalan: uyga tomon, darsdan keyin).",
  },

  // 8: Yuklamalar va ularning turlari
  {
    topicIdx: 8, diff: 'easy', title: "Yuklama turlari va imlosi",
    testStem: "«Sen ham bu she’rni yodladingmi?» va «Faqat sen kelmading-ku!» gaplaridagi «-mi», «faqat», «-ku» so‘zlari:",
    examStem: "So‘roq (-mi), ayiruv-chegaralov (faqat) va kuchaytiruv-ta’kid (-ku) ma’nolarini yuklovchi yordamchi so‘zlar:",
    answer: "Yuklamalar (-mi qo‘shib, -ku chiziqcha bilan, faqat esa ajratib yoziladi)",
    wrongs: ["Ko‘makchilar", "Sifat darajalari", "Teng bog‘lovchilar"],
    explain: "-mi, -oq/-yoq, -gina qo‘shib yoziladi; -ku, -da, -chi, -u/-yu, -a/-ya chiziqcha bilan yoziladi.",
  },
  {
    topicIdx: 8, diff: 'medium', title: "Ayiruv-chegaralov va gumon yuklamalari",
    testStem: "«Bu vazifani faqatgina Anvar bajara oladi» va «U kelgandir» gaplaridagi yuklamalar qaysi turlarga kiradi?",
    examStem: "«faqat, -gina» hamda kesim oxiridagi taxmin bildiruvchi «-dir» yuklamalarining ma’no turlarini aniqlang:",
    answer: "«faqat, -gina» — ayiruv-chegaralov yuklamasi; «-dir» — gumon yuklamasi",
    wrongs: ["Ikkalasi ham inkor yuklamasidir", "«faqat» — so‘roq yuklamasi, «-dir» — bog‘lovchi", "«-gina» — kishilik olmoshi"],
    explain: "Faqat, -gina/-kina/-qina chegaralashni; kesimga qo‘shilgan -dir (kelgandir) gumon-taxminni bildiradi.",
  },
  {
    topicIdx: 8, diff: 'hard', title: "Inkor va kuchaytiruv yuklamalari",
    testStem: "«Na yozdi, na qo‘ng‘iroq qildi» gapidagi «na... na...» yuklamasi qaysi ma’noni beradi va kesim qanday shaklda bo‘ladi?",
    examStem: "«na... na...» inkor yuklamasi ishtirok etgan gapning grammatik xususiyati qanday?",
    answer: "Inkor ma’nosini beradi va undan keyin kesim odatda bo‘lishli shaklda qo‘llanadi",
    wrongs: ["So‘roq ma’nosini berib, gap oxiriga so‘roq belgisi qo‘yiladi", "Kesim albatta -ma bo‘lishsizlik qo‘shimchasini olishi shart", "Faqat uyushiq sifatlarni biriktiruvchi teng bog‘lovchidir"],
    explain: "«na... na...» inkor yuklamasi o‘zi inkor ma’nosini tashigani uchun kesim bo‘lishli (yozdi, qildi) keladi.",
  },

  // 9: Gap bo'laklari tahlili
  {
    topicIdx: 9, diff: 'easy', title: "Bosh bo‘laklar (Ega va Kesim)",
    testStem: "«Iste’dodli o‘quvchilar tanlovda g‘olib bo‘ldilar» gapining bosh bo‘laklari (grammatik asosi) qaysilar?",
    examStem: "Gapning asosini tashkil etuvchi ega va kesimni «Iste’dodli o‘quvchilar tanlovda g‘olib bo‘ldilar» gapidan ajrating:",
    answer: "Ega: o‘quvchilar; Kesim: g‘olib bo‘ldilar",
    wrongs: ["Ega: iste’dodli; Kesim: tanlovda", "Ega: tanlovda; Kesim: o‘quvchilar", "Ega: g‘olib; Kesim: bo‘ldilar"],
    explain: "Kimlar? — o‘quvchilar (ega); nima qildilar? — g‘olib bo‘ldilar (qo‘shma fe’l kesim).",
  },
  {
    topicIdx: 9, diff: 'medium', title: "Ikkinchi darajali bo‘laklar",
    testStem: "«Kecha men do‘konlardan qiziqarli kitob oldim» gapidagi «kecha», «qiziqarli» va «kitob» bo‘laklari:",
    examStem: "Gapda ish-harakatning vaqtini, predmetning belgisini va harakat qaratilgan obyektni bildiruvchi bo‘laklar:",
    answer: "«kecha» — payt holi, «qiziqarli» — sifatlovchi aniqlovchi, «kitob» — vositasiz to‘ldiruvchi",
    wrongs: ["«kecha» — ega, «qiziqarli» — kesim, «kitob» — hol", "«kecha» — aniqlovchi, «qiziqarli» — to‘ldiruvchi, «kitob» — ega", "Barchasi bosh bo‘laklardir"],
    explain: "Qachon? -> kecha (hol); qanday? -> qiziqarli (aniqlovchi); nimani/nima oldim? -> kitob (to‘ldiruvchi).",
  },
  {
    topicIdx: 9, diff: 'hard', title: "To‘liq sintaktik tahlil",
    testStem: "«Kuzgi bog‘da bolalar terilgan mevalarni savatlarga avaylab joyladilar» gapida nechta ikkinchi darajali bo‘lak bor?",
    examStem: "«Kuzgi bog‘da bolalar terilgan mevalarni savatlarga avaylab joyladilar» gapidagi barcha bo‘laklar tartibi:",
    answer: "5 ta: aniqlovchi (kuzgi), o‘rin holi (bog‘da), aniqlovchi (terilgan), to‘ldiruvchi (mevalarni, savatlarga), ravish holi (avaylab)",
    wrongs: ["Faqat 2 ta: ega va kesim", "1 ta to‘ldiruvchi va 1 ta hol", "Barchasi faqat uyushiq aniqlovchilardir"],
    explain: "«bolalar» (ega) va «joyladilar» (kesim) dan tashqari kuzgi (aniql.), bog‘da (o‘rin holi), terilgan (aniql.), mevalarni va savatlarga (to‘ld.), avaylab (hol) mavjud.",
  },

  // 10: Adabiyot nazariy atamalar (Syujet, Tagma'no, Peyzaj, Detal, Tashbeh)
  {
    topicIdx: 10, diff: 'easy', title: "Syujet — «Oqbo‘yin» qissasi",
    testStem: "Badiiy asardagi voqealarning o‘zaro bog‘langan izchil tizimi (masalan, «Oqbo‘yin» qissasidagi voqealar rivoji) nima deyiladi?",
    examStem: "«Oqbo‘yin» qissasida bosh qahramon va kuchukcha bilan bog‘liq voqealarning tugunlanishidan yechimigacha bo‘lgan tizimi:",
    answer: "Syujet",
    wrongs: ["Peyzaj", "Tashbeh", "Portret"],
    explain: "Syujet asardagi voqealar zanjiri bo‘lib, ekspozitsiya, tugun, voqealar rivoji, kulminatsiya va yechimdan iborat.",
  },
  {
    topicIdx: 10, diff: 'medium', title: "Tagma’no — «Chol va dengiz»",
    testStem: "E. Hemingueyning «Chol va dengiz» qissasida cholning yirik baliq bilan kurashi ortidagi yashirin falsafiy ma’no nima deb ataladi?",
    examStem: "Asarda yuzaki tasvirlangan voqealar zamirida yashiringan chuqur ramziy-falsafiy mazmun («Chol va dengiz»dagi matonat):",
    answer: "Tagma’no",
    wrongs: ["Peyzaj", "Qofiya", "Epilog"],
    explain: "Tagma’no — matnda to‘g‘ridan-to‘g‘ri aytilmay, voqea va obrazlar ortida his qilinadigan chuqur g‘oyaviy ma’no.",
  },
  {
    topicIdx: 10, diff: 'easy', title: "Peyzaj — Zulfiya «Sog‘inib»",
    testStem: "Zulfiyaning «Sog‘inib» she’rida kuzgi tabiat manzarasi tasvirlanishi adabiyotshunoslikda qaysi atama bilan nomlanadi?",
    examStem: "Badiiy asarda tabiat manzarasini chizish orqali qahramon ruhiyatini yoritish vositasi («Sog‘inib» she’ri misolida):",
    answer: "Peyzaj",
    wrongs: ["Syujet", "Badiiy detal", "Monolog"],
    explain: "Peyzaj — badiiy asardagi tabiat tasviri bo‘lib, ko‘pincha lirik qahramon kayfiyati bilan uyg‘unlashadi.",
  },
  {
    topicIdx: 10, diff: 'medium', title: "Badiiy detal — «Lobo» hikoyasi",
    testStem: "E. Seton-Tompsonning «Lobo» hikoyasida bo‘rining izlari, Blankaning qoldirgan belgisi va tuzoq tafsiloti nima vazifasini bajaradi?",
    examStem: "Qahramon xarakteri yoki voqeaning nozik mohiyatini ochib beruvchi muhim kichik tafsilot («Lobo»dagi iz va tuzoq):",
    answer: "Badiiy detal",
    wrongs: ["Peyzaj", "Tashbeh", "Doston"],
    explain: "Badiiy detal kichik, ammo mazmunan zalvorli tafsilot bo‘lib, asar ta’sirchanligini va obraz haqiqatini oshiradi.",
  },
  {
    topicIdx: 10, diff: 'hard', title: "Tashbeh san’ati",
    testStem: "«Vatan — ko‘z qorachig‘idek aziz» jumlasida bir narsani boshqasiga qiyoslash uchun qaysi badiiy san’at qo‘llangan?",
    examStem: "Ikki narsa yoki hodisani o‘xshash belgisi asosida qiyoslab tasvirlash («Vatanni ko‘z qorachig‘iga o‘xshatish») nima deyiladi?",
    answer: "Tashbeh (o‘xshatish)",
    wrongs: ["Tazod (qarshilantirish)", "Peyzaj", "Syujet"],
    explain: "Tashbeh — o‘xshatish san’ati bo‘lib, o‘xshatiluvchi (Vatan) va o‘xshovchi (ko‘z qorachig‘i)ni qiyoslaydi.",
  },

  // 11: Epik va lirik janrlar (Qissa, Doston, Lirik qahramon)
  {
    topicIdx: 11, diff: 'easy', title: "Qissa janri",
    testStem: "Hajm va voqealar ko‘lami jihatidan hikoyadan katta, romandan kichik epik tur janri («Oqbo‘yin», «Chol va dengiz») qaysi?",
    examStem: "«Oqbo‘yin» va «Chol va dengiz» asarlari epik turning qaysi janriga mansub?",
    answer: "Qissa",
    wrongs: ["Ruboiy", "Masal", "G‘azal"],
    explain: "Qissa (povest) bir yoki bir necha qahramon hayotining muayyan davrini batafsil yorituvchi o‘rta hajmli epik janrdir.",
  },
  {
    topicIdx: 11, diff: 'medium', title: "Doston janri — «Gumbazdagi nur»",
    testStem: "Muhammad Alining «Gumbazdagi nur» asari voqeaband syujetga ega, she’riy shaklda yozilgan yirik badiiy asar sifatida qaysi janrga kiradi?",
    examStem: "Voqeaband syujetga ega bo‘lib, asosan she’riy shaklda yaratiladigan yirik liro-epik janr («Gumbazdagi nur»):",
    answer: "Doston",
    wrongs: ["Qissa", "Hikoya", "Maqol"],
    explain: "Doston — keng qamrovli voqealar va chuqur lirik kechinmalarni she’riy yo‘lda birlashtiruvchi yirik janrdir.",
  },
  {
    topicIdx: 11, diff: 'medium', title: "Lirik qahramon",
    testStem: "Sirojiddin Sayyid va Rasul Hamzatov she’rlarida shoirning his-tuyg‘ulari, Vatanga muhabbati va kechinmalarini ifodalovchi obraz kim?",
    examStem: "She’riy asarda muallifning ichki olami, kechinma va dunyoqarashini gavdalantiruvchi badiiy obraz qanday ataladi?",
    answer: "Lirik qahramon",
    wrongs: ["Badiiy detal", "Epik muqaddima", "Tagma’no"],
    explain: "Lirik qahramon — she’r matnida «men» yoki mushohadakor ovoz sifatida namoyon bo‘luvchi badiiy obraz.",
  },
  {
    topicIdx: 11, diff: 'hard', title: "Qissa va doston janrlari farqi",
    testStem: "«Chol va dengiz» (qissa) hamda «Gumbazdagi nur» (doston) asarlarining badiiy shakli va janriy farqi nimada?",
    examStem: "Qissa va doston janrlarini shakl hamda badiiy tasvir xususiyatiga ko‘ra solishtiring:",
    answer: "Qissa — nasriy epik janr; Doston — she’riy shakldagi voqeaband liro-epik janr",
    wrongs: ["Ikkalasi ham faqat to‘rt misrali lirik she’rdir", "Qissa she’rda, doston esa faqat sahna dramasi shaklida yoziladi", "Ular orasida hajm va shakl jihatidan hech qanday farq yo‘q"],
    explain: "Qissa nasriy hikoyalashga tayanadi, doston esa she’riy vazn va qofiyada yirik voqea hamda kechinmalarni tasvirlaydi.",
  },
];

// Rich sentence and term drills per topic (used across Test & Exam banks without repeating stems)
interface TopicDrill {
  topicIdx: number;
  diff: DifficultyLevel;
  testSamples: Array<[string, string, string, string, string]>; // [stem, correct, w1, w2, w3]
  examSamples: Array<[string, string, string, string, string]>;
  explain: string;
}

const TOPIC_DRILLS: TopicDrill[] = [
  // 0: Olinma so'zlar imlosi
  {
    topicIdx: 0, diff: 'easy',
    testSamples: [
      ["«Mikroavtobus» so‘zining tarkibidagi olinma qism va uning yozilishi:", "«mikro-» olinma qismi qo‘shib yoziladi", "Chiziqcha bilan «mikro-avtobus» yoziladi", "Ajratib «mikro avtobus» yoziladi", "Faqat bosh harf bilan yoziladi"],
      ["«Biologiya» va «geografiya» so‘zlari oxiridagi «-logiya», «-grafiya» qismlari:", "O‘zakka qo‘shib yoziluvchi olinma unsurlar", "Alohida yoziluvchi ko‘makchilar", "Chiziqcha bilan yoziluvchi yuklamalar", "Fe’lning shaxs-son qo‘shimchalari"],
      ["Qaysi qatordagi barcha olinma so‘zlar imlo qoidasiga mos yozilgan?", "aviamodel, akvarel, megavatt", "avia-model, akva rel, mega-vatt", "aviyamodel, akvarell, meggavatt", "avyamodel, aqvarel, megavat"],
      ["«Grammatika» so‘zida nechta «m» harfi yoziladi va nima uchun?", "Ikki «m» (grammatika) — olinma so‘z imlosi saqlanadi", "Bitta «m» — talaffuzga qarab qisqaradi", "Uchta «m» — urg‘uni kuchaytirish uchun", "«m» harfi o‘rniga «n» yoziladi"],
    ],
    examSamples: [
      ["Olinma «avto-», «tele-», «radio-» qismlari bilan yasalgan so‘zlarning to‘g‘ri qatorini toping:", "avtobus, televideniye, radiostansiya", "avto-bus, tele-videniye, radio-stansiya", "avto bus, tele videniye, radio stansiya", "avttobus, tellevidenye, raddio"],
      ["«Kassa» va «komissiya» olinma so‘zlarining to‘g‘ri imlo varianti qaysi?", "kassa, komissiya (qo‘sh «s» bilan)", "kasa, komisiya (bitta «s» bilan)", "kasssa, komissiya (uch «s» bilan)", "kas-sa, komis-siya"],
      ["«Kongress» so‘ziga «-ga» qo‘shimchasi qo‘shilsa qanday yoziladi?", "kongressga (qo‘sh «s» saqlanadi)", "kongresga (bitta «s» tushadi)", "kongress-ga (chiziqcha bilan)", "kongresssga (uch «s» bilan)"],
      ["Olinma «ekologiya» va «texnologiya» so‘zlari qanday imlo guruhiga kiradi?", "«-logiya» baynalmilal qismli qo‘shib yoziladigan olinma so‘zlar", "Chiziqcha bilan yoziladigan juft sifatlar", "Ajratib yoziladigan ko‘makchilar", "Faqat she’riy qofiya so‘zlari"],
    ],
    explain: "Olinma so‘zlardagi baynalmilal qismlar (akva-, avia-, mega-, -logiya) qo‘shib, qo‘sh undoshlar esa qoida asosida yoziladi.",
  },
  // 1: Fe'lning munosabat shakllari
  {
    topicIdx: 1, diff: 'medium',
    testSamples: [
      ["«Ular har kuni kutubxonada dars tayyorlaydilar» gapidagi «tayyorlaydilar» fe’li:", "Xabar mayli, hozirgi-kelasi zamon (-y), III shaxs ko‘plik (-dilar)", "Buyruq-istak mayli, o‘tgan zamon", "Shart mayli, I shaxs birlik", "Sifatdosh shakli"],
      ["«Kitobni diqqat bilan o‘qing!» gapidagi «o‘qing» fe’lining munosabat shakli:", "Buyruq-istak mayli, II shaxs hurmat/ko‘plik", "Shart mayli, I shaxs", "Xabar mayli o‘tgan zamon", "O‘zlik nisbati"],
      ["«Kecha qor yog‘di» va «Ertaga qor yog‘ajak» fe’llaridagi munosabat farqi:", "Zamon shakllari: o‘tgan zamon (-di) va kelasi zamon (-ajak)", "Faqat son turlari farqlanadi", "Olmosh turlari almashgan", "Ko‘makchi qo‘llangan"],
      ["«Men bugun inshoni yozib tugatdim» gapida shaxs-son qo‘shimchasi qaysi?", "-m (I shaxs birlik)", "-di (o‘tgan zamon)", "-ib (ravishdosh)", "-ni (tushum kelishigi)"],
    ],
    examSamples: [
      ["«Agar o‘z vaqtida harakat qilsak, maqsadimizga erishamiz» gapidagi «qilsak» va «erishamiz» fe’llari:", "«qilsak» — shart mayli I shaxs ko‘plik; «erishamiz» — xabar mayli hozirgi-kelasi zamon I shaxs ko‘plik", "Ikkalasi ham buyruq-istak maylida", "Ikkalasi ham o‘tgan zamonda", "«qilsak» — ravish, «erishamiz» — bog‘lovchi"],
      ["Fe’lning xabar, buyruq-istak va shart mayli shakllari birgalikda nima deb yuritiladi?", "Fe’lning mayl shakllari (munosabat shakllari tarkibida)", "So‘z yasovchi qo‘shimchalar", "Kelishik shakllari", "Sifat darajalari"],
      ["«Kelinglar, tabiatni birgalikda asraylik!» gapidagi ikkala fe’l qaysi maylda?", "Buyruq-istak maylida (-inglar, -aylik)", "Shart maylida", "Aniq o‘tgan zamonda", "Gumon shaklida"],
      ["«U bu asarni allaqachon o‘qigan ekan» gapidagi zamon ma’nosi qaysi?", "O‘tgan zamon (-gan)", "Hozirgi zamon (-yap)", "Kelasi zamon (-moqchi)", "Buyruq mayli"],
    ],
    explain: "Fe’lning munosabat shakllari — mayl, zamon va shaxs-son ko‘rsatkichlari fe’lni gapning kesimi vazifasiga moslashtiradi.",
  },
  // 2: Olmoshlar va ularning ma'no turlari
  {
    topicIdx: 2, diff: 'medium',
    testSamples: [
      ["«O‘zim o‘qib chiqdim» gapidagi «o‘zim» so‘zi qaysi olmosh turiga kiradi?", "O‘zlik olmoshi (I shaxs egalik shaklida)", "Ko‘rsatish olmoshi", "Gumon olmoshi", "Bo‘lishsizlik olmoshi"],
      ["«Hamma bir kishi uchun, bir kishi hamma uchun» maqolidagi «hamma» so‘zi:", "Belgilash olmoshi", "So‘roq olmoshi", "Kishilik olmoshi", "Miqdor son"],
      ["«Kim, nima, qanday, qancha, qayerda» so‘zlari olmoshning qaysi turi?", "So‘roq olmoshlari", "Ko‘rsatish olmoshlari", "Bo‘lishsizlik olmoshlari", "O‘zlik olmoshi"],
      ["«Allaqanday ovoz eshitildi» gapidagi «allaqanday» so‘zi:", "Gumon olmoshi", "Belgilash olmoshi", "Kishilik olmoshi", "Holat ravishi"],
    ],
    examSamples: [
      ["«Ana shu bog‘da bizning maktab joylashgan» gapidagi «ana shu» va «bizning» olmoshlari:", "«ana shu» — ko‘rsatish olmoshi; «bizning» — kishilik olmoshi", "Ikkalasi ham o‘zlik olmoshi", "«ana shu» — gumon, «bizning» — so‘roq olmoshi", "Ikkalasi ham belgilash olmoshi"],
      ["«Hech qachon yolg‘on gapirmang!» gapidagi «hech qachon» so‘zi qaysi ma’no turiga kiradi?", "Bo‘lishsizlik olmoshi (ajratib yoziladi)", "Payt ravishi", "Belgilash olmoshi", "Yuklama"],
      ["«Unga kitob sovg‘a qildik» gapidagi «unga» olmoshida qanday fonetik-imlo hodisasi bor?", "«u + ga» birikishida bitta «n» tovushi ortgan", "Tovush tushishi sodir bo‘lgan", "Unli almashgan", "Tovush o‘zgarishi yo‘q"],
      ["«Har bir o‘quvchi o‘z burchini bilishi lozim» gapidagi olmoshlar:", "«har bir» — belgilash olmoshi; «o‘z» — o‘zlik olmoshi", "Ikkalasi ham kishilik olmoshi", "«har bir» — son; «o‘z» — sifat", "«har bir» — ko‘rsatish; «o‘z» — gumon"],
    ],
    explain: "Olmoshlar ot, sifat, son o‘rnida kelib kishilik, o‘zlik, ko‘rsatish, so‘roq, belgilash, bo‘lishsizlik, gumon turlariga bo‘linadi.",
  },
  // 3: Gapning uyushiq bo'laklari
  {
    topicIdx: 3, diff: 'medium',
    testSamples: [
      ["«Maktab hovlisida gul, rayhon va archalar o‘sadi» gapida uyushiq bo‘laklar qaysi bog‘lovchi bilan bog‘langan?", "Ohang (vergul) va «va» biriktiruv bog‘lovchisi bilan", "Faqat «ammo» zidlov bog‘lovchisi bilan", "«chunki» ergashtiruvchi bog‘lovchisi bilan", "Uyushiq bo‘lak mavjud emas"],
      ["«U tez, aniq, ravon va chiroyli gapirdi» gapida qaysi gap bo‘lagi uyushgan?", "Hol (qanday tarzda?)", "Ega (kim?)", "To‘ldiruvchi (kimni?)", "Kesim"],
      ["«Men bugun ham tarix, ham matematika, ham adabiyot darsiga tayyorlandim» gapida nima uchun «ham» oldidan vergul qo‘yilgan?", "Takroriy «ham... ham...» bog‘lovchisi uyushiq bo‘laklarni bog‘lagani uchun", "Faqat gap oxiri bo‘lgani uchun", "Undalma ajratilgani uchun", "Bu yerda vergul xato qo‘yilgan"],
      ["Qaysi gapda uyushiq kesimlar berilgan?", "Qushlar sayradi, uchdi va baland daraxtga qo‘ndi.", "Bog‘bon olma va anor ko‘chatlarini o‘tqazdi.", "Biz katta va yorug‘ xonada o‘tirdik.", "Kecha va bugun havo iliq bo‘ldi."],
    ],
    examSamples: [
      ["«O‘zbekistonning shaharlari: Toshkent, Samarqand, Buxoro va Xiva qadimiydir» gapida ikki nuqta nega qo‘yilgan?", "«shaharlari» umumlashtiruvchi so‘zi uyushiq bo‘laklardan oldin kelgani uchun", "Gap so‘roq gap bo‘lgani uchun", "Ko‘chirma gap boshlangani uchun", "Kesim ot bilan ifodalangani uchun"],
      ["«Toshkent, Samarqand, Buxoro — barcha shaharlar obod bo‘lmoqda» gapidagi tire (—) vazifasi:", "Umumlashtiruvchi so‘z («barcha shaharlar») uyushiq bo‘laklardan keyin kelganini ko‘rsatadi", "Ega va kesimni ajratadi", "Zidlov bog‘lovchisi o‘rnida kelgan", "Undalmani bildiradi"],
      ["Qaysi gapda uyushiq aniqlovchilar ishlatilgan?", "Biz keng, yorug‘ va shinam sinfda o‘qiymiz.", "O‘quvchilar yozdilar va chizdilar.", "Men ukamga va singlimga sovg‘a oldim.", "Ular erta va kech mashq qildilar."],
      ["Uyushiq bo‘laklar gapdagi qaysi umumiy qoidaga bo‘ysunadi?", "Bir xil so‘roqqa javob bo‘lib, bitta bo‘lakka tobelanadi va teng bog‘lanadi", "Har biri har xil kelishikda bo‘ladi", "Faqat bog‘lovchisiz keladi", "Hech qachon umumlashtiruvchi so‘z olmaydi"],
    ],
    explain: "Uyushiq bo‘laklar bir xil sintaktik vazifada kelib, bitta hokim bo‘lakka bog‘lanadi va ohang hamda teng bog‘lovchilar bilan birikadi.",
  },
  // 4: Miqdor va tartib sonlar
  {
    topicIdx: 4, diff: 'easy',
    testSamples: [
      ["«Sinfimizda yigirma to‘rt nafar o‘quvchi bor» gapidagi sonning turi va imlosi:", "Sanoq son — murakkab son qismlari ajratib yozilgan", "Tartib son — chiziqcha bilan", "Jamlovchi son — qo‘shib yozilgan", "Kasr son"],
      ["«Beshinchi qavat», «uchinchi o‘rin» birikmalaridagi tartib son qo‘shimchasi qaysi?", "-inchi (-nchi)", "-ta", "-tacha", "-ov"],
      ["«Ustoz har bir guruhga beshtadan topshiriq berdi» gapidagi «beshtadan» soni:", "Taqsim son", "Dona son", "Chama son", "Jamlovchi son"],
      ["«Yo‘lning to‘rtdan uch qismini bosib o‘tdik» birikmasidagi son turi:", "Kasr son", "Tartib son", "Dona son", "Jamlovchi son"],
    ],
    examSamples: [
      ["Qaysi qatorda arab va rim raqamlarida tartib sonlarning imlosi mutlaqo to‘g‘ri?", "15-maktab, 8-mart, XIX asr, IV bob", "15 maktab, 8 mart, XIX-asr, IV-bob", "15-inchi maktab, IV-nchi bob", "15.maktab, XIX.asr"],
      ["«O‘ntacha», «yuzlab», «minglarcha» so‘zlari miqdor sonning qaysi turiga kiradi?", "Chama son (taxminiy miqdorni bildiradi)", "Taqsim son", "Jamlovchi son", "Tartib son"],
      ["«2026-yil» va «XXI asr» birikmalarida nega birinchisida chiziqcha bor, ikkinchisida yo‘q?", "Arab raqamidan keyin chiziqcha qo‘yiladi, rim raqamidan keyin esa chiziqcha qo‘yilmaydi", "Yil so‘zida chiziqcha shart, asrda shart emas", "Ikkalasiga ham chiziqcha qo‘yilishi kerak edi", "Bu faqat bosma xatosi"],
      ["«Ikkalamiz» va «uchovlon» so‘zlari miqdor sonning qaysi turi?", "Jamlovchi son", "Sanoq son", "Chama son", "Kasr son"],
    ],
    explain: "Miqdor sonlar sanoq, dona, chama, jamlovchi, taqsim, kasr turlariga bo‘linadi; tartib son arab raqami bilan chiziqchali, rim raqami bilan chiziqchasiz yoziladi.",
  },
  // 5: Sifatlar va ularning tuzilishi
  {
    topicIdx: 5, diff: 'medium',
    testSamples: [
      ["«Oq», «keng», «shirin», «yangi» sifatlari tuzilishiga ko‘ra qaysi turga kiradi?", "Sodda tub sifat", "Sodda yasama sifat", "Qo‘shma sifat", "Juft sifat"],
      ["«Ochiqko‘ngil», «tinchliksevar», «hozirjavob» sifatlari qanday yoziladi?", "Qo‘shma sifat bo‘lgani uchun qo‘shib yoziladi", "Chiziqcha bilan ajratib yoziladi", "Alohida ikki so‘z bo‘lib ajratib yoziladi", "Vergul bilan ajratiladi"],
      ["«Yaxshi-yomon», «uzun-qisqa», «issiq-sovuq» sifatlari tuzilishiga ko‘ra:", "Juft sifatlar (chiziqcha bilan yoziladi)", "Qo‘shma sifatlar", "Takroriy sifatlar", "Sodda tub sifatlar"],
      ["«Sovuqdan-sovuq» yoki «shirin-shirin» sifatlarining tuzilish turi qaysi?", "Takroriy sifatlar", "Qo‘shma sifatlar", "Sodda yasama sifatlar", "Miqdor son"],
    ],
    examSamples: [
      ["Tuzilishiga ko‘ra sifatlarning to‘rt turi to‘g‘ri misollar bilan ko‘rsatilgan qatorni toping:", "sodda (aqlli), qo‘shma (mehnatsevar), juft (katta-kichik), takroriy (baland-baland)", "sodda (mehnatsevar), qo‘shma (aqlli), juft (baland-baland)", "tub (katta-kichik), qo‘shma (oq), juft (yashil)", "barchasi ajratib yoziladi"],
      ["«Qip-qizil», «ko‘m-ko‘k», «yap-yangi» sifatlari qanday ma’no darajasi va qanday yoziladi?", "Orttirma darajadagi sifatlar, chiziqcha bilan yoziladi", "Ozaytirma daraja, qo‘shib yoziladi", "Qiyosiy daraja, ajratib yoziladi", "Juft sifatlar"],
      ["Qaysi qatordagi barcha sifatlar yasovchi qo‘shimcha bilan yasalgan sodda yasama sifatlar?", "bilimli, suvsiz, serhosil, baquvvat", "katta-kichik, ochiqko‘ngil, qora", "baland-baland, oq, shirin", "tez, asta, kecha"],
      ["«Qora-qura» va «bola-chaqa» so‘zlarining o‘xshash imlo jihati nimada?", "Juft so‘zlar bo‘lib, qismlari chiziqcha bilan yoziladi (lekin biri sifat, ikkinchisi ot)", "Ikkalasi ham qo‘shma sifat", "Ikkalasi ham ajratib yoziladi", "Ikkalasi ham ko‘makchi"],
    ],
    explain: "Sifatlar tuzilishiga ko‘ra sodda (tub va yasama), qo‘shma (qo‘shib yoziladi), juft va takroriy (chiziqcha bilan) bo‘ladi.",
  },
  // 6: Bog'lovchilar va ularning vazifalari
  {
    topicIdx: 6, diff: 'medium',
    testSamples: [
      ["«Quyosh chiqdi, ammo havo hali salqin edi» gapidagi «ammo» so‘zi:", "Zidlov bog‘lovchisi", "Biriktiruv bog‘lovchisi", "Ayiruv bog‘lovchisi", "Ergashtiruvchi shart bog‘lovchisi"],
      ["«Agar sen bu kitobni o‘qisang, ko‘p ma’lumotga ega bo‘lasan» gapidagi «agar»:", "Ergashtiruvchi shart bog‘lovchisi", "Teng biriktiruv bog‘lovchisi", "Sof ko‘makchi", "So‘roq yuklamasi"],
      ["«Dam yomg‘ir yog‘ar, dam quyosh charaqlar edi» gapidagi «dam... dam...» bog‘lovchisi:", "Ayiruv bog‘lovchisi", "Zidlov bog‘lovchisi", "Sabab bog‘lovchisi", "Chama son"],
      ["«Bilim olish qiyin, shuning uchun sabr va matonat kerak» gapidagi «shuning uchun»:", "Ergashtiruvchi bog‘lovchi (natija munosabati)", "Uyushiq ega", "O‘zlik olmoshi", "Holat ravishi"],
    ],
    examSamples: [
      ["Teng bog‘lovchilar uch guruhi (biriktiruv, zidlov, ayiruv) to‘g‘ri berilgan qatorni aniqlang:", "va/hamda (biriktiruv), ammo/lekin (zidlov), yo/yoki (ayiruv)", "chunki (biriktiruv), bilan (zidlov), faqat (ayiruv)", "uchun (biriktiruv), -mi (zidlov), agar (ayiruv)", "ham (zidlov), biroq (biriktiruv), yoxud (sabab)"],
      ["Ergashtiruvchi bog‘lovchilar ishtirok etgan gapni belgilang:", "Men uydan barvaqt chiqdim, chunki avtobusga ulgurishim kerak edi.", "Do‘stlar bog‘da sayr qildilar va suhbatlashdilar.", "U keldi, ammo hech narsa demadi.", "Yo sen bor, yo ukang borsin."],
      ["«Garchi tashqarida shamol kuchli bo‘lsa-da, xona issiq edi» gapidagi «garchi»:", "Ergashtiruvchi to‘siqsizlik bog‘lovchisi", "Biriktiruv bog‘lovchisi", "Ayiruv bog‘lovchisi", "Ko‘makchi"],
      ["Bog‘lovchilarning gapdagi asosiy vazifasi nimadan iborat?", "Gap bo‘laklari va qo‘shma gap qismlarini ma’no hamda grammatik jihatdan bog‘lash", "Predmetning belgisini bildirish", "Ish-harakatning bajarilish vaqtini ko‘rsatish", "So‘zga yangi lug‘aviy ma’no qo‘shib yasash"],
    ],
    explain: "Bog‘lovchilar teng (biriktiruv, zidlov, ayiruv) va ergashtiruvchi (chunki, agar, garchi, shuning uchun) turlarga bo‘linadi.",
  },
  // 7: Ko'makchilar va ularning qo'llanilishi
  {
    topicIdx: 7, diff: 'medium',
    testSamples: [
      ["«Sening bilan» emas, «sen bilan» deyilishida «bilan» qaysi turkumga kiradi?", "Sof ko‘makchi", "Ergashtiruvchi bog‘lovchi", "Kishilik olmoshi", "Inkor yuklamasi"],
      ["«Ukam pochta orqali xat yubordi» gapidagi «orqali» so‘zining ma’nosi:", "Vosita munosabatini bildiruvchi sof ko‘makchi", "Payt ravishi", "O‘rin holi", "Tartib son"],
      ["«Uyning oldida», «daraxt tagida» birikmalarida «old», «tag» so‘zlari qanday vazifada?", "Ko‘makchi otlar (vazifadosh ko‘makchi)", "Sof bog‘lovchi", "Kuchaytiruv yuklamasi", "Sifat darajasi"],
      ["«Darsga qadar», «toqqa tomon» birikmalarida otlar qaysi kelishikda turibdi?", "Jo‘nalish kelishigida (-ga)", "Tushum kelishigida (-ni)", "Chiqish kelishigida (-dan)", "Qaratqich kelishigida (-ning)"],
    ],
    examSamples: [
      ["Qaysi qatorda faqat sof ko‘makchilar jamlangan?", "uchun, bilan, kabi, singari, orqali, sari", "va, hamda, ammo, lekin, biroq", "-mi, -ku, -da, faqat, hatto", "old, orqa, tomon, chunki, agar"],
      ["«Soat uchdan boshlab yig‘ilish boshlandi» va «Bundan tashqari hamma tayyor» gaplaridagi «boshlab», «tashqari»:", "Chiqish kelishigini (-dan) boshqaruvchi vazifadosh ko‘makchilar", "Teng bog‘lovchilar", "So‘roq olmoshlari", "Miqdor sonlar"],
      ["«Bilan» so‘zi qaysi gapda ko‘makchi emas, bog‘lovchi vazifasiga yaqin turibdi?", "Ota bilan bola bog‘da ko‘chat o‘tqazishdi («va» o‘rnida uyushiq egani bog‘lagan).", "U qalam bilan chizdi.", "Men avtobus bilan keldim.", "Do‘stim bilan suhbatlashdik."],
      ["Ko‘makchi va kelishik qo‘shimchasining o‘zaro munosabati qaysi javobda to‘g‘ri?", "Ko‘makchilar o‘zi birikkan ot/olmoshdan ma’lum kelishik shaklini (masalan, -ga, -dan) talab qiladi", "Ko‘makchi hamisha so‘zning boshida keladi", "Ko‘makchi faqat fe’l kesimga qo‘shib yoziladi", "Ko‘makchilar o‘zgaruvchan shaxs-son qo‘shimchasi oladi"],
    ],
    explain: "Sof ko‘makchilar (bilan, uchun, kabi) va vazifadosh ko‘makchilar (tomon, old, so‘ng, tashqari) ot va olmoshlarni boshqa so‘zlarga tobelaydi.",
  },
  // 8: Yuklamalar va ularning turlari
  {
    topicIdx: 8, diff: 'medium',
    testSamples: [
      ["«Hatto kichik ukam ham bu masalani yechdi» gapidagi «hatto» so‘zining turi:", "Kuchaytiruv-ta’kid yuklamasi", "Inkor yuklamasi", "So‘roq yuklamasi", "Ko‘makchi"],
      ["«Darsga faqat ikki kishi kechikdi» gapidagi «faqat» yuklamasi qaysi guruhga kiradi?", "Ayiruv-chegaralov yuklamasi", "Gumon yuklamasi", "So‘roq-taajjub yuklamasi", "Zidlov bog‘lovchisi"],
      ["«Sen-chi, ertaga musobaqaga borasanmi?» gapidagi «-chi» va «-mi» yuklamalarining imlosi:", "«-chi» chiziqcha bilan, «-mi» esa so‘zga qo‘shib yoziladi", "Ikkalasi ham qo‘shib yoziladi", "Ikkalasi ham chiziqcha bilan yoziladi", "Ikkalasi ham ajratib yoziladi"],
      ["«U hozir uydadir» gapidagi «-dir» qo‘shimchasi qanday yuklama?", "Gumon (taxmin) yuklamasi", "Inkor yuklamasi", "Ayiruv yuklamasi", "Kesimning o‘tgan zamoni"],
    ],
    examSamples: [
      ["Qaysi qatorda yuklamalarning imlo qoidasi to‘liq to‘g‘ri bajarilgan?", "Keldimi? Sen-chi? Aytdim-ku! Kichikroq-da, faqatgina", "Keldi-mi? Senchi? Aytdimku! Faqat gina", "Keldi mi? Sen chi? Aytdim ku?", "Faqat-gina, kel-dimi"],
      ["«Axir bu haqda senga aytgan edim-ku!» gapidagi «axir» va «-ku» yuklamalari:", "Kuchaytiruv-ta’kid yuklamalari", "So‘roq yuklamalari", "Inkor yuklamalari", "Ayiruv-chegaralov yuklamalari"],
      ["«Na o‘qidi, na yozdi» gapidagi yuklama turi va uning xususiyati:", "«na... na...» inkor yuklamasi; kesim bo‘lishli shaklda keladi", "Kuchaytiruv yuklamasi; kesim bo‘lishsiz shaklda keladi", "Gumon yuklamasi", "Ko‘makchi"],
      ["«U endigina maktabdan keldi-yoq» emas, «keliboq» so‘zida «-oq/-yoq» yuklamasi qanday yoziladi?", "So‘zga qo‘shib yoziladi (keliboq, hoziroq)", "Chiziqcha bilan yoziladi (kelib-oq)", "Ajratib yoziladi (kelib oq)", "Faqat verguldan keyin yoziladi"],
    ],
    explain: "Yuklamalar ma’no jihatidan so‘roq-taajjub, kuchaytiruv-ta’kid, ayiruv-chegaralov, gumon va inkor turlariga bo‘linadi.",
  },
  // 9: Gap bo'laklari tahlili
  {
    topicIdx: 9, diff: 'medium',
    testSamples: [
      ["«Ustoz shogirdlariga foydali maslahatlar berdi» gapidagi to‘ldiruvchilar qaysilar?", "shogirdlariga (vositali) va maslahatlar (vositasiz)", "ustoz va foydali", "foydali va berdi", "shogirdlariga va berdi"],
      ["«O‘quvchilar tongda shahar bog‘iga piyoda bordilar» gapidagi hollar:", "tongda (payt holi), bog‘iga (o‘rin holi), piyoda (ravish/tarz holi)", "o‘quvchilar va bordilar", "shahar va tongda", "faqat bordilar"],
      ["«Kumush qishning sovuq shamoli esmoqda» gapidagi aniqlovchilar qaysilar?", "kumush, qishning, sovuq", "shamoli, esmoqda", "qishning, esmoqda", "faqat esmoqda"],
      ["Gap tahlilida avval qaysi bo‘laklar aniqlanadi?", "Avval bosh bo‘laklar (kesim va ega), so‘ng ikkinchi darajali bo‘laklar", "Avval hol, keyin aniqlovchi", "Faqat uyushiq bo‘laklar", "Avval yuklamalar"],
    ],
    examSamples: [
      ["«Kuchli yomg‘irdan so‘ng havo musaffo bo‘ldi» gapida «musaffo bo‘ldi» qanday bo‘lak?", "Kesim (ot/sifat + ko‘makchi fe’l shaklidagi qo‘shma kesim)", "Ega", "Vositali to‘ldiruvchi", "O‘rin holi"],
      ["«Mening akam texnika fanlariga juda qiziqadi» gapida «mening» so‘zi qaysi bo‘lak?", "Qaratqich aniqlovchi («akam»ga bog‘langan)", "Vositasiz to‘ldiruvchi", "Payt holi", "Ega"],
      ["Ikkinchi darajali bo‘laklarning uch turi va ularning asosiy so‘roqlari to‘g‘ri berilgan qator:", "Aniqlovchi (qanday? kimning?), To‘ldiruvchi (kimni? kimga?), Hol (qachon? qayerda? qay tarzda?)", "Ega (kim?), Kesim (nima qildi?), Yuklama", "Ko‘makchi, Bog‘lovchi, Ravish", "Sifat, Son, Olmosh"],
      ["«Kecha kutubxonadan olingan kitobni ukamga berdim» gapida «kecha» va «ukamga» bo‘laklari:", "«kecha» — payt holi; «ukamga» — vositali to‘ldiruvchi", "«kecha» — ega; «ukamga» — aniqlovchi", "Ikkalasi ham o‘rin holi", "Ikkalasi ham kesim"],
    ],
    explain: "Sintaktik tahlilda bosh bo‘laklar (ega, kesim) va ikkinchi darajali bo‘laklar (aniqlovchi, to‘ldiruvchi, hol) so‘roqlar yordamida ajratiladi.",
  },
  // 10: Adabiyot nazariy atamalar
  {
    topicIdx: 10, diff: 'medium',
    testSamples: [
      ["«Oqbo‘yin» qissasida voqealar rivojining boshidan oxirigacha izchil kechishi qaysi nazariy tushunchani aks ettiradi?", "Syujet", "Peyzaj", "Tashbeh", "Taxallus"],
      ["«Chol va dengiz» qissasida cholning akulalar bilan olishib qaytishida qanday tagma’no bor?", "Insonni yo‘q qilish mumkin, ammo uning irodasini yengib bo‘lmaydi (matonat ramzi)", "Faqat baliq ovlash texnikasini o‘rgatish", "Dengiz kemalarining tuzilishini bayon qilish", "Kundalik ob-havo ma’lumotini berish"],
      ["Zulfiyaning «Sog‘inib» she’ridagi kuzgi tabiat tasviri (peyzaj) asarda qanday vazifa bajaradi?", "Lirik qahramonning sog‘inch va ichki kechinmalarini teranroq ifodalashga xizmat qiladi", "Faqat geografik iqlimni o‘rgatadi", "Asar sarlavhasini almashtiradi", "Matematik hisob-kitobni ko‘rsatadi"],
      ["«Lobo» hikoyasida bo‘rining katta panja izlari va Blankaning qoldirgan belgisi qanday atama bilan izohlanadi?", "Badiiy detal", "Tashbeh", "Doston", "Qofiya"],
    ],
    examSamples: [
      ["Adabiyotshunoslikda syujet, tagma’no va badiiy detal tushunchalarining to‘g‘ri ta’rifi qaysi?", "Syujet — voqealar tizimi; Tagma’no — yashirin chuqur ma’no; Detal — mohiyatni ochuvchi kichik tafsilot", "Syujet — tabiat tasviri; Detal — she’riy qofiya", "Tagma’no — asarning oxirgi so‘zi; Peyzaj — qahramon ismi", "Barchasi faqat grammatika atamalaridir"],
      ["«Vatan — ko‘z qorachig‘imiz, uni asrash muqaddas burch» gapidagi tashbehning ikki tomoni:", "Vatan (o‘xshatiluvchi) va ko‘z qorachig‘i (o‘xshovchi)", "Asrash va burch", "Muqaddas va ko‘z", "Bu gapda tashbeh yo‘q"],
      ["E. Seton-Tompsonning «Lobo» hikoyasidagi tuzoq tafsiloti va E. Hemingueyning «Chol va dengiz» qissasidagi qariya irodasi:", "«Lobo»dagi tuzoq — badiiy detal; «Chol va dengiz»dagi g‘oya — tagma’no", "Ikkalasi ham peyzaj namunasidir", "Ikkalasi ham lirik qahramon qofiyasi", "Ikkalasi ham doston janri"],
      ["Peyzaj tasviri she’r va nasriy asarlarda ko‘pincha nima uchun qo‘llanadi?", "Tabiat manzarasi orqali voqea o‘rnini hamda qahramonning ruhiy holatini aks ettirish uchun", "Faqat asar sahifalarini ko‘paytirish uchun", "Olinma so‘zlar imlosini tekshirish uchun", "Son va olmoshlarni sanash uchun"],
    ],
    explain: "Syujet («Oqbo‘yin»), tagma’no («Chol va dengiz»), peyzaj («Sog‘inib»), badiiy detal («Lobo») va tashbeh adabiy tahlilning tayanch atamalaridir.",
  },
  // 11: Epik va lirik janrlar
  {
    topicIdx: 11, diff: 'medium',
    testSamples: [
      ["«Oqbo‘yin» va «Chol va dengiz» asarlari epik turning qaysi janriga mansub?", "Qissa", "Doston", "Ruboiy", "Latifa"],
      ["Muhammad Alining «Gumbazdagi nur» asari qaysi badiiy janrda yozilgan?", "Doston (voqeaband syujetli yirik she’riy asar)", "Hikoya", "Nasriy qissa", "Maqol"],
      ["Sirojiddin Sayyid va Rasul Hamzatov she’rlarida Vatan, ona tili va insoniylik haqida kuylovchi obraz:", "Lirik qahramon", "Epik dushman", "Badiiy detal", "Grammatik ega"],
      ["Hikoya, qissa va roman epik tur janrlari bo‘lsa, ular hajm bo‘yicha qanday o‘sib boradi?", "Hikoya -> Qissa -> Roman", "Roman -> Hikoya -> Qissa", "Qissa -> Doston -> Hikoya", "Doston -> Masal -> Roman"],
    ],
    examSamples: [
      ["«Qissa» janrining «hikoya» va «roman»dan farqli o‘rni nimada?", "Hajmi va voqealar ko‘lami hikoyadan kengroq, romandan ixchamroq bo‘ladi", "Qissa faqat to‘rt misra she’rdan iborat bo‘ladi", "Romanda syujet bo‘lmaydi, qissada bo‘ladi", "Qissa faqat sahnada ijro etiladi"],
      ["«Doston» janriga xos ikki asosiy belgini ko‘rsating:", "Voqeaband syujetga ega bo‘lishi va asosan she’riy shaklda yozilishi", "Nasriy bo‘lishi va faqat bir sahifadan iborat bo‘lishi", "Hech qanday qahramon ishtirok etmasligi", "Faqat ilmiy atamalar lug‘ati bo‘lishi"],
      ["«Lirik qahramon» bilan «shoirning o‘zi» tushunchalari o‘rtasidagi bog‘liqlik qanday?", "Lirik qahramon shoirning his-tuyg‘u va kechinmalarini badiiy umumlashtirib ifodalovchi obrazdir", "Ular mutlaqo bir-biriga aloqador emas", "Lirik qahramon faqat tarixiy romandagi podshohdir", "Lirik qahramon faqat badiiy detaldir"],
      ["Muhammad Alining «Gumbazdagi nur» dostoni hamda Sirojiddin Sayyid va Rasul Hamzatov she’rlari qaysi adabiy hodisalar misolidir?", "«Gumbazdagi nur» — doston janri; S. Sayyid va R. Hamzatov she’rlari — lirik qahramon kechinmalari", "Ikkalasi ham nasriy qissalar", "Ikkalasi ham xalq maqollari", "Ikkalasi ham sintaktik tahlil jadvallari"],
    ],
    explain: "Qissa («Oqbo‘yin», «Chol va dengiz»), doston («Gumbazdagi nur») va lirik qahramon (S. Sayyid, R. Hamzatov she’rlari) adabiy janr va obraz tizimining asosiy tushunchalaridir.",
  },
];

// Compact 1-semestr fact bank for expansion beyond curated stems (zero duplicate stems)
const EXTRA_BANK: Array<Array<[string, string, string, string]>> = [
  [
    ["akvapark, aviabilet, megabayt", "qo‘shib yoziladigan olinma so‘zlar", "chiziqchali juft sifatlar", "ajratib yoziladigan ko‘makchilar"],
    ["metall, grammatika, kasseta, professor", "qo‘sh undoshli olinma so‘zlar", "tovush tushishi uchragan otlar", "ko‘rsatish olmoshlari"],
    ["biologiya, ekologiya, texnologiya", "-logiya olinma qismli so‘zlar", "buyruq-istak mayli fe’llari", "jamlovchi sonlar"],
    ["metall + lar → metallar", "uchta bir xil undosh yonma-yon yozilmasligi qoidasi", "tovush ortishi qoidasi", "yuklama imlosi"],
  ],
  [
    ["o‘qidi, o‘qiyapti, o‘qimoqchi", "zamon qo‘shimchali fe’lning munosabat shakllari", "olmoshlarning turlari", "ergashtiruvchi bog‘lovchilar"],
    ["yozsa, kelsa, bajarsak", "shart mayli (-sa) shakli", "buyruq-istak mayli", "sodda tub sifatlar"],
    ["boringlar, o‘qisin, yozaylik", "buyruq-istak mayli shakllari", "o‘tgan zamon fe’llari", "taqsim sonlar"],
    ["-man, -san, -di, -miz, -siz", "fe’lning shaxs-son qo‘shimchalari", "kelishik qo‘shimchalari", "ayiruv yuklamalari"],
  ],
  [
    ["men, sen, u, biz, siz, ular", "kishilik olmoshlari", "belgilash olmoshlari", "o‘zlik olmoshi"],
    ["o‘z, o‘zim, o‘zingiz, o‘zlari", "o‘zlik olmoshi shakllari", "ko‘rsatish olmoshlari", "gumon olmoshlari"],
    ["unga, bunda, shundan", "ko‘rsatish/kishilik olmoshida bitta «n» ortishi", "tovush tushishi hodisasi", "chiziqchali sifat"],
    ["kimdir, allakim, hech kim", "gumon va bo‘lishsizlik olmoshlari", "miqdor va tartib sonlar", "sof ko‘makchilar"],
  ],
  [
    ["olma, anor, uzum va shaftolilar", "uyushiq bo‘laklar (bir xil so‘roqli egalar)", "ergashgan qo‘shma gap", "umumlashtiruvchi so‘z"],
    ["ham bilimdon, ham kamtarin", "takroriy bog‘lovchili uyushiq bo‘lak (vergulli)", "yakka «va» bog‘lovchisi", "badiiy detal"],
    ["Hamma mevalar: olma, nok...", "umumlashtiruvchi so‘zdan keyin ikki nuqta (:)", "chiziqcha bilan yoziladigan sifat", "inkor yuklamasi"],
    ["Olma, nok — barcha mevalar", "uyushiq bo‘lakdan keyin tire (—)", "so‘roq yuklamasi", "peyzaj tasviri"],
  ],
  [
    ["beshta, yuztacha, ikkitadan", "dona, chama va taqsim sonlar", "sifat darajalari", "ko‘makchi otlar"],
    ["ikkovimiz, uchala, beshovlon", "jamlovchi sonlar", "kasr sonlar", "tartib sonlar"],
    ["7-sinf, 2025-yil, XXI asr", "arab (chiziqchali) va rim (chiziqchasiz) tartib sonlar", "bo‘lishsizlik olmoshlari", "qo‘shma sifatlar"],
    ["uchdan ikki, beshdan bir", "kasr sonlar", "chama sonlar", "jamlovchi sonlar"],
  ],
  [
    ["mehnatsevar, xushfe’l, ochiqko‘ngil", "qo‘shib yoziladigan qo‘shma sifatlar", "ajratib yoziladigan ko‘makchilar", "chiziqchali takroriy sifatlar"],
    ["katta-kichik, yaxshi-yomon", "chiziqcha bilan yoziladigan juft sifatlar", "sodda tub sifatlar", "ergashtiruvchi bog‘lovchilar"],
    ["baland-baland, shirin-shirin", "chiziqcha bilan yoziladigan takroriy sifatlar", "qo‘shma fe’llar", "gumon olmoshlari"],
    ["bilimli, serhosil, baquvvat", "sodda yasama sifatlar", "tartib sonlar", "sof ko‘makchilar"],
  ],
  [
    ["va, hamda", "biriktiruv bog‘lovchilari (teng bog‘lovchi)", "zidlov bog‘lovchilari", "inkor yuklamalari"],
    ["ammo, lekin, biroq", "zidlov bog‘lovchilari (oldidan vergul qo‘yiladi)", "ayiruv bog‘lovchilari", "sof ko‘makchilar"],
    ["yo, yoki, yoxud, dam... dam...", "ayiruv bog‘lovchilari", "biriktiruv bog‘lovchilari", "tartib sonlar"],
    ["chunki, shuning uchun, agar, garchi", "ergashtiruvchi bog‘lovchilar", "teng bog‘lovchilar", "yuklamalar"],
  ],
  [
    ["bilan, uchun, kabi, singari, orqali", "sof ko‘makchilar", "zidlov bog‘lovchilari", "chiziqchali sifatlar"],
    ["tomon, old, orqa, so‘ng, tashqari", "ko‘makchi vazifasidagi so‘zlar (vazifadosh ko‘makchi)", "kishilik olmoshlari", "jamlovchi sonlar"],
    ["uyga tomon, darsga qadar", "jo‘nalish kelishigini boshqaruvchi ko‘makchilar", "tushum kelishigi", "takroriy sifatlar"],
    ["darsdan so‘ng, bundan tashqari", "chiqish kelishigini boshqaruvchi ko‘makchilar", "shart mayli fe’llari", "so‘roq yuklamalari"],
  ],
  [
    ["-mi, -chi, -a/-ya", "so‘roq-taajjub yuklamalari", "inkor yuklamalari", "biriktiruv bog‘lovchilari"],
    ["-ku, -da, -u/-yu, hatto, axir", "kuchaytiruv-ta’kid yuklamalari", "ayiruv-chegaralov yuklamalari", "sof ko‘makchilar"],
    ["faqat, -gina/-kina/-qina", "ayiruv-chegaralov yuklamalari", "gumon yuklamalari", "miqdor sonlar"],
    ["-dir (kelgandir), na... na...", "gumon va inkor yuklamalari", "teng bog‘lovchilar", "juft sifatlar"],
  ],
  [
    ["Ega (kim? nima?) va Kesim (nima qildi?)", "gapning bosh bo‘laklari", "ikkinchi darajali bo‘laklar", "yordamchi so‘zlar"],
    ["Aniqlovchi (qanday? kimning?)", "ikkinchi darajali bo‘lak — belgi/qarashlilik", "bosh bo‘lak — kesim", "yuklama"],
    ["To‘ldiruvchi (kimni? kimga? nimada?)", "ikkinchi darajali bo‘lak — obyekt", "payt holi", "ega"],
    ["Hol (qachon? qayerda? qay tarzda?)", "ikkinchi darajali bo‘lak — harakat tarzi/o‘rni/vaqti", "aniqlovchi", "to‘ldiruvchi"],
  ],
  [
    ["«Oqbo‘yin» qissasidagi voqealar rivoji", "Syujet (voqealar tizimi)", "Peyzaj (tabiat tasviri)", "Tashbeh (o‘xshatish)"],
    ["«Chol va dengiz»dagi matonat va iroda ramzi", "Tagma’no (yashirin falsafiy mazmun)", "Qofiya", "Tugun"],
    ["Zulfiyaning «Sog‘inib» she’ridagi kuz tasviri", "Peyzaj (tabiat manzarasi)", "Badiiy detal", "Doston"],
    ["«Lobo»dagi izlar va tuzoq; Vatanni ko‘zga o‘xshatish", "Badiiy detal va Tashbeh", "Faqat syujet", "Faqat qissa janri"],
  ],
  [
    ["«Oqbo‘yin», «Chol va dengiz» (hikoyadan katta, romandan kichik)", "Qissa janri", "Doston janri", "Ruboiy janri"],
    ["Muhammad Ali «Gumbazdagi nur» (voqeaband she’riy yirik asar)", "Doston janri", "Nasriy hikoya", "Maqol"],
    ["S. Sayyid va R. Hamzatov she’rlaridagi kechinma egasi", "Lirik qahramon", "Badiiy detal", "Peyzaj"],
    ["Hikoya → Qissa → Roman; She’riy syujetli yirik asar → Doston", "epik va liro-epik janrlar tasnifi", "olinma so‘zlar imlosi", "gap bo‘laklari"],
  ],
];

export function buildUzbekTestBank(baseQuestions: QuestionItem[]): QuestionItem[] {
  const seen = new Set(baseQuestions.map((q) => (typeof q.q === 'string' ? q.q.trim() : q.q.uz.trim())));
  const counts = new Array(UZBEK_GRADE7_TOPICS.length).fill(0);
  for (const q of baseQuestions) {
    const idx = UZBEK_GRADE7_TOPICS.indexOf(q.topic);
    if (idx >= 0) counts[idx]++;
  }

  const perTopicPool: QuestionItem[][] = Array.from({ length: UZBEK_GRADE7_TOPICS.length }, () => []);
  let nextId = 1;
  const makeId = () => `u_t_${nextId++}`;

  for (const r of RULE_SEEDS) {
    perTopicPool[r.topicIdx].push({
      id: makeId(),
      topic: UZBEK_GRADE7_TOPICS[r.topicIdx],
      difficulty: r.diff,
      q: r.testStem,
      opts: [r.answer, ...r.wrongs],
      answer: 0,
      explain: r.explain,
    });
  }

  for (const td of TOPIC_DRILLS) {
    for (const [q, a, w1, w2, w3] of td.testSamples) {
      perTopicPool[td.topicIdx].push({
        id: makeId(),
        topic: UZBEK_GRADE7_TOPICS[td.topicIdx],
        difficulty: td.diff,
        q,
        opts: [a, w1, w2, w3],
        answer: 0,
        explain: td.explain,
      });
    }
  }

  const needed = Math.max(0, 500 - baseQuestions.length);
  const out: QuestionItem[] = [];
  let extraCounter = 0;
  let guard = 0;

  while (out.length < needed && guard++ < 6000) {
    let bestTopic = 0;
    let minCount = counts[0];
    for (let t = 1; t < UZBEK_GRADE7_TOPICS.length; t++) {
      if (counts[t] < minCount) {
        minCount = counts[t];
        bestTopic = t;
      }
    }

    if (perTopicPool[bestTopic].length === 0) {
      const list = EXTRA_BANK[bestTopic];
      const [sample, ans, w1, w2] = list[extraCounter % list.length];
      const round = Math.floor(extraCounter / list.length) + 1;
      const mode = round % 4;
      extraCounter++;
      const stems = [
        `1-semestr mashqi #${round}: «${sample}» qaysi nazariy birlik yoki qoidaga misol bo‘ladi?`,
        `Ona tili va adabiyot sinovi #${round}: «${sample}» namunasi nimani ifodalaydi?`,
        `Bilimni mustahkamlash #${round}: «${sample}» qatori qaysi tushunchaga tegishli?`,
        `Takrorlash savoli #${round}: «${sample}» misoli qaysi bo‘limda o‘rganiladi?`,
      ];
      const diffs: DifficultyLevel[] = ['easy', 'medium', 'hard', 'medium'];
      perTopicPool[bestTopic].push({
        id: makeId(),
        topic: UZBEK_GRADE7_TOPICS[bestTopic],
        difficulty: diffs[mode],
        q: stems[mode],
        opts: [ans, w1, w2, 'Faqat tinish belgilarisiz matn parchasi'],
        answer: 0,
        explain: `«${sample}» — ${ans}.`,
      });
    }

    const cand = perTopicPool[bestTopic].shift()!;
    const stem = (typeof cand.q === 'string' ? cand.q : cand.q.uz).trim();
    if (seen.has(stem)) continue;
    seen.add(stem);
    counts[bestTopic]++;
    out.push(cand);
  }

  return out;
}

export function buildUzbekExamBank(testBank: QuestionItem[]): QuestionItem[] {
  const seen = new Set(testBank.map((q) => (typeof q.q === 'string' ? q.q.trim() : q.q.uz.trim())));
  const counts = new Array(UZBEK_GRADE7_TOPICS.length).fill(0);
  const perTopicPool: QuestionItem[][] = Array.from({ length: UZBEK_GRADE7_TOPICS.length }, () => []);
  let nextId = 1;
  const makeId = () => `u_e_${nextId++}`;

  for (const r of RULE_SEEDS) {
    perTopicPool[r.topicIdx].push({
      id: makeId(),
      topic: UZBEK_GRADE7_TOPICS[r.topicIdx],
      difficulty: r.diff,
      q: r.examStem,
      opts: [r.answer, r.wrongs[1], r.wrongs[2], r.wrongs[0]],
      answer: 0,
      explain: r.explain,
    });
  }

  for (const td of TOPIC_DRILLS) {
    for (const [q, a, w1, w2, w3] of td.examSamples) {
      perTopicPool[td.topicIdx].push({
        id: makeId(),
        topic: UZBEK_GRADE7_TOPICS[td.topicIdx],
        difficulty: td.diff,
        q,
        opts: [a, w1, w2, w3],
        answer: 0,
        explain: td.explain,
      });
    }
  }

  const out: QuestionItem[] = [];
  let extraCounter = 0;
  let guard = 0;

  while (out.length < 500 && guard++ < 6000) {
    let bestTopic = 0;
    let minCount = counts[0];
    for (let t = 1; t < UZBEK_GRADE7_TOPICS.length; t++) {
      if (counts[t] < minCount) {
        minCount = counts[t];
        bestTopic = t;
      }
    }

    if (perTopicPool[bestTopic].length === 0) {
      const list = EXTRA_BANK[bestTopic];
      const [sample, ans, w1, w2] = list[extraCounter % list.length];
      const round = Math.floor(extraCounter / list.length) + 1;
      const mode = round % 4;
      extraCounter++;
      const stems = [
        `ChSB Imtihon topshirig‘i #${round}: «${sample}» misoli qaysi qoida yoki adabiy atamaga mos?`,
        `Yakuniy nazorat savoli #${round}: «${sample}» qatorining to‘g‘ri ilmiy-nazariy ta’rifini toping:`,
        `Imtihon tahlili #${round}: «${sample}» namunasi qaysi hodisani ko‘rsatadi?`,
        `Nazorat ishi #${round}: «${sample}» qaysi turkum yoki janr xususiyatiga ega?`,
      ];
      const diffs: DifficultyLevel[] = ['medium', 'hard', 'medium', 'easy'];
      perTopicPool[bestTopic].push({
        id: makeId(),
        topic: UZBEK_GRADE7_TOPICS[bestTopic],
        difficulty: diffs[mode],
        q: stems[mode],
        opts: [ans, w2, w1, 'Noto‘g‘ri imlo va tasodifiy birikma'],
        answer: 0,
        explain: `«${sample}» to‘g‘ridan-to‘g‘ri ${ans} sirasiga kiradi.`,
      });
    }

    const cand = perTopicPool[bestTopic].shift()!;
    const stem = (typeof cand.q === 'string' ? cand.q : cand.q.uz).trim();
    if (seen.has(stem)) continue;
    seen.add(stem);
    counts[bestTopic]++;
    out.push(cand);
  }

  return out;
}
