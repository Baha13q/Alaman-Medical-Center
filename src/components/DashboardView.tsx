import React, { useState } from "react";
import { Users, Activity, FlaskConical, DollarSign, CheckCircle2, ChevronDown, User, Heart, ChevronRight, BarChart3, Search } from "lucide-react";
import { Patient, PatientStatus } from "../types";

interface DashboardViewProps {
  patients: Patient[];
  onTriggerPrint: (patient: Patient, type: "ticket" | "lab_receipt" | "prescription") => void;
}

export default function DashboardView({ patients, onTriggerPrint }: DashboardViewProps) {
  const [patientSearch, setPatientSearch] = useState("");

  // Statistics calculation
  const totalCount = patients.length;
  
  const waitingDoctorCount = patients.filter(
    (p) => p.status === PatientStatus.WAITING_DOCTOR || p.status === PatientStatus.LAB_COMPLETED
  ).length;

  const pendingLabCount = patients.filter(
    (p) => p.status === PatientStatus.PENDING_LAB_PAYMENT || p.status === PatientStatus.WAITING_LAB_TEST
  ).length;

  const completedCount = patients.filter(
    (p) => p.status === PatientStatus.COMPLETED
  ).length;

  const totalRevenue = patients.reduce((sum, p) => {
    if (p.isLabPaid && p.requestedTests) {
      const testsSum = p.requestedTests.reduce((curr, test) => curr + test.price, 0);
      return sum + testsSum;
    }
    return sum;
  }, 0);

  // Filter patients history
  const historyPatients = patients.filter((p) => {
    return p.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
           p.tokenNumber.includes(patientSearch) ||
           p.doctorSpecialty.includes(patientSearch) ||
           (p.phone && p.phone.includes(patientSearch));
  });

  // Calculate percentage ratios for progress rings
  const getProgressPercent = (value: number) => {
    if (totalCount === 0) return 0;
    return Math.round((value / totalCount) * 100);
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Header Grid Metrics (لوحة الإحصائيات) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Metric 1 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-teal-50 text-teal-700 rounded-xl">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">إجمالي المرضى</span>
            <span className="text-xl font-black text-slate-800 font-mono">{totalCount}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">بانتظار العيادة</span>
            <span className="text-xl font-black text-slate-800 font-mono">{waitingDoctorCount}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-purple-50 text-purple-700 rounded-xl">
            <FlaskConical className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">بانتظار المعـمل</span>
            <span className="text-xl font-black text-slate-800 font-mono">{pendingLabCount}</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs flex items-center gap-3">
          <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">حالات مكتملة</span>
            <span className="text-xl font-black text-slate-800 font-mono">{completedCount}</span>
          </div>
        </div>

        {/* Metric 5 */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-3xs col-span-2 lg:col-span-1 flex items-center gap-3 bg-teal-800 text-white">
          <div className="p-3 bg-teal-700 text-white rounded-xl">
            <DollarSign className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] text-teal-200 font-bold block">مداخيل الفحوصات</span>
            <span className="text-xl font-extrabold font-mono">{totalRevenue} ل.س</span>
          </div>
        </div>

      </div>

      {/* 2. Visual Queue Pipeline & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Pipeline graphic */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
              <BarChart3 className="h-4 w-4 text-teal-700" />
              مراقبة مسارات تدفق المريض (Real-time Clinical Pipeline)
            </h4>
            <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold">مستقر</span>
          </div>

          {/* Graphical nodes of the hospital pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 relative py-4">
            
            {/* Stage 1: Reception */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center flex flex-col justify-between h-32">
              <span className="text-[9px] uppercase font-bold text-slate-400">1. الاستقبال</span>
              <div className="my-1.5">
                <span className="text-2xl font-black text-slate-700 font-mono">
                  {patients.length}
                </span>
                <span className="text-[10px] text-slate-400 block">إجمالي المسجلين</span>
              </div>
              <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-slate-500 w-full"></div>
              </div>
            </div>

            {/* Stage 2: Doctor Initial */}
            <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-3 text-center flex flex-col justify-between h-32">
              <span className="text-[9px] uppercase font-bold text-blue-500">2. معاينة الطبيب</span>
              <div className="my-1.5">
                <span className="text-2xl font-black text-blue-700 font-mono">
                  {patients.filter(p => p.status === PatientStatus.WAITING_DOCTOR).length}
                </span>
                <span className="text-[10px] text-blue-400 block">بإنتظار كشف أول</span>
              </div>
              <div className="h-1 bg-blue-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600" style={{ width: `${getProgressPercent(patients.filter(p => p.status === PatientStatus.WAITING_DOCTOR).length)}%` }}></div>
              </div>
            </div>

            {/* Stage 3: Lab fees & test */}
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-3 text-center flex flex-col justify-between h-32">
              <span className="text-[9px] uppercase font-bold text-amber-600">3. التحصيل والمختبر</span>
              <div className="my-1.5">
                <span className="text-2xl font-black text-amber-700 font-mono">
                  {patients.filter(p => p.status === PatientStatus.PENDING_LAB_PAYMENT || p.status === PatientStatus.WAITING_LAB_TEST).length}
                </span>
                <span className="text-[10px] text-amber-400 block">يدفع / يسحب عينة</span>
              </div>
              <div className="h-1 bg-amber-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: `${getProgressPercent(patients.filter(p => p.status === PatientStatus.PENDING_LAB_PAYMENT || p.status === PatientStatus.WAITING_LAB_TEST).length)}%` }}></div>
              </div>
            </div>

            {/* Stage 4: Doctor Return */}
            <div className="bg-teal-50/50 border border-teal-200 rounded-xl p-3 text-center flex flex-col justify-between h-32">
              <span className="text-[9px] uppercase font-bold text-teal-600">4. الاستشارة النهائية</span>
              <div className="my-1.5">
                <span className="text-2xl font-black text-teal-800 font-mono">
                  {patients.filter(p => p.status === PatientStatus.LAB_COMPLETED).length}
                </span>
                <span className="text-[10px] text-teal-400 block">بإنتظار الروشتة</span>
              </div>
              <div className="h-1 bg-teal-100 rounded-full overflow-hidden">
                <div className="h-full bg-teal-600" style={{ width: `${getProgressPercent(patients.filter(p => p.status === PatientStatus.LAB_COMPLETED).length)}%` }}></div>
              </div>
            </div>

            {/* Stage 5: Completed */}
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 text-center flex flex-col justify-between h-32">
              <span className="text-[9px] uppercase font-bold text-emerald-600">5. المراجعة والخروج</span>
              <div className="my-1.5">
                <span className="text-2xl font-black text-emerald-700 font-mono">
                  {patients.filter(p => p.status === PatientStatus.COMPLETED).length}
                </span>
                <span className="text-[10px] text-emerald-400 block">مكتمل ومغادر</span>
              </div>
              <div className="h-1 bg-emerald-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-600" style={{ width: `${getProgressPercent(patients.filter(p => p.status === PatientStatus.COMPLETED).length)}%` }}></div>
              </div>
            </div>

          </div>
        </div>

        {/* Lab database overview */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-slate-800 text-xs pb-3 border-b border-slate-100">سعة قسم التحاليل المخبرية</h4>
            <p className="text-[11px] text-slate-400 mt-2">إجمالي الفحوصات الفعالة المتوفرة في المركز حالياً:</p>
            
            <div className="space-y-2 mt-4">
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>فحص الدم CBC</span>
                <span className="font-bold">45 ل.س &bull; نشط</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>فحص السكري الصائم FBS</span>
                <span className="font-bold">25 ل.س &bull; نشط</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>تحليل البول الكامل Urinary</span>
                <span className="font-bold">20 ل.س &bull; نشط</span>
              </div>
              <div className="flex justify-between items-center text-xs text-slate-600">
                <span>وظائف كلى Creatinine</span>
                <span className="font-bold">35 ل.س &bull; نشط</span>
              </div>
            </div>
          </div>
          
          <div className="bg-teal-50 border border-teal-150 rounded-xl p-3 text-[11px] text-teal-800 mt-4">
            <span className="font-bold block">💡 تنظيم الطباعة الفورية:</span>
            يقوم النظام بربط موظف الاستقبال بفني المختبر والطبيب عبر تذاكر ذكية تحتوي على شريط كود تعريفي (Barcode) لعملية الكشف السريعة.
          </div>
        </div>

      </div>

      {/* 3. Comprehensive Patients Logs Registry (أرشيف الكشف وسجل المرضى) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-slate-100 pb-4">
          <div>
            <h4 className="font-bold text-slate-800 text-sm">أرشيف المرضى والملف الطبي الشامل</h4>
            <p className="text-xs text-slate-400 mt-0.5">مراجعة الملف التاريخي ومخرجات التحليل والروشتة وعمليات الطباعة للمرضى</p>
          </div>

          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="ابحث بالاسم، رقم الانتظار..."
              value={patientSearch}
              onChange={(e) => setPatientSearch(e.target.value)}
              className="w-full pr-10 pl-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-hidden"
            />
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                <th className="p-3">الرقم</th>
                <th className="p-3">المريض</th>
                <th className="p-3">العيادة والمختبر</th>
                <th className="p-3">التشخيص والأعراض</th>
                <th className="p-3">الروشتة والعلاج المشخص</th>
                <th className="p-3">المتابعة والتفاصيل</th>
                <th className="p-3 text-center">أوراق الطباعة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {historyPatients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 italic">
                    لا توجد سجلات مطابقة للبحث حالياً.
                  </td>
                </tr>
              ) : (
                historyPatients.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="p-3 font-mono font-bold text-teal-800">{p.tokenNumber}</td>
                    <td className="p-3">
                      <p className="font-bold text-slate-800">{p.name}</p>
                      <span className="text-[10px] text-slate-400">{p.age} سنة &bull; {p.gender === "male" ? "ذكر" : "أنثى"}</span>
                    </td>
                    <td className="p-3">
                      <span className="font-semibold block text-slate-700">{p.doctorSpecialty}</span>
                      <span className="text-[10px] text-slate-400 block font-mono">
                        {p.requestedTests && p.requestedTests.length > 0 
                          ? `طلب فحص (${p.requestedTests.length})`
                          : "لا يوجد طلب فحص"}
                      </span>
                    </td>
                    <td className="p-3 max-w-xs truncate" title={p.symptoms}>
                      <span className="font-bold text-slate-600 block truncate">{p.finalDiagnosis || p.initialDiagnosis || "---"}</span>
                      <span className="text-[10px] text-slate-400 block truncate">{p.symptoms || "---"}</span>
                    </td>
                    <td className="p-3">
                      {p.medicines && p.medicines.length > 0 ? (
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {p.medicines.map((med, idx) => (
                            <span key={idx} className="bg-teal-50 text-teal-800 border border-teal-100 text-[9px] px-1.5 py-0.5 rounded font-medium">
                              {med.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-400 italic">---</p>
                      )}
                    </td>
                    <td className="p-3">
                      {p.followUpDate ? (
                        <span className="bg-sky-50 text-sky-800 border border-sky-100 px-2 py-0.5 rounded text-[10px] font-bold">
                          مراجعة: {p.followUpDate}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">غير محدد</span>
                      )}
                    </td>
                    <td className="p-3">
                      <div className="flex gap-1 justify-center">
                        <button
                          onClick={() => onTriggerPrint(p, "ticket")}
                          className="hover:bg-slate-100 text-slate-600 px-1.5 py-1 rounded border border-slate-200 text-[10px] font-bold transition-colors cursor-pointer"
                        >
                          تذكرة الدخول
                        </button>
                        {p.requestedTests && p.requestedTests.length > 0 && (
                          <button
                            onClick={() => onTriggerPrint(p, "lab_receipt")}
                            className="hover:bg-amber-100 text-amber-700 px-1.5 py-1 rounded border border-amber-200 text-[10px] font-bold transition-colors cursor-pointer"
                          >
                            فاتورة المعمل
                          </button>
                        )}
                        {(p.medicines && p.medicines.length > 0) && (
                          <button
                            onClick={() => onTriggerPrint(p, "prescription")}
                            className="hover:bg-teal-100 text-teal-800 px-1.5 py-1 rounded border border-teal-200 text-[10px] font-bold transition-colors cursor-pointer"
                          >
                            الروشتة
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
}
