export interface FestivalEvent {
  month: number; // 1-12 BS
  day: number; // 1-32 BS
  titleEn: string;
  titleNp: string;
  isHoliday?: boolean;
  year?: number; // optional: specific BS year only
}

/**
 * Curated major Nepali festivals and national holidays (BS dates).
 * Includes fixed-date national days and verified 2083 BS Poush/Magh events.
 */
export const FESTIVALS: FestivalEvent[] = [
  // Baisakh
  { month: 1, day: 1, titleEn: 'Nepali New Year (Nawa Barsha)', titleNp: 'नयाँ वर्ष', isHoliday: true },
  { month: 1, day: 11, titleEn: 'Loktantra Diwas', titleNp: 'लोकतन्त्र दिवस' },
  { month: 1, day: 18, titleEn: 'International Workers Day', titleNp: 'अन्तर्राष्ट्रिय श्रमिक दिवस', isHoliday: true },
  // Jestha
  { month: 2, day: 15, titleEn: 'Ganatantra Diwas (Republic Day)', titleNp: 'गणतन्त्र दिवस', isHoliday: true },
  // Ashadh
  { month: 3, day: 15, titleEn: 'Dhan Diwas (Asar Pandra)', titleNp: 'धान दिवस (असार पन्ध्र)' },
  // Shrawan
  { month: 4, day: 1, titleEn: 'Saune Sankranti', titleNp: 'साउने संक्रान्ति' },
  // Bhadra
  { month: 5, day: 29, titleEn: 'National Children Day', titleNp: 'राष्ट्रिय बाल दिवस' },
  // Ashwin
  { month: 6, day: 3, titleEn: 'Constitution Day (Samvidhan Diwas)', titleNp: 'संविधान दिवस', isHoliday: true },
  // Kartik
  { month: 7, day: 29, titleEn: 'Chhath Parva', titleNp: 'छठ पर्व', isHoliday: true, year: 2083 },
  // Poush 2083 (verified against Dec 2026 - Jan 2027)
  { month: 9, day: 1, titleEn: 'Dhanu Sankranti', titleNp: 'धनु संक्रान्ति', year: 2083 },
  { month: 9, day: 5, titleEn: 'Mokshada Ekadashi / Gita Jayanti', titleNp: 'मोक्षदा एकादशी / गीता जयन्ती', year: 2083 },
  { month: 9, day: 9, titleEn: 'Yomari Punhi / Udhauli Parva', titleNp: 'योमरी पुन्हि / उधौली पर्व', isHoliday: true, year: 2083 },
  { month: 9, day: 10, titleEn: 'Christmas Day', titleNp: 'क्रिसमस डे', isHoliday: true, year: 2083 },
  { month: 9, day: 15, titleEn: 'Tamu Lhosar', titleNp: 'तमु ल्होसार', isHoliday: true, year: 2083 },
  { month: 9, day: 17, titleEn: 'New Year 2027 / National Topi Day', titleNp: 'नयाँ वर्ष २०२७ / राष्ट्रिय टोपी दिवस', year: 2083 },
  { month: 9, day: 19, titleEn: 'Saphala Ekadashi', titleNp: 'सफला एकादशी', year: 2083 },
  { month: 9, day: 24, titleEn: 'Tol Lhosar', titleNp: 'तोल ल्होसार', year: 2083 },
  { month: 9, day: 27, titleEn: 'Prithvi Jayanti / National Unity Day', titleNp: 'पृथ्वी जयन्ती / राष्ट्रिय एकता दिवस', isHoliday: true },
  // Magh
  { month: 10, day: 1, titleEn: 'Maghe Sankranti', titleNp: 'माघे संक्रान्ति', isHoliday: true },
  { month: 10, day: 16, titleEn: 'Martyrs Day (Sahid Diwas)', titleNp: 'शहीद दिवस', isHoliday: true },
  { month: 10, day: 24, titleEn: 'Gyalpo / Sonam Lhosar', titleNp: 'ल्होसार', isHoliday: true, year: 2083 },
  { month: 10, day: 28, titleEn: 'Vasanta Panchami (Saraswati Puja)', titleNp: 'वसन्त पञ्चमी (सरस्वती पूजा)', year: 2083 },
  // Falgun
  { month: 11, day: 7, titleEn: 'Democracy Day (Prajatantra Diwas)', titleNp: 'प्रजातन्त्र दिवस', isHoliday: true },
  { month: 11, day: 22, titleEn: 'Maha Shivaratri', titleNp: 'महाशिवरात्रि', isHoliday: true, year: 2083 },
  // Chaitra
  { month: 12, day: 7, titleEn: 'Fagu Purnima (Holi)', titleNp: 'फागु पूर्णिमा (होली)', isHoliday: true, year: 2083 },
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
