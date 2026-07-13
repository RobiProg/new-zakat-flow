import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full border-t border-stone-divider bg-snow-canvas py-8 mt-20">
      <div className="mx-auto max-w-[1200px] px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-ash-helper text-[13px] font-sans">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-royal-signal flex items-center justify-center text-white font-semibold text-xs select-none">
            Z
          </div>
          <span className="font-semibold text-midnight-ink">ZakatFlow</span>
          <span>&copy; {new Date().getFullYear()} Zakat Flow. All rights reserved.</span>
        </div>
        <div className="flex gap-6">
          <span className="text-slate-caption hover:text-royal-signal cursor-pointer transition-colors">Privacy Policy</span>
          <span className="text-slate-caption hover:text-royal-signal cursor-pointer transition-colors">Terms of Service</span>
          <span className="text-slate-caption hover:text-royal-signal cursor-pointer transition-colors">Islamic Jurisprudence Basis</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
