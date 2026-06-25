import React, { useState, useEffect } from "react";
import { 
  Workflow, 
  Activity, 
  FlaskConical, 
  Printer, 
  LayoutDashboard, 
  Settings, 
  RefreshCw, 
  Plus, 
  Clock, 
  BookOpen, 
  CheckCircle, 
  Database,
  PcCase,
  Stethoscope
} from "lucide-react";
import { Patient, PatientStatus, PatientLabRequest, Doctor } from "./types";
import { LAB_TESTS_DATABASE } from "./data/labTestsList";
import { INITIAL_DEMO_DOCTORS } from "./data/doctorsList";

import DashboardView from "./components/DashboardView";
import ReceptionTerminal from "./components/ReceptionTerminal";
import DoctorTerminal from "./components/DoctorTerminal";
import LabTerminal from "./components/LabTerminal";
import PrintInvoice from "./components/PrintInvoice";
import DoctorManagement from "./components/DoctorManagement";

// Initial Mock Patients to demonstrate the complete workflow
const INITIAL_DEMO_PATIENTS: Patient[] = [
  {
    id: "pat-1",
    tokenNumber: "A-101",
    name: "ياسر محمود العلي",
    age: 38,
    gender: "male",
    phone: "0944112233",
    registrationTime: "11:15 ص",
    doctorSpecialty: "الباطنية والأمراض المزمنة",
    doctorId: "101",
    doctorName: "د. سامر الحلبي",
    consultationFee: 5000,
    status: PatientStatus.WAITING_DOCTOR
  },
  {
    id: "pat-2",
    tokenNumber: "A-102",
    name: "سعاد عبد الرحمن حسن",
    age: 46,
    gender: "female",
    phone: "0955334466",
    registrationTime: "11:22 ص",
    doctorSpecialty: "النساء والتوليد",
    doctorId: "103",
    doctorName: "د. أحمد خليل",
    consultationFee: 6000,
    status: PatientStatus.PENDING_LAB_PAYMENT,
    symptoms: "آلام حادة أسفل البطن وارتفاع طفيف في درجة الحرارة",
    initialDiagnosis: "جفاف عام مع اشتباه في التهاب القنوات البولية",
    isLabPaid: false,
    requestedTests: [
      {
        testId: "urine",
        nameAr: "تحليل البول الكامل (U/A)",
        nameEn: "Urinalysis",
        price: 20,
        isCompleted: false
      },
      {
        testId: "cbc",
        nameAr: "صورة الدم الكاملة (CBC)",
        nameEn: "Complete Blood Count",
        price: 45,
        isCompleted: false
      }
    ]
  },
  {
    id: "pat-3",
    tokenNumber: "A-103",
    name: "ماجد توفيق حمزة",
    age: 52,
    gender: "male",
    phone: "0933778899",
    registrationTime: "11:05 ص",
    doctorSpecialty: "الأطفال وحديثي الولادة",
    doctorId: "102",
    doctorName: "د. رنا الخطيب",
    consultationFee: 4500,
    status: PatientStatus.WAITING_LAB_TEST,
    symptoms: "إرهاق شديد وخمول وزيادة عطش مفاجئة",
    initialDiagnosis: "اشتباه في مرض السكري النوع الثاني",
    isLabPaid: true,
    requestedTests: [
      {
        testId: "fbs",
        nameAr: "فحص السكر الصائم (FBS)",
        nameEn: "Fasting Blood Sugar",
        price: 25,
        isCompleted: false
      },
      {
        testId: "creatinine",
        nameAr: "فحص وظائف الكلى (Creatinine)",
        nameEn: "Serum Creatinine",
        price: 35,
        isCompleted: false
      }
    ]
  },
  {
    id: "pat-4",
    tokenNumber: "A-104",
    name: "فاطمة أحمد الشامي",
    age: 28,
    gender: "female",
    phone: "0999001122",
    registrationTime: "10:30 ص",
    doctorSpecialty: "الجلدية والتناسلية",
    doctorId: "105",
    doctorName: "د. هالة اليوسف",
    consultationFee: 5000,
    status: PatientStatus.LAB_COMPLETED,
    symptoms: "دوخة مستمرة وفقر دم مجهد",
    initialDiagnosis: "أنيميا ناتجة عن سوء التغذية ونقص الحديد",
    isLabPaid: true,
    requestedTests: [
      {
        testId: "cbc",
        nameAr: "صورة الدم الكاملة (CBC)",
        nameEn: "Complete Blood Count",
        price: 45,
        resultValue: "8.5 (منخفض جداً)",
        isCompleted: true
      },
      {
        testId: "lipid",
        nameAr: "فحص الدهون الثلاثية والكوليسترول",
        nameEn: "Lipid Profile",
        price: 50,
        resultValue: "160 (طبيعي)",
        isCompleted: true
      }
    ],
    labNotes: "العينة طبيعية وسليمة، لوحظ انخفاض كبير في تركيز الهيموجلوبين بالدم.",
    labCompletionTime: "11:10 ص"
  },
  {
    id: "pat-5",
    tokenNumber: "A-105",
    name: "خالد سعيد الغامدي",
    age: 63,
    gender: "male",
    phone: "0966442211",
    registrationTime: "09:15 ص",
    doctorSpecialty: "القلب والأوعية الدموية",
    doctorId: "106",
    doctorName: "د. مازن الشريف",
    consultationFee: 7000,
    status: PatientStatus.COMPLETED,
    symptoms: "تسارع خفيف في ضربات القلب بعد صعود الأدراج",
    initialDiagnosis: "ارتفاع طفيف في دهنيات الدم ونقص لياقة عامة",
    finalDiagnosis: "إجهاد عضلي مرن مع كوليسترول حدّي معتدل",
    isLabPaid: true,
    requestedTests: [
      {
        testId: "lipid",
        nameAr: "فحص الدهون الثلاثية والكوليسترول",
        nameEn: "Lipid Profile",
        price: 50,
        resultValue: "215 (مرتفع قليلاً)",
        isCompleted: true
      }
    ],
    medicines: [
      {
        name: "Panadol Extra (مسكن عند اللزوم)",
        dosage: "حبة واحدة 3 مرات يومياً بعد الطعام",
        duration: "لمدة 3 أيام"
      },
      {
        name: "Lipitor 10mg (منظم دهون ليبيتور)",
        dosage: "حبة واحدة قبل النوم مباشرة",
        duration: "لمدة شهر كامل وبصورة مستمرة"
      }
    ],
    followUpDate: "2026-06-25"
  }
];

