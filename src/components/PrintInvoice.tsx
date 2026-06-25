import React, { useRef } from "react";
import { Printer, X, CheckCircle, ArrowLeftRight } from "lucide-react";
import { Patient, PatientLabRequest } from "../types";

interface PrintInvoiceProps {
  patient: Patient;
  type: "ticket" | "lab_receipt" | "prescription";
  onClose: () => void;
}

export default function PrintInvoice({ patient, type, onClose }: PrintInvoiceProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const triggerPrint = () => {
    const printContent = printAreaRef.current?.innerHTML;
    const originalContent = document.body.innerHTML;

    if (printContent) {
      // We will perform a clean, isolated CSS print frame or use print dialog on active window
      // Best is standard browser window.print()
      window.print();
    }
  };

  // Helper to format currency
  const formatCurrency = (amount: number) => {
    return `${amount} ل.س`; // can also use generic currency unit or $
  };

  const calculateLabTotal = () => {
    if (!patient.requestedTests) return 0;
    return patient.requestedTests.reduce((sum, item) => sum + item.price, 0);
  };

  const getLocalDateString = () => {
    return new Date().toLocaleDateString("ar-EG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto no-print">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200 flex flex-col my-8">
        
        {/* Header toolbar */}
        <div className="px-6 py-4 bg-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer className="h-5 w-5" />
            <span className="font-semibold text-lg">معاينة الطباعة الفورية</span>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-teal-700 rounded-full transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Dynamic Paper Area */}
        <div className="p-6 bg-slate-100 flex-1 overflow-y-auto flex justify-center">
          <div 
            ref={printAreaRef}
            className="print-container w-[100%] bg-white p-6 shadow-md border border-slate-300 rounded-lg text-slate-800 relative text-sm font-sans"
            style={{ direction: "rtl", minHeight: "350px" }}
          >
            {/* Stamp/Watermark */}
            <div className="absolute top-[40%] right-[30%] opacity-[0.06] transform -rotate-12 pointer-events-none select-none">
              <div className="border-[6px] border-teal-800 rounded-2xl p-4 text-center">
                <span className="text-3xl font-extrabold text-teal-800 tracking-wider">مستوصف النور</span>
                <p className="text-xl font-bold mt-1">القسم الطبي</p>
              </div>
            </div>

            {/* Receipt Clinic Title */}
            <div className="text-center pb-4 border-b-2 border-dashed border-slate-300">
              <h2 className="text-xl font-extrabold text-teal-800">مستوصف النور التخصصي</h2>
              <p className="text-xs text-slate-500 mt-1">مركز صحي شامل - هاتف: 011-44332211</p>
              <p className="text-[10px] text-slate-400">التاريخ: {getLocalDateString()}</p>
            </div>

            {/* Document Specific layout */}
            {type === "ticket" && (
              <div className="py-6 text-center">
                <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">بطاقة تذكرة الدخول والانتظار</p>
                
                {/* Big Token */}
                <div className="my-5 inline-block py-4 px-8 bg-teal-50 border-2 border-teal-600 rounded-2xl">
                  <span className="text-5xl font-black text-teal-800 tracking-wider">{patient.tokenNumber}</span>
                </div>

                <div className="space-y-2 mt-4 text-right max-w-xs mx-auto text-sm border-t border-slate-100 pt-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500">اسم المريض:</span>
                    <span className="font-bold text-slate-800">{patient.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">العيادة/القسم:</span>
                    <span className="font-semibold text-teal-700">{patient.doctorSpecialty}</span>
                  </div>
                  {patient.doctorName && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">الطبيـب المعالج:</span>
                      <span className="font-bold text-slate-800">{patient.doctorName}</span>
                    </div>
                  )}
                  {patient.consultationFee !== undefined && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">قيمة الكشف سددت:</span>
                      <span className="font-bold text-teal-700">{formatCurrency(patient.consultationFee)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-slate-500">العمر / الجنس:</span>
                    <span className="font-semibold">{patient.age} سنة / {patient.gender === "male" ? "ذكر" : "أنثى"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">رقم الهاتف:</span>
                    <span className="font-mono text-slate-700">{patient.phone || "---"}</span>
                  </div>
                </div>

                <div className="mt-6 border-t border-dashed border-slate-200 pt-4">
                  <p className="text-xs text-slate-400 font-medium">الرجاء الانتظار حتى مناداة رقمك من قبل الطبيب</p>
                </div>
              </div>
            )}

            {type === "lab_receipt" && (
              <div className="py-4">
                <div className="text-center mb-4">
                  <span className="text-xs uppercase tracking-wider text-amber-700 bg-amber-50 px-3 py-1 rounded-full font-bold">إيصال سداد رسوم المختبر</span>
                </div>

                <div className="space-y-1.5 text-right text-xs bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-500">المريض:</span>
                    <span className="font-bold text-slate-800">{patient.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">رقم الانتظار:</span>
                    <span className="font-bold">{patient.tokenNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">حالة السداد:</span>
                    <span className="font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="h-3.5 w-3.5 inline" /> تم الدفع
                    </span>
                  </div>
                </div>

                {/* Lab list table */}
                <span className="text-xs font-bold text-slate-500 block mb-2">الفحوصات المخبرية المسددة:</span>
                <div className="border border-slate-200 rounded-lg overflow-hidden text-xs mb-4">
                  <table className="w-full text-right">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 border-b border-slate-200">
                        <th className="p-2">الفحص</th>
                        <th className="p-2 text-left">الرسوم</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patient.requestedTests?.map((test, index) => (
                        <tr key={index} className="border-b border-slate-100 last:border-b-0">
                          <td className="p-2">
                            <span className="font-bold block text-slate-700">{test.nameAr}</span>
                            <span className="text-[10px] text-slate-400 block font-mono">{test.nameEn}</span>
                          </td>
                          <td className="p-2 text-left font-mono font-semibold text-slate-800">
                            {formatCurrency(test.price)}
                          </td>
                        </tr>
                      ))}
                      <tr className="bg-teal-50/50 font-bold border-t border-slate-300">
                        <td className="p-2 text-slate-700">المجموع الإجمالي</td>
                        <td className="p-2 text-left text-teal-700 font-mono text-sm">
                          {formatCurrency(calculateLabTotal())}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-center border-t border-dashed border-slate-200 pt-4">
                  <p className="text-[10px] text-slate-400">يرجى من المريض تسليم هذا الإيصال لفني المختبر لأخذ العينة</p>
                </div>
              </div>
            )}

            {type === "prescription" && (
              <div className="py-4">
                <div className="text-center mb-4">
                  <span className="text-xs uppercase tracking-wider text-teal-700 bg-teal-50 px-3 py-1 rounded-full font-bold">الروشتة الطبية والعيادة</span>
                </div>

                {/* Patient basics */}
                <div className="grid grid-cols-2 gap-2 text-right text-xs bg-slate-50 p-3 rounded-lg border border-slate-200 mb-4">
                  <div>
                    <span className="text-slate-400 block">المريض:</span>
                    <span className="font-bold text-slate-800">{patient.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">العمر / الجنس:</span>
                    <span className="font-semibold">{patient.age} سنة / {patient.gender === "male" ? "ذكر" : "أنثى"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">التشخيص النهائي:</span>
                    <span className="font-semibold text-slate-700">{patient.finalDiagnosis || patient.initialDiagnosis || "---"}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">الطبيب المعالج:</span>
                    <span className="font-bold text-teal-800">{patient.doctorName ? `${patient.doctorName} (${patient.doctorSpecialty})` : patient.doctorSpecialty}</span>
                  </div>
                </div>

                {/* Prescription meds */}
                <div className="mb-4">
                  <div className="flex items-center gap-1 mb-2 border-b border-teal-100 pb-1">
                    <span className="text-xl font-black text-teal-700">Rx</span>
                    <span className="text-xs font-bold text-slate-500">حزمة الأدوية والتعليمات:</span>
                  </div>

                  {patient.medicines && patient.medicines.length > 0 ? (
                    <div className="space-y-3">
                      {patient.medicines.map((med, index) => (
                        <div key={index} className="bg-slate-50 p-2.5 rounded-lg border-l-4 border-teal-600 text-xs">
                          <p className="font-bold text-slate-800 text-sm">{med.name}</p>
                          <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                            <span>الجرعة: {med.dosage}</span>
                            <span>المدة: {med.duration}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic text-center py-2">لا توجد أدوية مسجلة</p>
                  )}
                </div>

                {/* Follow up card */}
                {patient.followUpDate ? (
                  <div className="bg-sky-50 border border-sky-200 rounded-lg p-3 text-xs mb-4 text-right">
                    <span className="font-bold text-sky-800 block mb-1">📅 موعد المراجعة القادمة:</span>
                    <p className="text-slate-700 font-semibold">{patient.followUpDate}</p>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">الرجاء إحضار هذه الروشتة معك عند المراجعة</span>
                  </div>
                ) : (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-2.5 text-xs mb-4 text-center text-amber-800">
                    لم يحدد موعد مراجعة بعد. يرجى مراجعة الاستقبال لتأكيده.
                  </div>
                )}

                {/* Lab summary inside prescription if done */}
                {patient.requestedTests && patient.requestedTests.some(t => t.isCompleted) && (
                  <div className="border border-slate-200 rounded-lg p-2 bg-slate-50 text-[11px] mb-4">
                    <span className="font-bold text-slate-500 block mb-1">📋 نتائج التحاليل المخبرية المراجعة:</span>
                    <div className="space-y-1">
                      {patient.requestedTests.map((test, idx) => (
                        <div key={idx} className="flex justify-between border-b border-slate-100 last:border-0 pb-0.5">
                          <span className="text-slate-600">{test.nameAr}</span>
                          <span className="font-bold font-mono text-teal-700">{test.resultValue} {test.price > 0 ? "(مكتمل)" : ""}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Signature */}
                <div className="mt-8 flex justify-between items-end border-t border-slate-200 pt-4">
                  <div className="text-right">
                    <div className="h-6 w-16 mb-1 border-b border-slate-300"></div>
                    <p className="text-[10px] text-slate-400">توقيع الصيدلي</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-slate-700">توقيع وكشف الطبيب المختص</p>
                    <p className="text-[9px] text-slate-400 mt-1">مستوصف النور التحديثي</p>
                  </div>
                </div>
              </div>
            )}

            {/* Simulated barcode at the bottom for aesthetic */}
            <div className="mt-6 flex flex-col items-center justify-center pt-4 border-t border-slate-200">
              <div className="w-48 h-8 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%2230%22><rect width=%222%22 height=%2230%22 fill=%22black%22 x=%222%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%226%22/><rect width=%223%22 height=%2230%22 fill=%22black%22 x=%229%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%2214%22/><rect width=%222%22 height=%2230%22 fill=%22black%22 x=%2217%22/><rect width=%224%22 height=%2230%22 fill=%22black%22 x=%2221%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%2227%22/><rect width=%222%22 height=%2230%22 fill=%22black%22 x=%2230%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%2234%22/><rect width=%223%22 height=%2230%22 fill=%22black%22 x=%2237%22/><rect width=%222%22 height=%2230%22 fill=%22black%22 x=%2242%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%2246%22/><rect width=%223%22 height=%2230%22 fill=%22black%22 x=%2249%22/><rect width=%222%22 height=%2230%22 fill=%22black%22 x=%2254%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%2258%22/><rect width=%224%22 height=%2230%22 fill=%22black%22 x=%2261%22/><rect width=%222%22 height=%2230%22 fill=%22black%22 x=%2267%22/><rect width=%221%22 height=%2230%22 fill=%22black%22 x=%2271%22/></svg>')] bg-repeat-x opacity-65"></div>
              <p className="text-[9px] font-mono tracking-widest text-slate-500 mt-1">PAT-{(patient.id).substring(0, 8).toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-medium transition-colors text-xs"
          >
            إغلاق المعاينة
          </button>
          
          <button
            onClick={triggerPrint}
            className="flex-1 py-2.5 px-4 bg-teal-700 hover:bg-teal-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors duration-150 text-xs shadow-md shadow-teal-700/10"
          >
            <Printer className="h-4 w-4" />
            طباعة الورقة الآن
          </button>
        </div>

      </div>
    </div>
  );
}
