import { LabTest } from "../types";

export const LAB_TESTS_DATABASE: LabTest[] = [
  {
    id: "cbc",
    nameAr: "صورة الدم الكاملة (CBC)",
    nameEn: "Complete Blood Count",
    price: 45,
    normalRange: "12.0 - 16.0",
    unit: "g/dL"
  },
  {
    id: "fbs",
    nameAr: "فحص السكر الصائم (FBS)",
    nameEn: "Fasting Blood Sugar",
    price: 25,
    normalRange: "70 - 100",
    unit: "mg/dL"
  },
  {
    id: "urine",
    nameAr: "تحليل البول الكامل (U/A)",
    nameEn: "Urinalysis",
    price: 20,
    normalRange: "Clear / No Protein",
    unit: "Ref"
  },
  {
    id: "creatinine",
    nameAr: "فحص وظائف الكلى (Creatinine)",
    nameEn: "Serum Creatinine",
    price: 35,
    normalRange: "0.6 - 1.2",
    unit: "mg/dL"
  },
  {
    id: "lipid",
    nameAr: "فحص الدهون الثلاثية والكوليسترول",
    nameEn: "Lipid Profile",
    price: 50,
    normalRange: "Less than 200",
    unit: "mg/dL"
  },
  {
    id: "alt_ast",
    nameAr: "فحص وظائف الكبد (ALT/AST)",
    nameEn: "Liver Enzymes test",
    price: 40,
    normalRange: "7 - 56",
    unit: "U/L"
  }
];

export const CLINIC_SPECIALTIES = [
  "الباطنية والأمراض المزمنة",
  "الأطفال وحديثي الولادة",
  "النساء والتوليد",
  "العظام والمفاصل",
  "الجلدية والتناسلية",
  "القلب والأوعية الدموية",
  "الأنف والأذن والحنجرة"
];
