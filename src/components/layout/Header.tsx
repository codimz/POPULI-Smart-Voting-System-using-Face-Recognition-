// src/components/layout/Header.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();

  const isKpu = pathname?.startsWith('/kpu');
  const isSaksi = pathname?.startsWith('/saksi');
  const isSuperAdmin = pathname?.startsWith('/super-admin');
  const isStaffPanel = isKpu || isSaksi || isSuperAdmin;

  const roleBadge = isKpu
    ? 'PANEL PANITIA (KPU)'
    : isSaksi
    ? 'PANEL PENGAWAS (SAKSI)'
    : isSuperAdmin
    ? 'PANEL SUPER ADMIN'
    : 'Pemilihan sedang berlangsung';

  const handleStaffLogout = () => {
    localStorage.removeItem('populi_staff_token');
    localStorage.removeItem('populi_staff_role');
    localStorage.removeItem('populi_staff_name');
    router.push('/login');
  };

  return (
    <header className="w-full bg-[#1c1c1e] border-b border-[#2c2c2e] px-6 py-3.5 flex justify-between items-center sticky top-0 z-50 text-white">
      <Link href="/" className="flex items-center gap-3">
        <div className="w-9 h-9 bg-white rounded-xl flex items-center justify-center text-gray-900 font-bold shadow-sm">
          🏛️
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-white tracking-tight leading-none text-sm">POPULI</span>
          <span className="text-[10px] text-gray-400 font-medium">Smart Voting System</span>
        </div>
      </Link>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-[#2c2c2e]/80 border border-[#3a3a3c] text-gray-200 px-3.5 py-1.5 rounded-full text-xs font-medium">
          <span
            className={`w-2 h-2 rounded-full ${
              isKpu
                ? 'bg-amber-400'
                : isSaksi
                ? 'bg-sky-400'
                : isSuperAdmin
                ? 'bg-purple-400'
                : 'bg-emerald-400'
            }`}
          ></span>
          <span>{roleBadge}</span>
        </div>

        {isStaffPanel && (
          <button
            onClick={handleStaffLogout}
            className="px-3.5 py-1.5 rounded-full bg-red-950/60 hover:bg-red-900/70 border border-red-800/60 text-red-200 text-xs font-semibold transition-colors"
          >
            Logout
          </button>
        )}
      </div>
    </header>
  );
};