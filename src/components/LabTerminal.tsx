import React, { useState } from "react";
import { FlaskConical, Beaker, FileSpreadsheet, Keyboard, CheckCircle, RefreshCw, Send, AlertCircle } from "lucide-react";
import { Patient, PatientStatus, PatientLabRequest } from "../types";
import { LAB_TESTS_DATABASE } from "../data/labTestsList";

interface LabTerminalProps {
  patients: Patient[];
  onUpdatePatient: (updatedPatient: Patient) => void;
}

export default function LabTerminal({ patients, onUpdatePatient }: LabTerminalProps) {
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  
  // Results form states
  const [testValues, setTestValues] = useState<{ [testId: string]: string }>({});
  const [labNotes, setLabNotes] = useState("");

  const activeLabPatients = patients.filter(
    (p) => p.status === PatientStatus.WAITING_LAB_TEST
  );

  const selectedPatient = patients.find((p) => p.id === selectedPatientId);

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatientId(patient.id);
    setLabNotes("");
    
    // Set initial custom values
    const initialValues: { [key: string]: string } = {};
    patient.requestedTests?.forEach(test => {
      initialValues[test.testId] = test.resultValue || "";
    });
    setTestValues(initialValues);
  };

  const handleValueChange = (testId: string, val: string) => {
    setTestValues({
      ...testValues,
      [testId]: val
    });
  };

  const handleAutoFillNormal = () => {
    if (!selectedPatient || !selectedPatient.requestedTests) return;
    const filled: { [key: string]: string } = { ...testValues };
    
    selectedPatient.requestedTests.forEach(t => {
      if (t.testId === "cbc") filled[t.testId] = "14.2";
      if (t.testId === "fbs") filled[t.testId] = "89";
      if (t.testId === "urine") filled[t.testId] = "Clear (Negative)";
      if (t.testId === "creatinine") filled[t.testId] = "0.9";
      if (t.testId === "lipid") filled[t.testId] = "180";
      if (t.testId === "alt_ast") filled[t.testId] = "24";
    });
    
    setTestValues(filled);
  };

  const handleSubmitLabResults = () => {
    if (!selectedPatient || !selectedPatient.requestedTests) return;

    // Check if all test fields have been filled
    const missing = selectedPatient.requestedTests.some(t => !testValues[t.testId]);
    if (missing) {
      alert("الرجاء ملء جميع خانات الفحوصات الطبية المطلوبة قبل إرسال النتائج!");
      return;
    }

    // Map through tests to append values and complete
    const updatedTests: PatientLabRequest[] = selectedPatient.requestedTests.map(t => ({
      ...t,
      resultValue: testValues[t.testId],
      isCompleted: true
    }));

    const updatedPatient: Patient = {
      ...selectedPatient,
      requestedTests: updatedTests,
      labNotes: labNotes,
      labCompletionTime: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }),
      status: PatientStatus.LAB_COMPLETED // update state to laboratory completed, returning back to reception/doctor
    };

    onUpdatePatient(updatedPatient);
    setSelectedPatientId(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      {/* 1. List of Patients pending lab tests */}
      <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-220px)] lg:h-[650px]">
        <div className="p-4 bg-purple-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <FlaskConical className="h-4 w-4" />
            <span className="font-bold text-sm">بانتظار سحب العينات</span>
          </div>
          <span className="bg-purple-700 text-xs px-2 py-0.5 rounded-full font-bold">
            {activeLabPatients.length} عينات
          </span>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1 bg-slate-50">
          {activeLabPatients.length === 0 ? (
            <div className="p-8 text-center text-slate-400 mt-20">
              <Beaker className="h-10 w-10 mx-auto text-slate-300 mb-2 animate-pulse" />
              <p className="font-bold text-xs text-slate-500">لا توجد عينات مرسلة من الطبيب</p>
              <p className="text-[10px] mt-0.5">بعد أن يطلب الطبيب فحوصات ويسدد المريض الرسوم بالاستقبال، سيظهر هنا.</p>
            </div>
          ) : (
            activeLabPatients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => handleSelectPatient(patient)}
                className={`w-full text-right p-3.5 rounded-xl border transition-all flex flex-col gap-1 focus:outline-hidden ${
                  selectedPatientId === patient.id
                    ? "bg-purple-50 border-purple-500 shadow-xs"
                    : "bg-white border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className="flex justify-between items-center w-full mb-1">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 bg-purple-100 text-purple-700 rounded">
                    {patient.tokenNumber}
                  </span>
                  <span className="text-[9px] text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 font-bold">
                    مسدد الرسوم
                  </span>
                </div>
                <h5 className="font-bold text-slate-800 text-sm">{patient.name}</h5>
                <p className="text-[10px] text-slate-400">
                  مطلوب: {patient.requestedTests?.length} فحوصات مخبرية
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {/* 2. Medical Data Entry Worksheet */}
      <div className="lg:col-span-3">
        {selectedPatient ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
            
            {/* Lab Station Title bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-purple-50/50 p-4 border border-purple-100 rounded-2xl">
              <div>
                <span className="text-xs font-bold text-purple-700">مختبر التحاليل الطبية الشامل</span>
                <h3 className="font-bold text-slate-800 text-lg mt-0.5">مذكرة إدخال نتائج عينة المريض: {selectedPatient.name}</h3>
                <p className="text-xs text-slate-400 mt-1">الرقم الوطني: {selectedPatient.id.substring(0, 8).toUpperCase()} &bull; الرقم المباشر: {selectedPatient.tokenNumber}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleAutoFillNormal}
                  className="bg-white hover:bg-slate-50 text-purple-700 border border-purple-200 py-1.5 px-3 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Keyboard className="h-3.5 w-3.5" />
                  محاكاة ملء فوري (طبيعي)
                </button>
              </div>
            </div>

            {/* Inputs Matrix */}
            <div className="space-y-4">
              <h4 className="font-bold text-slate-700 text-xs pb-2 border-b border-slate-100">الفحوصات العيادية والنتائج المتوقعة:</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedPatient.requestedTests?.map((test) => {
                  const dbTest = LAB_TESTS_DATABASE.find(t => t.id === test.testId);
                  
                  return (
                    <div key={test.testId} className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-bold text-slate-800 text-xs">{test.nameAr}</span>
                          <span className="text-[10px] text-slate-400 font-mono block">{test.nameEn}</span>
                        </div>
                        <span className="text-[10px] font-mono text-purple-700 bg-purple-50 border border-purple-150 px-2 py-0.5 rounded">
                          المجال لـ {dbTest?.normalRange} {dbTest?.unit}
                        </span>
                      </div>

                      <div className="mt-3 relative">
                        <input
                          type="text"
                          required
                          placeholder="أدخل نتيجة الفحص هنا..."
                          value={testValues[test.testId] || ""}
                          onChange={(e) => handleValueChange(test.testId, e.target.value)}
                          className="w-full pr-10 pl-16 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 text-right focus:outline-hidden focus:ring-2 focus:ring-purple-600 focus:border-purple-600"
                        />
                        <span className="absolute left-3 top-2.5 text-[10px] font-mono font-bold text-slate-400 border-r border-slate-200 pr-2">
                          {dbTest?.unit === "Ref" ? "مؤشر" : dbTest?.unit}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Technicians Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-2">ملاحظات التحليل والمخبر (اختياري)</label>
              <textarea
                rows={2}
                placeholder="دون أي شذوذ في شكل الخلايا أو حالة العينة الطبية إن وجد..."
                value={labNotes}
                onChange={(e) => setLabNotes(e.target.value)}
                className="w-full p-3 border border-slate-200 rounded-xl text-xs focus:outline-hidden focus:ring-2 focus:ring-purple-600 text-slate-800"
              />
            </div>

            {/* Submitting Buttons */}
            <div className="pt-4 border-t border-slate-200 flex justify-between gap-3">
              <button
                onClick={() => setSelectedPatientId(null)}
                className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg font-bold text-xs"
              >
                إلغاء وإعادة اختيار العينة
              </button>

              <button
                onClick={handleSubmitLabResults}
                className="py-2.5 px-6 bg-purple-800 hover:bg-purple-950 text-white rounded-xl font-bold flex items-center gap-1.5 transition-colors text-xs shadow-md shadow-purple-800/10 cursor-pointer"
              >
                <Send className="h-4 w-4" />
                اعتماد النتائج وإرسالها للطبيب المعالج
              </button>
            </div>

          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-16 text-center text-slate-400 h-[500px] flex flex-col justify-center items-center">
            <Beaker className="h-16 w-16 text-slate-200 mb-4" />
            <h4 className="font-bold text-slate-600 text-lg">محطة عمل المختبر</h4>
            <p className="text-xs mt-1 max-w-sm">يرجى تحديد عينة مريض من المدخل المتوفر على اليمين للمباشرة في إدخال أرقام نتائج الفحص وعيار التحاليل المطلوبة.</p>
            
            <div className="mt-6 flex items-center justify-center gap-1.5 border border-amber-100 bg-amber-50/50 p-3 rounded-lg max-w-md text-amber-800 text-[11px] text-right">
              <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
              <span>ملاحظة: تظهر عينات المريض للمختبر فقط بعد طلبها من الطبيب وتسديد قيمتها لدى شباك الاستقبال (محاكاة متكاملة).</span>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
