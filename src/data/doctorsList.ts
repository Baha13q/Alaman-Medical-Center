import { Doctor } from "../types";

export const INITIAL_DEMO_DOCTORS: Doctor[] = [
  {
    id: "101",
    name: "د. سامر الحلبي",
    specialty: "الباطنية والأمراض المزمنة",
    fee: 5000,
    phone: "0933111222",
    room: "غرفة 1-A",
    workingHours: "08:00 ص - 02:00 م",
    isActive: true
  },
  {
    id: "102",
    name: "د. رنا الخطيب",
    specialty: "الأطفال وحديثي الولادة",
    fee: 4500,
    phone: "0944222333",
    room: "غرفة 1-B",
    workingHours: "09:00 ص - 03:00 م",
    isActive: true
  },
  {
    id: "103",
    name: "د. أحمد خليل",
    specialty: "النساء والتوليد",
    fee: 6000,
    phone: "0955333444",
    room: "غرفة 2-A",
    workingHours: "10:00 ص - 04:00 م",
    isActive: true
  },
  {
    id: "104",
    name: "د. منير العثمان",
    specialty: "العظام والمفاصل",
    fee: 5500,
    phone: "0966444555",
    room: "غرفة 2-B",
    workingHours: "08:00 ص - 01:00 م",
    isActive: true
  },
  {
    id: "105",
    name: "د. هالة اليوسف",
    specialty: "الجلدية والتناسلية",
    fee: 5000,
    phone: "0988555666",
    room: "غرفة 3-A",
    workingHours: "12:00 م - 06:00 م",
    isActive: true
  },
  {
    id: "106",
    name: "د. مازن الشريف",
    specialty: "القلب والأوعية الدموية",
    fee: 7000,
    phone: "0999666777",
    room: "غرفة 3-B",
    workingHours: "09:00 ص - 02:00 م",
    isActive: true
  },
  {
    id: "107",
    name: "د. فادي صبحي",
    specialty: "الأنف والأذن والحنجرة",
    fee: 4800,
    phone: "0911777888",
    room: "غرفة 4-A",
    workingHours: "10:00 ص - 03:00 م",
    isActive: true
  }
];
