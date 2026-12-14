import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { EthiopianCross } from '../common/EthiopianCross';
import { ArrowRight, Check, UserPlus } from 'lucide-react';

interface DepartmentsProps {
  onJoinDepartment: (deptId?: string) => void;
}

export const Departments: React.FC<DepartmentsProps> = ({ onJoinDepartment }) => {
  const { isAmharic } = useLanguage();

  return (
    <section id="departments" className="py-14 bg-[#081716] relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-2.5">
            <EthiopianCross size={13} variant="simple" />
            <span>{isAmharic ? "የተማሪዎች ምዝገባ" : "Student Enrollment"}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            {isAmharic ? "አዲስ የተማሪዎች ምዝገባ" : "New Student Registration"}
          </h2>
          <p className="text-emerald-200/80 text-xs sm:text-sm">
            {isAmharic
              ? "የሕፃናት፣ የወጣቶች፣ የአብነት ወይም የመዝሙር ክፍል ተማሪ ለመሆን አሁኑኑ በቀላሉ ይመዝገቡ።"
              : "Register online to join Children Sunday School, youth divisions, Abnet studies, or choir."}
          </p>
        </div>

        {/* Centered New Student Registration Card */}
        <div className="max-w-lg mx-auto">
          <div className="rounded-2xl p-6 sm:p-7 bg-gradient-to-b from-[#0e332f] to-[#071d1b] border-2 border-amber-400 shadow-lg flex flex-col justify-between text-left relative overflow-hidden group hover:scale-[1.01] transition-all">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold shadow-md">
                  <UserPlus size={20} />
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  {isAmharic ? "ምዝገባ ክፍት ነው" : "Open Enrollment"}
                </span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-white">
                {isAmharic ? "አዲስ ተማሪዎች ምዝገባ" : "New Student Registration"}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                {isAmharic
                  ? "የሕፃናት፣ የወጣቶች፣ የአብነት ወይም የመዝሙር ክፍል ተማሪ ለመሆን አሁኑኑ ይመዝገቡ።"
                  : "Apply online to join Sunday School classes, youth divisions, Abnet studies, or choir."}
              </p>

              <div className="space-y-1.5 pt-1 text-xs text-emerald-200/90">
                <div className="flex items-center gap-2">
                  <Check size={13} className="text-amber-400 shrink-0" />
                  <span>{isAmharic ? "ዲጂታል የምዝገባ ኮድ ማግኘት" : "Digital registration code"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check size={13} className="text-amber-400 shrink-0" />
                  <span>{isAmharic ? "በዕድሜ የተከፋፈሉ የመማሪያ ክፍሎች" : "Age-appropriate Orthodox curriculum"}</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => onJoinDepartment()}
              className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <UserPlus size={15} />
              <span>{isAmharic ? "አሁኑኑ ይመዝገቡ" : "Register Now"}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
