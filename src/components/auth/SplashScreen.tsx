import React, { useEffect, useState, useRef } from 'react';
import { Wrench, Store, BarChart3, TrendingUp } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [progress, setProgress] = useState(0);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            onFinishRef.current();
          }, 300);
          return 100;
        }
        return prev + 2;
      });
    }, 40);

    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#060a12] flex flex-col items-center justify-between p-8 text-white font-sans overflow-hidden select-none"
      dir="rtl"
    >
      {/* Background Subtle Tech Ambient Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* TOP SECTION: LOGO & TITLES */}
      <div className="flex flex-col items-center text-center space-y-3 mt-4 sm:mt-6 z-30 relative">
        {/* App Icon */}
        <div className="relative mb-1 sm:mb-2">
          <div className="w-18 h-18 sm:w-22 sm:h-22 bg-[#0d1424] border border-slate-800/90 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-600/10 relative">
            <Wrench className="w-9 h-9 sm:w-11 sm:h-11 text-blue-500" />
            <div className="absolute -bottom-1 -right-1 bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-lg shadow-md">
              Pro
            </div>
          </div>
        </div>

        {/* Badge: الإصدار المطور 2026 */}
        <div className="bg-[#0b1322] border border-slate-800/80 px-4 py-1 rounded-full text-blue-400 text-xs font-bold shadow-sm">
          الإصدار المطور 2026
        </div>

        {/* App Name */}
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Barham <span className="text-blue-500">Pro</span>
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-300 font-extrabold px-4 drop-shadow-md bg-[#060a12]/80 backdrop-blur-sm py-1 rounded-xl border border-slate-800/50">
          منصة إدارة المحلات والأجهزة الذكية
        </p>
      </div>

      {/* MIDDLE SECTION: ISOMETRIC PHONE GRAPHIC MATCHING IMAGE */}
      <div className="relative w-56 h-40 sm:w-64 sm:h-48 flex items-center justify-center z-10 my-auto py-2">
        {/* Phone 3D isometric representation */}
        <div className="relative w-44 h-32 border-2 border-blue-500/20 rounded-3xl bg-[#09101d]/80 backdrop-blur-sm shadow-2xl transform -rotate-12 skew-y-6 flex items-center justify-center p-2.5">
          {/* Floating Cards */}
          {/* Card 1: Bar Chart */}
          <div className="absolute -top-5 left-1 bg-[#0e172a] border border-blue-500/40 p-2 rounded-2xl shadow-xl flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-blue-400" />
          </div>

          {/* Card 2: Center Store & Wrench */}
          <div className="bg-[#0f192e] border border-cyan-500/40 p-3 rounded-2xl shadow-2xl flex items-center gap-2.5">
            <Store className="w-6 h-6 text-cyan-400" />
            <Wrench className="w-5 h-5 text-blue-400" />
          </div>

          {/* Card 3: Line Chart */}
          <div className="absolute -bottom-3 right-1 bg-[#0e172a] border border-blue-500/40 p-2 rounded-2xl shadow-xl">
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: PROGRESS BAR & FOOTER */}
      <div className="flex flex-col items-center space-y-6 w-full max-w-xs z-10 mb-4">
        {/* Progress Bar Container */}
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-bold px-1">
            <span>جاري التحميل...</span>
            <span className="font-mono text-slate-300">{progress}%</span>
          </div>

          {/* Progress Track */}
          <div className="h-2 w-full bg-[#0d1424] border border-slate-800/80 rounded-full overflow-hidden shadow-inner">
            <div
              className="h-full bg-blue-600 rounded-full transition-all duration-100 ease-out shadow-[0_0_12px_rgba(37,99,235,0.9)]"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Footer copyright */}
        <p className="text-[11px] text-slate-500 font-medium tracking-wide">
          جميع الحقوق محفوظة © 2026
        </p>
      </div>
    </div>
  );
};


