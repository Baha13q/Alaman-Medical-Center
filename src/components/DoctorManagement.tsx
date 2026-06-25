import React, { useState } from "react";
import { 
  Plus, 
  Trash2, 
  Edit, 
  Phone, 
  Clock, 
  DollarSign, 
  Search, 
  Check, 
  X, 
  Save, 
  MapPin, 
  UserPlus, 
  Activity,
  Award
} from "lucide-react";
import { Doctor } from "../types";
import { CLINIC_SPECIALTIES } from "../data/labTestsList";

interface DoctorManagementProps {
  doctors: Doctor[];
  onAddDoctor: (doctor: Doctor) => void;
  onUpdateDoctor: (doctor: Doctor) => void;
  onDeleteDoctor: (id: string) => void;
}

export default function DoctorManagement({
  doctors,
  onAddDoctor,
  onUpdateDoctor,
  onDeleteDoctor
}: DoctorManagementProps) {
  // Search query state
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "active" | "inactive">("all");

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState(CLINIC_SPECIALTIES[0]);
  const [fee, setFee] = useState<number | "">("");
  const [phone, setPhone] = useState("");
  const [room, setRoom] = useState("");
  const [workingHours, setWorkingHours] = useState("");
  const [isActive, setIsActive] = useState(true);

  // Errors state
  const [errorMsg, setErrorMsg] = useState("");

  const resetForm = () => {
    setEditingId(null);
    setId("");
    setName("");
    setSpecialty(CLINIC_SPECIALTIES[0]);
    setFee("");
    setPhone("");
    setRoom("");
    setWorkingHours("");
    setIsActive(true);
    setErrorMsg("");
  };

  const handleEditClick = (doc: Doctor) => {
    setEditingId(doc.id);
    setId(doc.id);
    setName(doc.name);
    setSpecialty(doc.specialty);
    setFee(doc.fee);
    setPhone(doc.phone);
    setRoom(doc.room);
    setWorkingHours(doc.workingHours);
    setIsActive(doc.isActive);
    setErrorMsg("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!id || !name || fee === "") {
      setErrorMsg("الرجاء تعبئة الحقول الأساسية المطلوبة.");
      return;
    }

    // Check ID unique constraints if creating a new doctor
    if (!editingId && doctors.some(d => d.id === id)) {
      setErrorMsg(`رقم الطبيب (${id}) تم استخدامه مسبقاً بطبيب آخر.`);
      return;
    }

    const docData: Doctor = {
      id,
      name,
      specialty,
      fee: Number(fee),
      phone,
      room,
      workingHours,
      isActive
    };

    if (editingId) {
      onUpdateDoctor(docData);
    } else {
      onAddDoctor(docData);
    }

    resetForm();
  };

  const handleToggleStatus = (doc: Doctor) => {
    onUpdateDoctor({
      ...doc,
      isActive: !doc.isActive
    });
  };

  // Filter and search doctors
  const filteredDoctors = doctors.filter(doc => {
    const matchesSearch = 
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.id.includes(searchQuery) ||
      doc.specialty.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.phone.includes(searchQuery);

    if (!matchesSearch) return false;

    if (activeFilter === "active") return doc.isActive;
    if (activeFilter === "inactive") return !doc.isActive;
    return true;
  });

  return (
    <div className="space-y-6">
      
      {/* Upper header statistics cards for staff metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-150 p-4 shadow-xs">
          <p className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">إجمالي الكادر الطبي</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-slate-900">{doctors.length}</span>
            <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">أطباء مسجلين</span>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-150 p-4 shadow-xs">
          <p className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">الأطباء بالخدمة</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-emerald-600">
              {doctors.filter(d => d.isActive).length}
            </span>
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">نشط حالياً</span>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-150 p-4 shadow-xs">
          <p className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">الأطباء بالإجازة</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-amber-600">
              {doctors.filter(d => !d.isActive).length}
            </span>
            <span className="text-xs text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">مغادر مؤقت</span>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-slate-150 p-4 shadow-xs">
          <p className="text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">التخصصات الطبية</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-black text-blue-600">
              {new Set(doctors.map(d => d.specialty)).size}
            </span>
            <span className="text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">تخصص نشط</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Doctor Entry/Edit Form Column */}
        <div className="lg:col-span-1 bg-white rounded-lg border border-slate-150 shadow-xs p-6 h-fit">
          <div className="flex items-center gap-2 pb-4 mb-6 border-b border-slate-150">
            <div className="p-2 bg-slate-50 text-slate-800 border border-slate-200 rounded-md">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-[15px]">
                {editingId ? "تعديل بيانات الطبيب" : "إضافة طبيب جديد للمنظومة"}
              </h3>
              <p className="text-xs text-slate-400">إدخال بيانات السيرة والعيادة والتسعير الإداري</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-150 text-rose-800 rounded-lg text-xs font-semibold text-right">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">رقم الطبيب (الكود الوظيفي) *</label>
              <input
                type="text"
                required
                disabled={!!editingId} // Unique doctor number cannot be edited
                placeholder="مثال: 108"
                value={id}
                onChange={(e) => setId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-905 disabled:bg-slate-150 disabled:text-slate-500 font-mono text-right"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">اسم الطبيب الكامل *</label>
              <input
                type="text"
                required
                placeholder="مثال: د. ماهر كنعان"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">التخصص الطبي *</label>
                <select
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900"
                >
                  {CLINIC_SPECIALTIES.map((spec, index) => (
                    <option key={index} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">قيمة الكشف (ل.س) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  placeholder="5000"
                  value={fee}
                  onChange={(e) => setFee(e.target.value !== "" ? Number(e.target.value) : "")}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 text-right font-semibold text-slate-900/90"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">رقم الهاتف</label>
                <input
                  type="tel"
                  placeholder="093xxxxxxx"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 font-mono text-right"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">رقم العيادة / الغرفة</label>
                <input
                  type="text"
                  placeholder="غرفة 4-B"
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900 text-right"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">ساعات الدوام (الشفت)</label>
              <input
                type="text"
                placeholder="مثال: 08:00 ص - 02:00 م"
                value={workingHours}
                onChange={(e) => setWorkingHours(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-1 focus:ring-slate-900 focus:border-slate-900 text-slate-900"
              />
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-slate-200 text-slate-900 focus:ring-slate-900 cursor-pointer"
              />
              <label htmlFor="isActive" className="text-xs font-medium text-slate-700 cursor-pointer select-none">
                الطبيب متواجد حالياً بالمركب ونشط بالدوام
              </label>
            </div>

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                className="flex-1 py-2 px-4 bg-slate-900 hover:bg-slate-950 text-white rounded-lg font-semibold flex items-center justify-center gap-1 text-xs transition-colors cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {editingId ? "تحديث البيانات" : "تسجيل الطبيب جديد"}
              </button>
              
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200 text-xs transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
              )}
            </div>

          </form>
        </div>

        {/* 2. Doctor List and Details Grid */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Search, Filter & Toolbar */}
          <div className="bg-white rounded-lg border border-slate-150 shadow-xs p-4 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <input
                type="text"
                placeholder="ابحث بالطبيب، التخصص أو رقم الهاتف..."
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
                الكل ({doctors.length})
              </button>
              <button
                onClick={() => setActiveFilter("active")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  activeFilter === "active"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                }`}
              >
                نشط في الخدمة ({doctors.filter(d => d.isActive).length})
              </button>
              <button
                onClick={() => setActiveFilter("inactive")}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  activeFilter === "inactive"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                }`}
              >
                غير نشط ({doctors.filter(d => !d.isActive).length})
              </button>
            </div>
          </div>

          {/* Doctors Pipeline list */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredDoctors.length === 0 ? (
              <div className="col-span-1 md:col-span-2 bg-white rounded-lg border border-slate-150 p-12 text-center text-slate-400 shadow-xs">
                <p className="font-semibold text-slate-800 text-sm">لا يوجد أطباء مطابقين للبحث</p>
                <p className="text-xs mt-1 text-slate-450 text-right sm:text-center">الرجاء تسجيل طبيب جديد أو تغيير معايير التصفية والبحث.</p>
              </div>
            ) : (
              filteredDoctors.map((doc) => (
                <div 
                  key={doc.id} 
                  className={`bg-white rounded-lg border transition-all shadow-xs p-4 flex flex-col justify-between ${
                    doc.isActive ? "border-slate-150" : "border-slate-200 opacity-70 bg-slate-50/50"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-3 border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <div className="h-10 w-10 bg-slate-100 text-slate-800 rounded-lg flex flex-col items-center justify-center border border-slate-200">
                          <span className="text-[8px] font-bold text-slate-400 leading-none">مُعرف</span>
                          <span className="text-xs font-bold text-slate-900 leading-none mt-1 font-mono">{doc.id}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm">{doc.name}</h4>
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 font-semibold bg-slate-50 border border-slate-150 rounded-md px-1.5 py-0.5 mt-1">
                            <Award className="h-3 w-3 text-slate-400" />
                            {doc.specialty}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          doc.isActive 
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100" 
                            : "bg-slate-100 text-slate-500 border-slate-200"
                        }`}>
                          <span className={`h-1 w-1 rounded-full ${doc.isActive ? "bg-emerald-500" : "bg-slate-400"}`}></span>
                          {doc.isActive ? "نشط" : "غير متواجد"}
                        </span>
                        <span className="font-mono text-[10px] font-bold text-slate-800 bg-slate-50 border border-slate-150 rounded-md px-1.5 py-0.5">
                          رسم: {doc.fee.toLocaleString()} ل.س
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-500 bg-slate-50/50 p-2.5 rounded-md border border-slate-100 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>هاتف: <span className="font-mono">{doc.phone || "-"}</span></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        <span>الموقع/العيادة: <span>{doc.room || "-"}</span></span>
                      </div>
                      <div className="col-span-1 sm:col-span-2 flex items-center gap-1.5 border-t border-slate-100/50 pt-2.5 mt-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span>ساعات الدوام: <span>{doc.workingHours || "-"}</span></span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 mt-4">
                    <button
                      onClick={() => handleToggleStatus(doc)}
                      title={doc.isActive ? "تعيين كغير نشط" : "تعيين كنشط"}
                      className={`p-1.5 rounded-md border text-xs cursor-pointer transition-colors ${
                        doc.isActive 
                          ? "bg-slate-50 border-slate-250 text-slate-500 hover:bg-slate-100 hover:text-slate-800" 
                          : "bg-emerald-50 border-emerald-250 text-emerald-600 hover:bg-emerald-100"
                      }`}
                    >
                      {doc.isActive ? "تعطيل الدوام" : "تفعيل الدوام"}
                    </button>
                    
                    <button
                      onClick={() => handleEditClick(doc)}
                      className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-md border border-slate-200 text-xs transition-colors cursor-pointer flex items-center gap-1 font-semibold"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      تعديل
                    </button>

                    <button
                      onClick={() => {
                        if (window.confirm(`هل أنت متأكد من حذف الطبيب: ${doc.name}؟`)) {
                          onDeleteDoctor(doc.id);
                        }
                      }}
                      className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-md border border-rose-200 text-xs transition-colors cursor-pointer flex items-center gap-1 font-semibold"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      حذف الطبيب
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

        </div>

      </div>

    </div>
  );
}