export default function App() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [activeStation, setActiveStation] = useState<"reception" | "doctor" | "lab" | "dashboard" | "doctors_mgmt">("reception");
  
  // Real-time local clock
  const [currentTime, setCurrentTime] = useState("");

  // Printer Preview state
  const [printPatient, setPrintPatient] = useState<Patient | null>(null);
  const [printType, setPrintType] = useState<"ticket" | "lab_receipt" | "prescription" | null>(null);

  // Initialize data on load
  useEffect(() => {
    const saved = localStorage.getItem("health_center_patients");
    if (saved) {
      try {
        setPatients(JSON.parse(saved));
      } catch (e) {
        setPatients(INITIAL_DEMO_PATIENTS);
      }
    } else {
      setPatients(INITIAL_DEMO_PATIENTS);
    }

    const savedDocs = localStorage.getItem("health_center_doctors");
    if (savedDocs) {
      try {
        setDoctors(JSON.parse(savedDocs));
      } catch (e) {
        setDoctors(INITIAL_DEMO_DOCTORS);
      }
    } else {
      setDoctors(INITIAL_DEMO_DOCTORS);
    }

    // Refresh clock
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Save patients whenever changes occur
  useEffect(() => {
    if (patients.length > 0) {
      localStorage.setItem("health_center_patients", JSON.stringify(patients));
    }
  }, [patients]);

  // Save doctors option
  useEffect(() => {
    if (doctors.length > 0) {
      localStorage.setItem("health_center_doctors", JSON.stringify(doctors));
    }
  }, [doctors]);

  // Reset to default data
  const handleResetDemoData = () => {
    if (window.confirm("هل أنت متأكد من إعادة ضبط المرضى وتحميل بيانات الدليل التجريبي؟")) {
      setPatients(INITIAL_DEMO_PATIENTS);
      setDoctors(INITIAL_DEMO_DOCTORS);
      localStorage.setItem("health_center_patients", JSON.stringify(INITIAL_DEMO_PATIENTS));
      localStorage.setItem("health_center_doctors", JSON.stringify(INITIAL_DEMO_DOCTORS));
      setActiveStation("reception");
    }
  };

  // Doctor Action handlers
  const handleAddDoctor = (newDoc: Doctor) => {
    setDoctors([newDoc, ...doctors]);
  };

  const handleUpdateDoctor = (updatedDoc: Doctor) => {
    setDoctors(doctors.map(d => d.id === updatedDoc.id ? updatedDoc : d));
  };

  const handleDeleteDoctor = (id: string) => {
    setDoctors(doctors.filter(d => d.id !== id));
  };

  // Add Patient Action
  const handleAddPatient = (patientData: Omit<Patient, "id" | "tokenNumber" | "registrationTime" | "status">) => {
    // Generate token number (e.g., A-101 onwards)
    const tokenIdx = patients.length + 101;
    const token = `A-${tokenIdx}`;
    
    const newPatient: Patient = {
      ...patientData,
      id: `pat-${Date.now()}`,
      tokenNumber: token,
      registrationTime: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
      status: PatientStatus.WAITING_DOCTOR
    };

    setPatients([newPatient, ...patients]);
    
    // Automatically trigger printing of entry ticket!
    handleTriggerPrint(newPatient, "ticket");
  };

  // Update Patient Action (Triggers from doctor / lab / payment)
  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients(
      patients.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
    );
  };

  // Launch printer preview modal
  const handleTriggerPrint = (patient: Patient, type: "ticket" | "lab_receipt" | "prescription") => {
    setPrintPatient(patient);
    setPrintType(type);
  };

  return (
    <div className="flex flex-col min-h-screen text-slate-900 antialiased font-sans bg-slate-50/30">
      
      {/* 1. TOP HEADER PANEL (شريط العيادة الذكي المينيمالي ومحاكاة الأجهزة) */}
      <header className="bg-white border-b border-slate-150 sticky top-0 z-40 shadow-sm/50 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Main Title Portal and Hardware logs in minimal design */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-slate-900 text-white rounded-lg flex items-center justify-center shrink-0 shadow-xs">
              <Workflow className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">المنظومة الرقمية لإدارة المركز الصحي</h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] bg-slate-100 border border-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  متسق مع الطباعة والمسار الإداري
                </span>
              </div>
              
              {/* Device and desktop logging metrics */}
              <div className="flex items-center gap-3 text-[10px] text-slate-400 font-medium mt-1">
                <span className="flex items-center gap-1 text-slate-600">
                  <PcCase className="h-3 w-3 shrink-0" /> الحاسوب الرئيسي: نشط
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-slate-600">
                  <CheckCircle className="h-3 w-3 shrink-0 text-slate-800" /> جلسة الاستقبال: متصلة
                </span>
                <span>&bull;</span>
                <span className="flex items-center gap-1 text-slate-600">
                  <Printer className="h-3 w-3 shrink-0" /> الملحقات: طابعة جاهزة
                </span>
              </div>
            </div>
          </div>

          {/* Local clock + Demo Restore button */}
          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            <div className="flex items-center gap-1.5 bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200">
              <Clock className="h-4 w-4 text-slate-800" />
              <span className="text-xs font-mono font-semibold">{currentTime || "00:00:00"}</span>
            </div>

            <button
              onClick={handleResetDemoData}
              title="إعادة ضبط المرضى والمقاييس لبيانات الدليل"
              className="p-2 text-slate-400 hover:text-slate-800 hover:bg-slate-50 rounded-lg transition-all border border-slate-200 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

        </div>

        {/* 2. STATIONS VIEW NAVIGATION CONTROLS (نظام التنقّل المينيمالي) */}
        <div className="bg-slate-50/50 border-t border-slate-150 py-1.5 px-4 no-print">
          <div className="max-w-7xl mx-auto flex items-center justify-start gap-1 p-1 overflow-x-auto">
            
            <button
              onClick={() => setActiveStation("reception")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeStation === "reception"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Workflow className="h-3.5 w-3.5 shrink-0" />
              1. شباك الاستقبال الفني والمالي
            </button>

            <span className="text-slate-300 text-xs px-1">&larr;</span>

            <button
              onClick={() => setActiveStation("doctor")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeStation === "doctor"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Activity className="h-3.5 w-3.5 shrink-0" />
              2. غرفة الطبيب (التشخيص والعلاج)
            </button>

            <span className="text-slate-300 text-xs px-1">&larr;</span>

            <button
              onClick={() => setActiveStation("lab")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeStation === "lab"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5 shrink-0" />
              3. قسم المختبر والتحاليل الطبية
            </button>

            <div className="h-4 w-[1px] bg-slate-300 mx-1.5 hidden sm:block"></div>

            <button
              onClick={() => setActiveStation("doctors_mgmt")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeStation === "doctors_mgmt"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Stethoscope className="h-3.5 w-3.5 shrink-0 text-teal-500" />
              إدارة كادر الأطباء والعيادات
            </button>

            <div className="h-4 w-[1px] bg-slate-300 mx-2.5 hidden sm:block"></div>

            <button
              onClick={() => setActiveStation("dashboard")}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                activeStation === "dashboard"
                  ? "bg-slate-800 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 shrink-0" />
              لوحة التحكم الإحصائية والسجل العام
            </button>

          </div>
        </div>
      </header>

      {/* 3. MAIN TERMINALS PANEL AND VIEW ROUTER (لوحة التشغيل) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 no-print">
        {activeStation === "reception" && (
          <ReceptionTerminal 
            patients={patients}
            doctors={doctors}
            onAddPatient={handleAddPatient}
            onUpdatePatient={handleUpdatePatient}
            onTriggerPrint={handleTriggerPrint}
          />
        )}

        {activeStation === "doctors_mgmt" && (
          <DoctorManagement 
            doctors={doctors}
            onAddDoctor={handleAddDoctor}
            onUpdateDoctor={handleUpdateDoctor}
            onDeleteDoctor={handleDeleteDoctor}
          />
        )}

        {activeStation === "doctor" && (
          <DoctorTerminal 
            patients={patients}
            onUpdatePatient={handleUpdatePatient}
          />
        )}

        {activeStation === "lab" && (
          <LabTerminal 
            patients={patients}
            onUpdatePatient={handleUpdatePatient}
          />
        )}

        {activeStation === "dashboard" && (
          <DashboardView 
            patients={patients}
            onTriggerPrint={handleTriggerPrint}
          />
        )}
      </main>

      {/* 4. REAL-TIME PHYSICAL PRINTER MODAL INTERFACE (شاشة الطباعة المباشرة) */}
      {printType && printPatient && (
        <PrintInvoice 
          patient={printPatient}
          type={printType}
          onClose={() => {
            setPrintPatient(null);
            setPrintType(null);
          }}
        />
      )}

      {/* 5. FOOTER (مذيل بسيط وأنيق للتصميم المينيمالي) */}
      <footer className="bg-white text-slate-500 text-xs py-6 border-t border-slate-150 mt-12 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2 text-center">
          <p className="font-semibold text-slate-800">نظام إدارة المركز الصحي &copy; {new Date().getFullYear()}</p>
          <p className="text-[10px] text-slate-400">نظام متسق وسريع للمراكز والطباعة المباشرة &bull; الأداء الأمثل والكفاءة الإدارية</p>
        </div>
      </footer>

    </div>
  );
}
