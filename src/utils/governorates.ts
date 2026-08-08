export const IRAQI_GOVERNORATES = [
  'بغداد',
  'البصرة',
  'نينوى',
  'أربيل',
  'النجف',
  'كربلاء',
  'الأنبار',
  'بابل',
  'ديالى',
  'ذي قار',
  'دهوك',
  'السليمانية',
  'صلاح الدين',
  'كركوك',
  'القادسية',
  'المثنى',
  'ميسان',
  'واسط'
] as const;

export type IraqiGovernorate = typeof IRAQI_GOVERNORATES[number];
