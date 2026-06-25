import React, { useState } from "react";
import { UserCheck, FileText, CheckSquare, Plus, Trash2, Send, Activity, FlaskConical, ChevronLeft, ChevronRight, Bookmark } from "lucide-react";
import { Patient, PatientStatus, PrescriptionMedicine, PatientLabRequest } from "../types";
import { LAB_TESTS_DATABASE } from "../data/labTestsList";

interface DoctorTerminalProps {
  patients: Patient[];
  onUpdatePatient: (updatedPatient: Patient) => void;
}

const COMMON_MEDICINES = [
  "Paracetamol (بندول 500ملغ)",
  "Amoxicillin (مضاد حيوي أومكسيل)",
  "Ibuprofen (مسكن بروفين 400ملغ)",
  "Omeprazole (حموضة المعدة أوميبرازول)",
  "Panadol Extra (مسكن بانادول إكسترا)",
  "Ventolin Inhaler (بخاخ فنتولين)",
  "Metformin (منظم السكر غلوكوفاج)",
  "Cough Syrup (شراب السعال السريع)"
];

const COMMON_DOSAGES = [
  "حبة واحدة 3 مرات يومياً بعد الطعام",
  "حبة واحدة مرتين يومياً (صباحاً ومساءً)",
  "عند اللزوم أو الألم الشديد",
  "حبة واحدة قبل النوم مباشرة",
  "ملعقة واحدة 3 مرات يومياً"
];

const COMMON_DURATIONS = [
  "لمدة 5 أيام متتالية",
  "لمدة اسبوع كامل",
  "لمدة 3 أيام",
  "لمدة شهر كامل وبصورة مستمرة",
  "عند الحاجة فقط"
];

