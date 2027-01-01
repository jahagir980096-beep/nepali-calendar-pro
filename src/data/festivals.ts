export interface FestivalEvent {
  month: number; // 1-12 BS
  day: number; // 1-32 BS
  titleEn: string;
  titleNp: string;
  isHoliday?: boolean;
  year?: number; // optional: specific BS year only
}

/**
 * Nepal Government (Ministry of Home Affairs / Nepal Rajpatra) public holidays
 * and major festivals for 2083 BS (2026–2027 AD), plus fixed-date national holidays
 * applicable across all BS years.
 *
 * Note: Dynamic Islamic holidays (Eid-ul-Fitr, Eid-ul-Adha / Bakr Eid, Eid Milad-un-Nabi,
 * Muharram, Shab-e-Miraj, Shab-e-Barat, Shab-e-Qadr) are computed automatically in
 * src/utils/hijriConverter.ts so there are no duplicate or drifted entries.
 */
export const FESTIVALS: FestivalEvent[] = [
  // Baisakh (month 1)
  { month: 1, day: 1, titleEn: 'Nepali New Year (Nawa Barsha)', titleNp: 'नयाँ वर्ष', isHoliday: true },
  { month: 1, day: 2, titleEn: 'Siruwa Pawani (Regional Holiday)', titleNp: 'सिरुवा पावनी पर्व (झापा/मोरङ/सुनसरी/सिराहा/सप्तरी बिदा)', isHoliday: true, year: 2083 },
  { month: 1, day: 11, titleEn: 'Loktantra Diwas (Democracy Day)', titleNp: 'लोकतन्त्र दिवस', isHoliday: true },
  { month: 1, day: 18, titleEn: 'International Workers Day', titleNp: 'अन्तर्राष्ट्रिय श्रमिक दिवस', isHoliday: true },
  { month: 1, day: 18, titleEn: 'Buddha Jayanti / Ubhauli / Chandi Purnima', titleNp: 'बुद्ध जयन्ती / उभौली पर्व / चण्डी पूर्णिमा', isHoliday: true, year: 2083 },

  // Jestha (month 2)
  { month: 2, day: 15, titleEn: 'Ganatantra Diwas (Republic Day)', titleNp: 'गणतन्त्र दिवस', isHoliday: true },

  // Ashadh (month 3)
  { month: 3, day: 6, titleEn: 'Bhoto Jatra (Kathmandu Valley Holiday)', titleNp: 'भोटो जात्रा (उपत्यका बिदा)', isHoliday: true, year: 2083 },
  { month: 3, day: 15, titleEn: 'Dhan Diwas (National Paddy Day)', titleNp: 'धान दिवस (असार पन्ध्र)' },
  { month: 3, day: 29, titleEn: 'Bhanu Jayanti', titleNp: 'भानु जयन्ती', year: 2083 },

  // Shrawan (month 4)
  { month: 4, day: 1, titleEn: 'Saune Sankranti', titleNp: 'साउने संक्रान्ति' },

  // Bhadra (month 5)
  { month: 5, day: 12, titleEn: 'Janai Purnima / Raksha Bandhan', titleNp: 'जनै पूर्णिमा / रक्षाबन्धन', isHoliday: true, year: 2083 },
  { month: 5, day: 13, titleEn: 'Gai Jatra (Kathmandu Valley & Newar Holiday)', titleNp: 'गाईजात्रा (उपत्यका / नेवार समुदाय बिदा)', isHoliday: true, year: 2083 },
  { month: 5, day: 19, titleEn: 'Shree Krishna Janmashtami', titleNp: 'श्रीकृष्ण जन्माष्टमी', isHoliday: true, year: 2083 },
  { month: 5, day: 19, titleEn: 'Gaura Parva (Regional / Community Holiday)', titleNp: 'गौरा पर्व (सुदूरपश्चिम / समुदाय बिदा)', isHoliday: true, year: 2083 },
  { month: 5, day: 22, titleEn: 'Civil Service Day (Nijamati Sewa Diwas)', titleNp: 'निजामती सेवा दिवस', year: 2083 },
  { month: 5, day: 29, titleEn: 'Haritalika Teej (Women Holiday)', titleNp: 'हरितालिका तीज (महिला बिदा)', isHoliday: true, year: 2083 },
  { month: 5, day: 29, titleEn: 'National Children Day', titleNp: 'राष्ट्रिय बाल दिवस' },
  { month: 5, day: 30, titleEn: 'Rishi Panchami', titleNp: 'ऋषि पञ्चमी', year: 2083 },

  // Ashwin (month 6)
  { month: 6, day: 3, titleEn: 'Constitution Day (Samvidhan Diwas)', titleNp: 'संविधान दिवस / राष्ट्रिय दिवस', isHoliday: true },
  { month: 6, day: 9, titleEn: 'Indra Jatra (Kathmandu Valley Holiday)', titleNp: 'इन्द्रजात्रा (उपत्यका बिदा)', isHoliday: true, year: 2083 },
  { month: 6, day: 18, titleEn: 'Jitiya Parva (Women Holiday)', titleNp: 'जितिया पर्व (महिला बिदा)', isHoliday: true, year: 2083 },
  { month: 6, day: 25, titleEn: 'Ghatasthapana (Dashain)', titleNp: 'घटस्थापना (दशैं सुरु)', isHoliday: true, year: 2083 },
  { month: 6, day: 31, titleEn: 'Fulpati (Dashain Holiday)', titleNp: 'फूलपाती (दशैं बिदा)', isHoliday: true, year: 2083 },

  // Kartik (month 7)
  { month: 7, day: 1, titleEn: 'Maha Ashtami (Dashain Holiday)', titleNp: 'महा अष्टमी (दशैं बिदा)', isHoliday: true, year: 2083 },
  { month: 7, day: 2, titleEn: 'Dashain Public Holiday', titleNp: 'दशैं सार्वजनिक बिदा', isHoliday: true, year: 2083 },
  { month: 7, day: 3, titleEn: 'Maha Navami (Dashain Holiday)', titleNp: 'महा नवमी (दशैं बिदा)', isHoliday: true, year: 2083 },
  { month: 7, day: 4, titleEn: 'Vijaya Dashami (Tika)', titleNp: 'विजया दशमी (टीका)', isHoliday: true, year: 2083 },
  { month: 7, day: 5, titleEn: 'Ekadashi (Dashain Holiday)', titleNp: 'एकादशी (दशैं बिदा)', isHoliday: true, year: 2083 },
  { month: 7, day: 6, titleEn: 'Dwadashi (Dashain Holiday)', titleNp: 'द्वादशी (दशैं बिदा)', isHoliday: true, year: 2083 },
  { month: 7, day: 22, titleEn: 'Kukur Tihar / Laxmi Puja', titleNp: 'कुकुर तिहार / लक्ष्मी पूजा', isHoliday: true, year: 2083 },
  { month: 7, day: 23, titleEn: 'Gai Tihar / Govardhan Puja', titleNp: 'गाई तिहार / गोवर्धन पूजा', isHoliday: true, year: 2083 },
  { month: 7, day: 24, titleEn: 'Mha Puja / Nepal Sambat 1147', titleNp: 'म्हः पूजा / नेपाल संवत् ११४७', isHoliday: true, year: 2083 },
  { month: 7, day: 25, titleEn: 'Bhai Tika (Kija Puja)', titleNp: 'भाइटीका (किजा पूजा)', isHoliday: true, year: 2083 },
  { month: 7, day: 25, titleEn: 'Falgunanda Jayanti (Kirat Community Holiday)', titleNp: 'फाल्गुनन्द जयन्ती (किरात समुदाय बिदा)', isHoliday: true, year: 2083 },
  { month: 7, day: 26, titleEn: 'Tihar Public Holiday', titleNp: 'तिहार सार्वजनिक बिदा', isHoliday: true, year: 2083 },
  { month: 7, day: 29, titleEn: 'Chhath Parva', titleNp: 'छठ पर्व', isHoliday: true, year: 2083 },

  // Mangsir (month 8)
  { month: 8, day: 4, titleEn: 'Haribodhini Ekadashi (Tulsi Bibaha)', titleNp: 'हरिबोधिनी एकादशी (तुलसी विवाह)', year: 2083 },
  { month: 8, day: 8, titleEn: 'Guru Nanak Jayanti (Sikh Community Holiday)', titleNp: 'गुरु नानक जयन्ती (सिख समुदाय बिदा)', isHoliday: true, year: 2083 },
  { month: 8, day: 17, titleEn: 'Int. Day of Persons with Disabilities', titleNp: 'अन्तर्राष्ट्रिय अपाङ्गता दिवस (अपाङ्गता बिदा)', isHoliday: true, year: 2083 },
  { month: 8, day: 28, titleEn: 'Bibaha Panchami', titleNp: 'विवाह पञ्चमी', year: 2083 },

  // Poush (month 9)
  { month: 9, day: 1, titleEn: 'Dhanu Sankranti', titleNp: 'धनु संक्रान्ति', year: 2083 },
  { month: 9, day: 5, titleEn: 'Mokshada Ekadashi / Gita Jayanti', titleNp: 'मोक्षदा एकादशी / गीता जयन्ती', year: 2083 },
  { month: 9, day: 9, titleEn: 'Yomari Punhi / Udhauli / Jyapu Diwas', titleNp: 'योमरी पुन्हि / उधौली पर्व / ज्यापु दिवस', isHoliday: true, year: 2083 },
  { month: 9, day: 10, titleEn: 'Christmas Day', titleNp: 'क्रिसमस डे', isHoliday: true, year: 2083 },
  { month: 9, day: 15, titleEn: 'Tamu Lhosar', titleNp: 'तमु ल्होसार', isHoliday: true, year: 2083 },
  { month: 9, day: 17, titleEn: 'New Year 2027 / National Topi Day', titleNp: 'नयाँ वर्ष २०२७ / राष्ट्रिय टोपी दिवस', year: 2083 },
  { month: 9, day: 19, titleEn: 'Saphala Ekadashi', titleNp: 'सफला एकादशी', year: 2083 },
  { month: 9, day: 24, titleEn: 'Tol Lhosar', titleNp: 'तोल ल्होसार', year: 2083 },
  { month: 9, day: 27, titleEn: 'Prithvi Jayanti / National Unity Day', titleNp: 'पृथ्वी जयन्ती / राष्ट्रिय एकता दिवस', isHoliday: true },

  // Magh (month 10)
  { month: 10, day: 1, titleEn: 'Maghe Sankranti / Maghi Parva', titleNp: 'माघे संक्रान्ति / माघी पर्व', isHoliday: true },
  { month: 10, day: 16, titleEn: 'Martyrs Day (Sahid Diwas)', titleNp: 'शहीद दिवस', isHoliday: true },
  { month: 10, day: 24, titleEn: 'Sonam Lhosar', titleNp: 'सोनाम ल्होसार', isHoliday: true, year: 2083 },
  { month: 10, day: 28, titleEn: 'Vasanta Panchami / Saraswati Puja (Schools)', titleNp: 'वसन्त पञ्चमी / सरस्वती पूजा (शिक्षण संस्था बिदा)', isHoliday: true, year: 2083 },

  // Falgun (month 11)
  { month: 11, day: 7, titleEn: 'National Democracy Day (Prajatantra Diwas)', titleNp: 'राष्ट्रिय प्रजातन्त्र दिवस', isHoliday: true },
  { month: 11, day: 22, titleEn: 'Maha Shivaratri / Army Day', titleNp: 'महाशिवरात्रि / सेना दिवस', isHoliday: true, year: 2083 },
  { month: 11, day: 24, titleEn: 'International Women Day', titleNp: 'अन्तर्राष्ट्रिय महिला दिवस', isHoliday: true, year: 2083 },
  { month: 11, day: 25, titleEn: 'Gyalpo Lhosar', titleNp: 'ग्याल्पो ल्होसार', isHoliday: true, year: 2083 },

  // Chaitra (month 12)
  { month: 12, day: 7, titleEn: 'Fagu Purnima / Holi (Hills)', titleNp: 'फागु पूर्णिमा / होली (पहाडी जिल्ला)', isHoliday: true, year: 2083 },
  { month: 12, day: 8, titleEn: 'Fagu Purnima / Holi (Terai)', titleNp: 'फागु पूर्णिमा / होली (तराई जिल्ला)', isHoliday: true, year: 2083 },
  { month: 12, day: 22, titleEn: 'Chaite Dashain', titleNp: 'चैते दशैं', year: 2083 },
  { month: 12, day: 23, titleEn: 'Ram Navami (Regional / Community Holiday)', titleNp: 'रामनवमी (मधेस / समुदाय बिदा)', isHoliday: true, year: 2083 },
  { month: 12, day: 23, titleEn: 'Ghode Jatra (Kathmandu Valley Holiday)', titleNp: 'घोडेजात्रा (उपत्यका बिदा)', isHoliday: true, year: 2083 },
];

export function getFestivalsForDate(year: number, month: number, day: number): FestivalEvent[] {
  return FESTIVALS.filter(
    (f) => f.month === month && f.day === day && (!f.year || f.year === year)
  );
}

export function getFestivalsForMonth(year: number, month: number): FestivalEvent[] {
  return FESTIVALS.filter((f) => f.month === month && (!f.year || f.year === year)).sort(
    (a, b) => a.day - b.day
  );
}
