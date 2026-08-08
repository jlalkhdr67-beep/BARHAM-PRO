import React from 'react';
import { Smartphone, Wrench, Phone, MapPin, ShieldCheck, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#050912] border-t border-slate-800/80 text-slate-400 text-sm py-8" dir="rtl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800/60 pb-6">
          {/* Contact Info */}
          <div className="flex items-center gap-6 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
              <span className="font-bold">العراق - بغداد</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span dir="ltr" className="font-mono font-bold text-slate-200">07755387770</span>
            </div>
          </div>

          {/* Developer Credit - Prominent AL-GARGARY */}
          <div className="flex items-center gap-2 bg-[#0b1325] border border-slate-800 px-4 py-2 rounded-2xl shadow-lg">
            <span className="text-xs text-slate-300 font-bold">تم التطوير بكل شغف بواسطة</span>
            <Heart className="w-4 h-4 text-red-500 fill-red-500 animate-pulse" />
            <span className="text-blue-400 font-black tracking-wider text-sm drop-shadow-sm">AL-GARGARY</span>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-xs text-slate-500 font-medium">
          <p>© 2026 Barham Pro. جميع الحقوق محفوظة لجمهورية العراق.</p>
        </div>
      </div>
    </footer>
  );
};