export default function DoctorTerminal({ patients, onUpdatePatient }: DoctorTerminalProps) {
  // Selective Patient state
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);

  // Form Fields
  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [treatmentRoute, setTreatmentRoute] = useState<"direct" | "lab">("direct");
  
  // Selected Lab Tests checkboxes
  const [selectedTests, setSelectedTests] = useState<{ [testId: string]: boolean }>({});

  // Medication Prescription list builder
  const [medicines, setMedicines] = useState<PrescriptionMedicine[]>([]);
  const [currentMedName, setCurrentMedName] = useState("");
  const [currentMedDosage, setCurrentMedDosage] = useState(COMMON_DOSAGES[0]);
  const [currentMedDuration, setCurrentMedDuration] = useState(COMMON_DURATIONS[0]);

  // Find active prescription in queue
  // Filters:
  // - WAITING_DOCTOR: needs initial exam.
  // - LAB_COMPLETED: returns, has lab results, needs prescription.
  const waitingPatients = patients.filter(
    (p) => p.status === PatientStatus.WAITING_DOCTOR || p.status === PatientStatus.LAB_COMPLETED
  );

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  // Handle switching active patient
  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setSymptoms(patient.symptoms || "");
    setDiagnosis(patient.finalDiagnosis || patient.initialDiagnosis || "");
    setMedicines(patient.medicines || []);
    setTreatmentRoute(patient.status === PatientStatus.LAB_COMPLETED ? "direct" : "direct");

    // Initialize checking values
    const initialTestsCheck: { [key: string]: boolean } = {};
    LAB_TESTS_DATABASE.forEach(t => {
      initialTestsCheck[t.id] = false;
    });
    setSelectedTests(initialTestsCheck);
  };

  // Add medicine to active builder
  const handleAddMedicine = () => {
    if (!currentMedName.trim()) return;
    setMedicines([
      ...medicines,
      {
        name: currentMedName.trim(),
        dosage: currentMedDosage,
        duration: currentMedDuration
      }
    ]);
    setCurrentMedName(""); // Reset medicine text
  };

  // Delete medicine from active builder
  const handleRemoveMedicine = (index: number) => {
    setMedicines(medicines.filter((_, idx) => idx !== index));
  };

  const handleToggleTest = (testId: string) => {
    setSelectedTests({
      ...selectedTests,
      [testId]: !selectedTests[testId]
    });
  };

  // Primary Submission Callback
  const handleSaveVisit = () => {
    if (!selectedPatient) return;

    if (selectedPatient.status === PatientStatus.WAITING_DOCTOR) {
      if (treatmentRoute === "lab") {
        // Collect checked tests
        const testsToRequest: PatientLabRequest[] = LAB_TESTS_DATABASE.filter(
          (t) => selectedTests[t.id]
        ).map((t) => ({
          testId: t.id,
          nameAr: t.nameAr,
          nameEn: t.nameEn,
          price: t.price,
          isCompleted: false
        }));

        if (testsToRequest.length === 0) {
          alert("الرجاء اختيار تحليل واحد على الأقل للمريض!");
          return;
        }

        const updated: Patient = {
          ...selectedPatient,
          symptoms: symptoms,
          initialDiagnosis: diagnosis,
          requestedTests: testsToRequest,
          isLabPaid: false,
          status: PatientStatus.PENDING_LAB_PAYMENT
        };

        onUpdatePatient(updated);
        setSelectedPatientId(null); // Clear selected
      } else {
        // Direct treatment prescription
        const updated: Patient = {
          ...selectedPatient,
          symptoms: symptoms,
          finalDiagnosis: diagnosis,
          medicines: medicines,
          status: PatientStatus.LAB_COMPLETED // ready for receptionist to schedule follow up
        };

        onUpdatePatient(updated);
        setSelectedPatientId(null);
      }
    } else if (selectedPatient.status === PatientStatus.LAB_COMPLETED) {
      // Returning patient review
      const updated: Patient = {
        ...selectedPatient,
        finalDiagnosis: diagnosis,
        medicines: medicines,
        status: PatientStatus.LAB_COMPLETED // Kept in lab_completed but with populated medicines to signal receipt book ready
      };

      onUpdatePatient(updated);
      setSelectedPatientId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      {/* List of Waiting Patients */}
      <div className="lg:col-span-1 bg-white rounded-lg border border-slate-150 shadow-xs overflow-hidden flex flex-col h-[calc(100vh-220px)] lg:h-[650px]">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-950">
          <div className="flex items-center gap-1.5">
            <Activity className="h-4 w-4" />
            <span className="font-bold text-sm">قائمة الانتظار النشطة</span>
          </div>
          <span className="bg-slate-800 text-white text-[10px] px-2 py-0.5 rounded-md font-bold">
            {waitingPatients.length} مريض
          </span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1 bg-slate-50/50">
          {waitingPatients.length === 0 ? (
            <div className="p-8 text-center text-slate-400 mt-20">
              <UserCheck className="h-10 w-10 mx-auto text-slate-300 mb-2" />
              <p className="font-bold text-xs text-slate-600">لا يوجد مرضى بانتظارك حالياً</p>
              <p className="text-[10px] mt-0.5 text-slate-400">سيظهر المرضى الجدد بمجرد تسجيلهم بالاستقبال</p>
            </div>
          ) : (
            waitingPatients.map((patient) => {
              const isWaitingInitial = patient.status === PatientStatus.WAITING_DOCTOR;
              return (
                <button
                  key={patient.id}
                  onClick={() => handleSelectPatient(patient)}
                  className={`w-full text-right p-3.5 rounded-lg border transition-all flex flex-col gap-1.5 focus:outline-hidden cursor-pointer ${
                    selectedPatientId === patient.id
                      ? "bg-slate-50 border-slate-900 shadow-xs ring-1 ring-slate-900"
                      : "bg-white border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-slate-100 text-slate-800 rounded">
                      {patient.tokenNumber}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                      isWaitingInitial ? "bg-slate-100 text-slate-700" : "bg-emerald-50 border border-emerald-200 text-emerald-800"
                    }`}>
                      {isWaitingInitial ? "كشف أول" : "نتائج معملية جاهزة 📋"}
                    </span>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 text-sm leading-tight">{patient.name}</h5>
                    <p className="text-[10px] text-slate-400 mt-1">{patient.age} سنة &bull; {patient.gender === "male" ? "ذكر" : "أنثى"}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Main Examination Workstation */}
      <div className="lg:col-span-3">
        {selectedPatient ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            
            {/* Active Patient Hero Info */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-teal-50/50 p-4 border border-teal-100/50 rounded-2xl">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-mono font-black text-teal-800 bg-teal-100 px-2 py-0.5 rounded">
                    رقم الدخول: {selectedPatient.tokenNumber}
                  </span>
                  <h3 className="font-bold text-slate-800 text-lg">{selectedPatient.name}</h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2 text-xs text-slate-500">
                  <p>العمر: <span className="font-bold text-slate-800">{selectedPatient.age} سنة</span></p>
                  <p>الجنس: <span className="font-bold text-slate-800">{selectedPatient.gender === "male" ? "ذكر" : "أنثى"}</span></p>
                  <p>رقم التذكرة: <span className="font-mono text-slate-800 font-semibold">{selectedPatient.id.substring(0, 8).toUpperCase()}</span></p>
                  <p>نوع الكشف: <span className="font-bold text-teal-800">{selectedPatient.status === PatientStatus.WAITING_DOCTOR ? "زيارة أولية" : "استشارة وإعادة"}</span></p>
                </div>
              </div>

              {/* Status context info */}
              <div className="bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs shadow-3xs flex items-center gap-2">
                <Bookmark className="h-4 w-4 text-teal-600" />
                <span className="font-semibold text-slate-700">توجيه: عيادة {selectedPatient.doctorSpecialty}</span>
              </div>
            </div>

            {/* If patient is returning with LAB Completed, view requested laboratory outcome results */}
            {selectedPatient.status === PatientStatus.LAB_COMPLETED && selectedPatient.requestedTests && (
              <div className="bg-slate-50 rounded-2xl border border-slate-200 p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
                  <FlaskConical className="h-5 w-5 text-teal-700" />
                  <h4 className="font-bold text-xs text-slate-700">🔬 مراجعة نتائج التحاليل المخبرية الصادرة:</h4>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedPatient.requestedTests.map((test, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-xl border border-slate-200 shadow-3xs flex justify-between items-center">
                      <div>
                        <span className="font-bold text-slate-800 text-xs block">{test.nameAr}</span>
                        <span className="text-[10px] text-slate-400 font-mono italic block">{test.nameEn}</span>
                      </div>
                      <div className="text-left">
                        <span className="block font-black text-sm text-teal-700 font-mono">{test.resultValue || "N/A"}</span>
                        <span className="block text-[9px] text-slate-400">الوحدة: {LAB_TESTS_DATABASE.find(db => db.id === test.testId)?.unit || ""} | الطبيعي ({LAB_TESTS_DATABASE.find(db => db.id === test.testId)?.normalRange || ""})</span>
                      </div>
                    </div>
                  ))}
                </div>

                {selectedPatient.labNotes && (
                  <div className="bg-amber-50/50 border border-amber-200/60 p-3 rounded-xl text-xs text-amber-800 text-right">
                    <span className="font-bold block mb-0.5">ملاحظات فني المعمل:</span>
                    <p>{selectedPatient.labNotes}</p>
                  </div>
                )}
              </div>
            )}

            {/* Standard inputs for diagnosis and symptoms */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Symptoms Input */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">1. الأعراض وعلامات المرض (الشكوى العيادية)</label>
                <textarea
                  rows={3}
                  placeholder="اكتب الأعراض التي يعاني منها المريض هنا..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  disabled={selectedPatient.status === PatientStatus.LAB_COMPLETED} // immutable history
                  className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-600 focus:border-teal-600 text-slate-800 disabled:bg-slate-50 disabled:text-slate-500"
                />
              </div>

              {/* Diagnosis Input */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">2. التشخيص الطبي (التشخيص الرئيسي)</label>
                <textarea
                  rows={3}
                  placeholder="سجل التشخيص الطبي لحالة المريض بالتفصيل..."
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-600 focus:border-teal-600 text-slate-800"
                />
              </div>

            </div>

            {/* Action Route Chooser (only for initial visit) */}
            {selectedPatient.status === PatientStatus.WAITING_DOCTOR && (
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                <span className="text-xs font-bold text-slate-600 block mb-3">3. توجيه الحالة والقرار الطبي</span>
                <div className="grid grid-cols-2 gap-4">
                  
                  <label className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    treatmentRoute === "direct" 
                      ? "border-teal-600 bg-teal-50/50" 
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}>
                    <input
                      type="radio"
                      name="treatmentRoute"
                      value="direct"
                      checked={treatmentRoute === "direct"}
                      onChange={() => setTreatmentRoute("direct")}
                      className="hidden"
                    />
                    <div className="flex items-center gap-3">
                      <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                        treatmentRoute === "direct" ? "border-teal-600" : "border-slate-300"
                      }`}>
                        {treatmentRoute === "direct" && <div className="h-2 w-2 rounded-full bg-teal-600"></div>}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-slate-800 block">وصف علاج وصرف روشتة مباشرة</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">صرف الأدوية للمريض مباشرة دون فحوصات مخبرية</span>
                      </div>
                    </div>
                  </label>

                  <label className={`block p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    treatmentRoute === "lab" 
                      ? "border-amber-600 bg-amber-50/20" 
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}>
                    <input
                      type="radio"
                      name="treatmentRoute"
                      value="lab"
                      checked={treatmentRoute === "lab"}
                      onChange={() => setTreatmentRoute("lab")}
                      className="hidden"
                    />
                    <div className="flex items-center gap-3">
                      <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                        treatmentRoute === "lab" ? "border-amber-600" : "border-slate-300"
                      }`}>
                        {treatmentRoute === "lab" && <div className="h-2 w-2 rounded-full bg-amber-600"></div>}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-slate-800 block">طلب فحوصات وتحاليل معملية</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">توجيه المريض لإجراء تحاليل في المختبر أولاً</span>
                      </div>
                    </div>
                  </label>

                </div>
              </div>
            )}

            {/* Conditional Sections based on Decision Route */}
            
            {/* A. If Requesting Lab tests */}
            {selectedPatient.status === PatientStatus.WAITING_DOCTOR && treatmentRoute === "lab" && (
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <FlaskConical className="h-4 w-4 text-slate-800" />
                    اختيار الفحوصات المخبرية المطلوبة للمريض:
                  </label>
                  <span className="text-[10px] text-slate-400 font-bold">بمجموع أسعار يحدد بالاستقبال</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {LAB_TESTS_DATABASE.map((test) => (
                    <button
                      key={test.id}
                      type="button"
                      onClick={() => handleToggleTest(test.id)}
                      className={`text-right p-3 rounded-lg border transition-all flex items-center gap-3 cursor-pointer ${
                        selectedTests[test.id]
                          ? "border-slate-900 bg-slate-50/80 shadow-xs"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className={`h-5 w-5 rounded-md border flex items-center justify-center ${
                        selectedTests[test.id] ? "bg-slate-900 border-slate-900 text-white" : "border-slate-300 bg-white"
                      }`}>
                        {selectedTests[test.id] && <CheckSquare className="h-3.5 w-3.5" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="font-bold text-xs text-slate-800 block truncate">{test.nameAr}</span>
                        <span className="text-[10px] text-slate-400 block font-mono font-medium">{test.normalRange} {test.unit}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* B. If Direct Treatment OR returning with tests (needs Medication prescription) */}
            {(treatmentRoute === "direct" || selectedPatient.status === PatientStatus.LAB_COMPLETED) && (
              <div className="space-y-4 border-t border-slate-100 pt-5">
                <label className="text-xs font-bold text-slate-700 block">4. كتابة وتعديل الروشتة الطبية (صرف الأدوية)</label>
                
                {/* Form to insert medicine */}
                <div className="bg-slate-50/50 rounded-lg p-4 border border-slate-200">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                    
                    {/* Medicine Auto input */}
                    <div className="md:col-span-5 text-right">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">اسم العلاج التجاري / العلمي</label>
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="ابحث أو اكتب اسم الدواء هنا..."
                          value={currentMedName}
                          onChange={(e) => setCurrentMedName(e.target.value)}
                          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800 bg-white focus:outline-hidden focus:ring-1 focus:ring-slate-900"
                        />
                      </div>
                      
                      {/* Presets suggestions */}
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {COMMON_MEDICINES.slice(0, 4).map((med, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => setCurrentMedName(med)}
                            className="text-[9px] bg-slate-200/70 hover:bg-slate-300 text-slate-700 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                          >
                            + {med.split(" ")[0]}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dosage selector */}
                    <div className="md:col-span-3 text-right">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">الجرعة وطريقة الاستعمال</label>
                      <select
                        value={currentMedDosage}
                        onChange={(e) => setCurrentMedDosage(e.target.value)}
                        className="w-full px-2 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-850"
                      >
                        {COMMON_DOSAGES.map((ds, idx) => (
                          <option key={idx} value={ds}>{ds}</option>
                        ))}
                      </select>
                    </div>

                    {/* Duration selector */}
                    <div className="md:col-span-3 text-right">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">المدة المطلوبة</label>
                      <select
                        value={currentMedDuration}
                        onChange={(e) => setCurrentMedDuration(e.target.value)}
                        className="w-full px-2 py-2 border border-slate-200 rounded-lg text-xs bg-white text-slate-855"
                      >
                        {COMMON_DURATIONS.map((dr, idx) => (
                          <option key={idx} value={dr}>{dr}</option>
                        ))}
                      </select>
                    </div>

                    {/* Add button */}
                    <div className="md:col-span-1">
                      <button
                        type="button"
                        onClick={handleAddMedicine}
                        className="w-full py-2 px-3 bg-slate-900 hover:bg-slate-950 text-white rounded-lg font-bold flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                  </div>
                </div>

                {/* List of currently prescribed meds */}
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-right text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                        <th className="p-3">#</th>
                        <th className="p-3">العلاج</th>
                        <th className="p-3">الجرعة والاستخدام</th>
                        <th className="p-3">المدة</th>
                        <th className="p-3 text-center">إجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150">
                      {medicines.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-slate-400 italic">
                            لا توجد أدوية مدرجة في الروشتة الحالية. قم بإضافة أدوية من حقول الإدخال أعلاه.
                          </td>
                        </tr>
                      ) : (
                        medicines.map((med, index) => (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="p-3 font-semibold text-slate-400">{index + 1}</td>
                            <td className="p-3 font-bold text-slate-800">{med.name}</td>
                            <td className="p-3 text-slate-600">{med.dosage}</td>
                            <td className="p-3 text-slate-600 font-medium">{med.duration}</td>
                            <td className="p-3 text-center">
                              <button
                                onClick={() => handleRemoveMedicine(index)}
                                className="p-1 hover:bg-rose-50 text-rose-600 rounded-md transition-colors cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

              </div>
            )}

            {/* Bottom Toolbar */}
            <div className="pt-4 border-t border-slate-200 flex justify-between gap-3">
              <button
                onClick={() => setSelectedPatientId(null)}
                className="py-2.5 px-4 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg font-bold text-xs transition-colors cursor-pointer"
              >
                إلغاء وإعادة الاختيار
              </button>

              <button
                onClick={handleSaveVisit}
                className="py-2.5 px-6 bg-slate-900 hover:bg-slate-950 text-white rounded-lg font-bold flex items-center gap-1.5 transition-colors cursor-pointer text-xs"
              >
                <Send className="h-4 w-4" />
                {selectedPatient.status === PatientStatus.WAITING_DOCTOR && treatmentRoute === "lab"
                  ? "إرسال المريض لإجراء الفحوصات المخبرية"
                  : "اعتماد الروشتة الطبية وإرسال المريض للاستقبال"}
              </button>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-16 text-center text-slate-400 h-[500px] flex flex-col justify-center items-center">
            <UserCheck className="h-14 w-14 text-slate-300 mb-4 animate-pulse" />
            <h4 className="font-bold text-slate-705 text-lg">بانتظار استقبال مريض</h4>
            <p className="text-xs mt-1 max-w-sm text-slate-450 leading-relaxed">يرجى اختيار مريض من قائمة الانتظار النشطة على اليمين للمباشرة في الكشف، أو كتابة الأعراض والطلب ورفع التوصيات الدواءية.</p>
          </div>
        )}
      </div>

    </div>
  );
}
