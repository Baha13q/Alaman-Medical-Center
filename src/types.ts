export enum PatientStatus {
  WAITING_DOCTOR = "WAITING_DOCTOR",            // بانتظار مقابلة الطبيب لأول مرة
  PENDING_LAB_PAYMENT = "PENDING_LAB_PAYMENT",  // بانتظار دفع رسوم التحاليل المخبرية
  WAITING_LAB_TEST = "WAITING_LAB_TEST",        // بانتظار إجراء التحاليل في المختبر
  LAB_COMPLETED = "LAB_COMPLETED",              // تم صدور نتائج التحاليل وبانتظار العودة للطبيب
  COMPLETED = "COMPLETED"                       // تم الانتهاء وصرف الدواء وحجز موعد المتابعة
}

export interface LabTest {
  id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  normalRange: string;
  unit: string;
}

export interface PatientLabRequest {
  testId: string;
  nameAr: string;
  nameEn: string;
  price: number;
  resultValue?: string; // القيمة الناتجة (يدخلها فني المعمل)
  isCompleted: boolean;
}

export interface PrescriptionMedicine {
  name: string;
  dosage: string;      // الجرعة (مثال: حبة 3 مرات يومياً)
  duration: string;    // المدة (مثال: 5 أيام)
}

export interface Doctor {
  id: string;          // رقم الطبيب أو الكود التعريفي
  name: string;        // اسم الطبيب الكامل
  specialty: string;   // التخصص الطبي
  fee: number;         // قيمة كشفية الطبيب (ل.س)
  phone: string;       // رقم الهاتف ومكتب التواصل
  room: string;        // عيادة الفحص / رقم الغرفة
  workingHours: string;// ساعات الدوام المحددة
  isActive: boolean;   // حالة الطبيب في الخدمة أم مغادر
}

export interface Patient {
  id: string;          // الرقم الوطني أو رقم الهوية أو معرف تلقائي
  tokenNumber: string; // رقم الانتظار (مثال: A-101)
  name: string;
  age: number;
  gender: "male" | "female";
  phone: string;
  registrationTime: string;
  doctorSpecialty: string;
  
  // الطبيب المطلوب ومبلغ الكشف المرتبط به
  doctorId?: string;     // الرقم التعريفي للطبيب
  doctorName?: string;   // اسم الطبيب المعالج
  consultationFee?: number; // قيمة الكشف المدفوعة

  status: PatientStatus;
  
  // بيانات الطبيب (الزيارة الأولى)
  symptoms?: string;            // الأعراض الشكوى
  initialDiagnosis?: string;    // التشخيص المبدئي
  requestedTests?: PatientLabRequest[]; // التحاليل المطلوبة
  isLabPaid?: boolean;         // هل تم سداد رسوم المعمل؟
  
  // بيانات المختبر
  labNotes?: string;
  labCompletionTime?: string;
  
  // بيانات الطبيب (الزيارة الثانية)
  finalDiagnosis?: string;
  medicines?: PrescriptionMedicine[];
  followUpDate?: string;       // موعد المتابعة (يحدده الاستقبال في النهاية)
}

export interface ClinicStats {
  totalPatientsCount: number;
  waitingDoctorCount: number;
  pendingLabCount: number;
  completedCount: number;
  totalRevenue: number;
}
