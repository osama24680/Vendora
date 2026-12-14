// Egypt's 27 governorates: where each one's capital is (for the delivery map)
// and which Shipping Info zone it falls in. The address forms offer exactly
// these names, so every new address can be placed on the map.
//
// Shipping Info lists four zones. Three governorates aren't named there, so
// these are our call: Matrouh -> Alexandria & the Delta (it is reached via
// Alexandria), Red Sea and New Valley -> Upper Egypt (the longest window).

export const SHIPPING_ZONES = {
  cairo: { name: "Cairo & Giza", time: "1–2 working days" },
  delta: { name: "Alexandria & the Delta", time: "2–4 working days" },
  canal: { name: "Canal cities & Sinai", time: "3–5 working days" },
  upper: { name: "Upper Egypt", time: "3–6 working days" },
} as const;

export interface IGovernorate {
  name: string;
  /** the capital, where the parcel is shown arriving */
  capital: string;
  lon: number;
  lat: number;
  zone: keyof typeof SHIPPING_ZONES;
  /** other names people type for it (its cities), lower case */
  aliases: string[];
}

const g = (
  name: string,
  capital: string,
  lon: number,
  lat: number,
  zone: IGovernorate["zone"],
  aliases: string[] = [],
): IGovernorate => ({ name, capital, lon, lat, zone, aliases });

// North to south, roughly as people think of them
export const GOVERNORATES: IGovernorate[] = [
  g("Cairo", "Cairo", 31.24, 30.04, "cairo", ["new cairo", "nasr city", "maadi", "heliopolis", "القاهرة"]),
  g("Giza", "Giza", 31.21, 30.01, "cairo", ["6th of october", "october", "sheikh zayed", "الجيزة"]),
  g("Qalyubia", "Banha", 31.18, 30.46, "delta", ["banha", "shubra el kheima", "القليوبية"]),
  g("Alexandria", "Alexandria", 29.92, 31.2, "delta", ["alex", "الإسكندرية", "اسكندرية"]),
  g("Beheira", "Damanhur", 30.47, 31.03, "delta", ["damanhur", "البحيرة"]),
  g("Matrouh", "Marsa Matruh", 27.24, 31.35, "delta", ["matruh", "marsa matrouh", "مطروح"]),
  g("Kafr El Sheikh", "Kafr El Sheikh", 30.94, 31.11, "delta", ["كفر الشيخ"]),
  g("Gharbia", "Tanta", 31.0, 30.79, "delta", ["tanta", "mahalla", "الغربية"]),
  g("Monufia", "Shibin El Kom", 31.01, 30.55, "delta", ["shibin", "menoufia", "المنوفية"]),
  g("Dakahlia", "Mansoura", 31.38, 31.04, "delta", ["mansoura", "الدقهلية", "المنصورة"]),
  g("Damietta", "Damietta", 31.81, 31.42, "delta", ["دمياط"]),
  g("Sharqia", "Zagazig", 31.5, 30.59, "delta", ["zagazig", "الشرقية"]),
  g("Port Said", "Port Said", 32.3, 31.26, "canal", ["بورسعيد"]),
  g("Ismailia", "Ismailia", 32.27, 30.6, "canal", ["الإسماعيلية"]),
  g("Suez", "Suez", 32.55, 29.97, "canal", ["السويس"]),
  g("North Sinai", "Arish", 33.8, 31.13, "canal", ["arish", "el arish", "شمال سيناء"]),
  g("South Sinai", "El Tor", 33.62, 28.24, "canal", ["sharm", "sharm el sheikh", "dahab", "el tor", "جنوب سيناء"]),
  g("Faiyum", "Faiyum", 30.84, 29.31, "upper", ["fayoum", "الفيوم"]),
  g("Beni Suef", "Beni Suef", 31.1, 29.07, "upper", ["بني سويف"]),
  g("Minya", "Minya", 30.75, 28.1, "upper", ["المنيا"]),
  g("Asyut", "Asyut", 31.18, 27.18, "upper", ["assiut", "أسيوط"]),
  g("New Valley", "Kharga", 30.55, 25.45, "upper", ["kharga", "الوادي الجديد"]),
  g("Sohag", "Sohag", 31.69, 26.56, "upper", ["سوهاج"]),
  g("Red Sea", "Hurghada", 33.81, 27.26, "upper", ["hurghada", "marsa alam", "البحر الأحمر", "الغردقة"]),
  g("Qena", "Qena", 32.73, 26.16, "upper", ["قنا"]),
  g("Luxor", "Luxor", 32.64, 25.69, "upper", ["الأقصر"]),
  g("Aswan", "Aswan", 32.9, 24.09, "upper", ["أسوان"]),
];

/** The governorate an address names: its exact name, or a city in it */
export function findGovernorate(text?: string): IGovernorate | undefined {
  const t = text?.trim().toLowerCase();
  if (!t) return undefined;
  return (
    GOVERNORATES.find((gov) => gov.name.toLowerCase() === t) ??
    GOVERNORATES.find(
      (gov) =>
        t.includes(gov.name.toLowerCase()) ||
        gov.aliases.some((a) => t.includes(a)),
    )
  );
}
