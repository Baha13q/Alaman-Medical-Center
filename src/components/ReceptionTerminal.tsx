import React, { useState } from "react";
import { UserPlus, Search, Phone, User, CalendarDays, Clock, DollarSign, ArrowLeft, Printer, RefreshCw, Layers } from "lucide-react";
import { Patient, PatientStatus, Doctor } from "../types";
import { CLINIC_SPECIALTIES } from "../data/labTestsList";

interface ReceptionTerminalProps {
  patients: Patient[];
  doctors: Doctor[];
  onAddPatient: (patientData: Omit<Patient, "id" | "tokenNumber" | "registrationTime" | "status">) => void;
  onUpdatePatient: (updatedPatient: Patient) => void;
  onTriggerPrint: (patient: Patient, type: "ticket" | "lab_receipt" | "prescription") => void;
}

export default function ReceptionTerminal({
  patients,
  doctors,
  onAddPatient,
  onUpdatePatient,
  onTriggerPrint,
}: ReceptionTerminalProps) {
  // Setup registration state
  const [name, setName] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [gender, setGender] = useState<"male" | "female">("male");
  const [phone, setPhone] = useState("");
  const [specialty, setSpecialty] = useState(CLINIC_SPECIALTIES[0]);
  
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [consultationFee, setConsultationFee] = useState<number>(0);

  // Set initial doctor on mount/load
  React.useEffect(() => {
    if (doctors && doctors.length > 0 && !selectedDoctorId) {
      const activeDocs = doctors.filter(d => d.isActive);
      const defaultDoc = activeDocs.length > 0 ? activeDocs[0] : doctors[0];
      if (defaultDoc) {
        setSelectedDoctorId(defaultDoc.id);
        setSpecialty(defaultDoc.specialty);
        setConsultationFee(defaultDoc.fee);
      }
    }
  }, [doctors, selectedDoctorId]);

  const handleDoctorChange = (doctorId: string) => {
    setSelectedDoctorId(doctorId);
    const doc = doctors.find(d => d.id === doctorId);
    if (doc) {
      setSpecialty(doc.specialty);
      setConsultationFee(doc.fee);
    }
  };

  // Search/Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "waiting_doctor" | "pending_payment" | "completed">("all");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !age) return;
    
    const docObj = doctors.find(d => d.id === selectedDoctorId);

    onAddPatient({
      name,
      age: Number(age),
      gender,
      phone,
      doctorSpecialty: specialty,
      doctorId: selectedDoctorId,
      doctorName: docObj ? docObj.name : "",
      consultationFee: Number(consultationFee)
    });

    // Reset Form
    setName("");
    setAge("");
    setPhone("");
    
    // Choose first active doctor as default again
    if (doctors && doctors.length > 0) {
      const activeDocs = doctors.filter(d => d.isActive);
      const defaultDoc = activeDocs.length > 0 ? activeDocs[0] : doctors[0];
      if (defaultDoc) {
        setSelectedDoctorId(defaultDoc.id);
        setSpecialty(defaultDoc.specialty);
        setConsultationFee(defaultDoc.fee);
      }
    }
  };

  // Helper to handle payment action
  const handlePayLabFees = (patient: Patient) => {
    const updatedPatient: Patient = {
      ...patient,
      isLabPaid: true,
      status: PatientStatus.WAITING_LAB_TEST
    };
    onUpdatePatient(updatedPatient);
    onTriggerPrint(updatedPatient, "lab_receipt");
  };

  // Helper to schedule follow up appointment and complete
  const [followUpDates, setFollowUpDates] = useState<{ [patientId: string]: string }>({});

  const handleCompleteRegistration = (patient: Patient) => {
    const dateStr = followUpDates[patient.id];
    if (!dateStr) return;

    const updatedPatient: Patient = {
      ...patient,
      followUpDate: dateStr,
      status: PatientStatus.COMPLETED
    };
    onUpdatePatient(updatedPatient);
    onTriggerPrint(updatedPatient, "prescription");
  };

  // Filter patients
  const filteredPatients = patients.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.tokenNumber.includes(searchQuery) ||
                          p.phone.includes(searchQuery);
    
    if (!matchesSearch) return false;

    if (activeFilter === "waiting_doctor") {
      return p.status === PatientStatus.WAITING_DOCTOR || p.status === PatientStatus.LAB_COMPLETED;
    }
    if (activeFilter === "pending_payment") {
      return p.status === PatientStatus.PENDING_LAB_PAYMENT;
    }
    if (activeFilter === "completed") {
      return p.status === PatientStatus.COMPLETED;
    }
    return true;
  });

  const getStatusBadge = (status: PatientStatus) => {
    switch (status) {
      case PatientStatus.WAITING_DOCTOR:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-100">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span>
            بانتظار الطبيب
          </span>
        );
      case PatientStatus.PENDING_LAB_PAYMENT:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-600"></span>
            مطلوب دفع رسوم الفحص
          </span>
        );
      case PatientStatus.WAITING_LAB_TEST:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-100">
            <span className="h-1.5 w-1.5 rounded-full bg-purple-600"></span>
            بالمعـمل (قيد الفحص)
          </span>
        );
      case PatientStatus.LAB_COMPLETED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-100">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-600"></span>
            صدرت النتائج - عودة للطبيب
          </span>
        );
      case PatientStatus.COMPLETED:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-100">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>
            مكتمل ومسجل المتابعة
          </span>
        );
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* 1. Patient Registration Form - Minimalist layout */}
      <div className="lg:col-span-1 bg-white rounded-lg border border-slate-150 shadow-xs p-6">
        <div className="flex items-center gap-2 pb-4 mb-6 border-b border-slate-150">
          <div className="p-2 bg-slate-50 text-slate-800 border border-slate-200 rounded-md">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900 text-[15px]">تسجيل مريض جديد</h3>
            <p className="text-xs text-slate-400">إدخال البيانات الأساسية والمستند الإداري</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">اسم المريض بالكامل</label>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="مثال: أحمد محمد علي"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full pr-10 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900"
              />
              <User className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">العمر (سنوات)</label>
              <input
                type="number"
                required
                min="0"
                max="120"
                placeholder="25"
                value={age}
                onChange={(e) => setAge(e.target.value !== "" ? Number(e.target.value) : "")}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 text-right"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">الجنس</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as "male" | "female")}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900"
              >
                <option value="male">ذكر</option>
                <option value="female">أنثى</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">رقم الهاتف</label>
            <div className="relative">
              <input
                type="tel"
                placeholder="09xx xxx xxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full pr-10 pl-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 font-mono text-right"
              />
              <Phone className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">اختر الطبيب المعالج المطلوب *</label>
            <select
              value={selectedDoctorId}
              required
              onChange={(e) => handleDoctorChange(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900"
            >
              <option value="" disabled>--- اختر من الأطباء المتواجدين ---</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.name} - {doc.specialty} [{doc.fee.toLocaleString()} ل.س] {!doc.isActive ? "(مغادر/غير متواجد)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">التخصص</label>
              <input
                type="text"
                disabled
                value={specialty}
                className="w-full px-3 py-1.5 border border-slate-150 rounded-lg text-[11px] bg-slate-50 text-slate-505 font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">رسوم الكشف المطلوب سدادها (ل.س) *</label>
              <input
                type="number"
                required
                min="0"
                value={consultationFee}
                onChange={(e) => setConsultationFee(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-205 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 text-right font-bold bg-amber-50/20"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-950 text-white rounded-lg font-semibold flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer text-xs"
          >
            <UserPlus className="h-4 w-4" />
            تأكيد التسجيل وطباعة تذكرة الدخول
          </button>
        </form>
      </div>

      {/* 2. Patient Action Terminal & Grid */}
      <div className="lg:col-span-2 space-y-4">
        
        {/* Search and Filters toolbar - Minimalist layout */}
        <div className="bg-white rounded-lg border border-slate-150 shadow-xs p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              placeholder="ابحث برقم الانتظار، الاسم أو الهاتف..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 bg-slate-50/50"
            />
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>

          <div className="flex gap-1.5 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setActiveFilter("all")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === "all"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
            >
              الكل ({patients.length})
            </button>
            <button
              onClick={() => setActiveFilter("waiting_doctor")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === "waiting_doctor"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
            >
              بانتظار الطبيب
            </button>
            <button
              onClick={() => setActiveFilter("pending_payment")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === "pending_payment"
                  ? "bg-amber-100 text-amber-900 border border-amber-300 font-bold"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
            >
              سداد التحاليل
            </button>
            <button
              onClick={() => setActiveFilter("completed")}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                activeFilter === "completed"
                  ? "bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold"
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
              }`}
            >
              المنتهية
            </button>
          </div>
        </div>

        {/* Patients Active Flow Pipeline */}
        <div className="space-y-4">
          {filteredPatients.length === 0 ? (
            <div className="bg-white rounded-lg border border-slate-150 p-12 text-center text-slate-400 shadow-xs">
              <Layers className="h-10 w-10 mx-auto text-slate-355 mb-3" />
              <p className="font-semibold text-slate-800 text-sm">لا يوجد مرضى مطابقين للبحث</p>
              <p className="text-xs mt-1 text-slate-450">الرجاء تسجيل مريض جديد أو تعديل معايير التصفية</p>
            </div>
          ) : (
            filteredPatients.map((patient) => {
              const labTotal = patient.requestedTests 
                ? patient.requestedTests.reduce((sum, item) => sum + item.price, 0)
                : 0;

              return (
                <div 
                  key={patient.id} 
                  className={`bg-white rounded-lg border transition-all shadow-xs ${
                    patient.status === PatientStatus.PENDING_LAB_PAYMENT 
                      ? "border-amber-300 ring-1 ring-amber-100 bg-amber-50/10" 
                      : "border-slate-150 hover:border-slate-200 hover:shadow-sm"
                  } p-5`}
                >
                  <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                    {/* Basic Info */}
                    <div className="flex items-center gap-4">
                      <div className="h-11 w-11 rounded-lg bg-slate-50 border border-slate-200 flex flex-col items-center justify-center">
                        <span className="text-[9px] text-slate-450 font-bold leading-none">رقم</span>
                        <span className="text-base font-bold text-slate-900 leading-none mt-1">{patient.tokenNumber}</span>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-slate-900 text-sm">{patient.name}</h4>
                          <span className="text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-md">({patient.age} سنة / {patient.gender === "male" ? "ذكر" : "أنثى"})</span>
                        </div>
                        <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1 mt-1">
                          <span className="font-semibold text-slate-800">{patient.doctorSpecialty}</span>
                          {patient.doctorName && (
                            <>
                              <span>&bull;</span>
                              <span className="font-medium text-slate-605">الطبيب: <span className="text-slate-900 font-bold">{patient.doctorName}</span></span>
                            </>
                          )}
                          {patient.consultationFee !== undefined && (
                            <>
                              <span>&bull;</span>
                              <span className="font-semibold text-orange-700 bg-orange-50 px-1.5 py-0.5 rounded border border-orange-100 text-[10px]">كشفية: {patient.consultationFee.toLocaleString()} ل.س</span>
                            </>
                          )}
                          <span>&bull;</span>
                          <span className="font-mono text-[10px]">{patient.registrationTime}</span>
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex sm:flex-col items-end gap-1.5 justify-between">
                      {getStatusBadge(patient.status)}
                      {patient.phone && (
                        <p className="text-[10px] font-mono text-slate-400">هاتف: {patient.phone}</p>
                      )}
                    </div>
                  </div>

                  {/* Actions based on current workflow stage - Minimalist */}
                  <div className="bg-slate-50/60 p-4 rounded-lg border border-slate-150">
                    
                    {/* 1. If Patient needs entry ticket print */}
                    {patient.status === PatientStatus.WAITING_DOCTOR && !patient.initialDiagnosis && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                        <span>المريض مسجل بانتظار عيادة {patient.doctorSpecialty}.</span>
                        <button
                          onClick={() => onTriggerPrint(patient, "ticket")}
                          className="w-full sm:w-auto py-2 px-3 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-bold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          إعادة طباعة تذكرة الدخول
                        </button>
                      </div>
                    )}

                    {/* 2. If Patient is waiting to pay lab test bills */}
                    {patient.status === PatientStatus.PENDING_LAB_PAYMENT && (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center text-xs text-slate-600">
                          <div>
                            <span className="font-bold text-amber-800 ml-1">طلب فحص مخبري جديد:</span>
                            <span>طلب الطبيب ({patient.requestedTests?.length}) فحوصات.</span>
                          </div>
                          <span className="font-mono text-sm font-black text-rose-600">المجموع المطلوب: {labTotal} ل.س</span>
                        </div>
                                            <div className="flex justify-end gap-2 text-xs border-t border-slate-200/60 pt-3">
                          <button
                            onClick={() => handlePayLabFees(patient)}
                            className="bg-slate-900 hover:bg-slate-950 text-white py-2 px-4 rounded-lg font-semibold flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer text-xs"
                          >
                            <DollarSign className="h-3.5 w-3.5" />
                            سداد الرسوم وطباعة إيصال الفحص
                          </button>
                        </div>
                      </div>
                    )}
 
                    {/* 3. If Patient in lab but and waiting for test result */}
                    {patient.status === PatientStatus.WAITING_LAB_TEST && (
                      <div className="text-xs text-slate-500 flex justify-between items-center">
                        <p className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-slate-900 animate-pulse"></span>
                          يتواجد المريض حالياً في المختبر لسحب العينة وإجراء تحاليل: {patient.requestedTests?.map(t => t.nameAr).join(" - ")}
                        </p>
                        <span className="bg-slate-50 text-slate-700 py-1 px-2.5 rounded-lg font-mono text-[10px] border border-slate-200">الرسوم مسددة</span>
                      </div>
                    )}
 
                    {/* 4. If Patient finished the lab tests and needs appointment/followup dates scheduled */}
                    {patient.status === PatientStatus.LAB_COMPLETED && (
                      <div className="space-y-4">
                        <div className="text-xs text-slate-600">
                          <p className="font-semibold text-slate-900">✅ تم الانتهاء من الفحص المخبري وإجراء التشخيص النهائي.</p>
                          <p className="mt-1 text-slate-400">مطلوب من مكتب الاستقبال حجز موعد المتابعة وطباعة الروشتة النهائية.</p>
                        </div>
 
                        <div className="flex flex-col sm:flex-row items-end gap-3 border-t border-slate-150 pt-3">
                          <div className="flex-1 w-full text-right">
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">تحديد موعد المراجعة القادمة</label>
                            <input
                              type="date"
                              required
                              value={followUpDates[patient.id] || ""}
                              onChange={(e) => setFollowUpDates({
                                ...followUpDates,
                                [patient.id]: e.target.value
                              })}
                              className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white"
                            />
                          </div>
                          
                          <button
                            onClick={() => handleCompleteRegistration(patient)}
                            disabled={!followUpDates[patient.id]}
                            className={`w-full sm:w-auto py-2 px-4 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors text-xs cursor-pointer ${
                              followUpDates[patient.id] 
                                ? "bg-slate-900 hover:bg-slate-950 text-white" 
                                : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                            }`}
                          >
                            <CalendarDays className="h-4 w-4" />
                            تثبيت الموعد وطباعة الروشتة وإنهائه
                          </button>
                        </div>
                      </div>
                    )}
 
                    {/* 5. If Patient has finished the complete cycle */}
                    {patient.status === PatientStatus.COMPLETED && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
                        <div>
                          <span className="font-semibold text-slate-800">تم إنجاز دورة الكشف بالكامل.</span>
                          <span className="mx-1 text-slate-450">موعد المراجعة:</span>
                          <span className="font-bold underline text-slate-900">{patient.followUpDate}</span>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => onTriggerPrint(patient, "prescription")}
                            className="flex-1 sm:flex-none py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-[10px] font-semibold"
                          >
                            <Printer className="h-3 w-3" />
                            طباعة الروشتة وموعدك
                          </button>
                          <button
                            onClick={() => onTriggerPrint(patient, "ticket")}
                            className="flex-1 sm:flex-none py-1.5 px-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-505 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-[10px]"
                          >
                            طباعة البطاقة الأولى
                          </button>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              );
            })
          )}
        </div>

      </div>

    </div>
  );
}
