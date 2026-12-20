export const NEPAL_PROVINCES = [
  'Bagmati Province',
  'Koshi Province',
  'Madhesh Province',
  'Gandaki Province',
  'Lumbini Province',
  'Karnali Province',
  'Sudurpashchim Province',
] as const;

export const NEPAL_DISTRICTS_BY_PROVINCE: Record<string, string[]> = {
  'Bagmati Province': [
    'Kathmandu',
    'Lalitpur',
    'Bhaktapur',
    'Kavrepalanchok',
    'Chitwan',
    'Makwanpur',
    'Dhading',
    'Nuwakot',
    'Sindhupalchok',
    'Sindhuli',
    'Ramechhap',
    'Dolakha',
    'Rasuwa',
  ],
  'Koshi Province': [
    'Morang',
    'Sunsari',
    'Jhapa',
    'Ilam',
    'Dhankuta',
    'Udayapur',
    'Bhojpur',
    'Sankhuwasabha',
    'Solukhumbu',
    'Okhaldhunga',
    'Khotang',
    'Panchthar',
    'Taplejung',
    'Terhathum',
  ],
  'Madhesh Province': [
    'Siraha',
    'Saptari',
    'Dhanusha',
    'Mahottari',
    'Sarlahi',
    'Rautahat',
    'Bara',
    'Parsa',
  ],
  'Gandaki Province': [
    'Kaski',
    'Tanahun',
    'Gorkha',
    'Syangja',
    'Nawalpur',
    'Baglung',
    'Parbat',
    'Myagdi',
    'Lamjung',
    'Manang',
    'Mustang',
  ],
  'Lumbini Province': [
    'Rupandehi',
    'Banke',
    'Dang',
    'Kapilvastu',
    'Palpa',
    'Nawalparasi West',
    'Bardiya',
    'Gulmi',
    'Arghakhanchi',
    'Pyuthan',
    'Rolpa',
    'Eastern Rukum',
  ],
  'Karnali Province': [
    'Surkhet',
    'Jumla',
    'Dailekh',
    'Salyan',
    'Jajarkot',
    'Kalikot',
    'Dolpa',
    'Humla',
    'Mugu',
    'Western Rukum',
  ],
  'Sudurpashchim Province': [
    'Kailali',
    'Kanchanpur',
    'Dadeldhura',
    'Doti',
    'Baitadi',
    'Achham',
    'Bajhang',
    'Bajura',
    'Darchula',
  ],
};

export const NEPAL_MUNICIPALITIES_BY_DISTRICT: Record<string, string[]> = {
  Kathmandu: [
    'Kathmandu Metropolitan',
    'Budhanilkantha Municipality',
    'Tokha Municipality',
    'Kirtipur Municipality',
    'Tarakeshwar Municipality',
    'Nagarjun Municipality',
    'Gokarneshwar Municipality',
    'Chandragiri Municipality',
    'Kageshwari Manohara Municipality',
    'Shankharapur Municipality',
    'Dakshinkali Municipality',
  ],
  Lalitpur: [
    'Lalitpur Metropolitan',
    'Mahalaxmi Municipality',
    'Godawari Municipality',
    'Konjyosom Rural Municipality',
    'Bagmati Rural Municipality',
  ],
  Bhaktapur: [
    'Bhaktapur Municipality',
    'Madhyapur Thimi Municipality',
    'Suryabinayak Municipality',
    'Changunarayan Municipality',
  ],
  Chitwan: [
    'Bharatpur Metropolitan',
    'Ratnanagar Municipality',
    'Khairahani Municipality',
    'Kalika Municipality',
    'Rapti Municipality',
  ],
  Morang: [
    'Biratnagar Metropolitan',
    'Sundarharaicha Municipality',
    'Belbari Municipality',
    'Urlabari Municipality',
    'Pathari Shanishchare Municipality',
  ],
  Sunsari: [
    'Itahari Sub-Metropolitan',
    'Dharan Sub-Metropolitan',
    'Inaruwa Municipality',
    'Duhabi Municipality',
  ],
  Jhapa: [
    'Mechinagar Municipality',
    'Birtamod Municipality',
    'Damak Municipality',
    'Bhadrapur Municipality',
  ],
  Siraha: [
    'Lahan Municipality',
    'Siraha Municipality',
    'Golbazar Municipality',
    'Mirchaiya Municipality',
    'Dhangadhimai Municipality',
  ],
  Kaski: [
    'Pokhara Metropolitan',
    'Annapurna Rural Municipality',
    'Machhapuchchhre Rural Municipality',
  ],
  Rupandehi: [
    'Butwal Sub-Metropolitan',
    'Siddharthanagar Municipality',
    'Tilottama Municipality',
    'Sainamaina Municipality',
  ],
  Banke: [
    'Nepalgunj Sub-Metropolitan',
    'Kohalpur Municipality',
  ],
  Kailali: [
    'Dhangadhi Sub-Metropolitan',
    'Tikapur Municipality',
    'Godawari Municipality',
  ],
};

/** Returns district options for a province, preserving any custom/GPS-detected value. */
export function getDistrictOptions(province: string, currentDistrict: string): string[] {
  const base = NEPAL_DISTRICTS_BY_PROVINCE[province] || Object.values(NEPAL_DISTRICTS_BY_PROVINCE).flat();
  const trimmed = currentDistrict.trim();
  if (trimmed && !base.includes(trimmed)) {
    return [trimmed, ...base];
  }
  return base;
}

/** Returns municipality options for a district, preserving any custom/GPS-detected value. */
export function getMunicipalityOptions(district: string, currentMunicipality: string): string[] {
  const base = NEPAL_MUNICIPALITIES_BY_DISTRICT[district] || [
    `${district} Municipality`,
    `${district} Sub-Metropolitan`,
    `${district} Rural Municipality`,
  ];
  const trimmed = currentMunicipality.trim();
  if (trimmed && !base.includes(trimmed)) {
    return [trimmed, ...base];
  }
  return base;
}
