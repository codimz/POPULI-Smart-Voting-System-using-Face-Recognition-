// src/app/voter/already-voted/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CastVoteResult } from '@/lib/api';

export default function AlreadyVotedPage() {
  const router = useRouter();
  const [receipt, setReceipt] = useState<CastVoteResult | null>(null);
  const [nim, setNim] = useState<string>('-');

  useEffect(() => {
    const savedNim = localStorage.getItem('populi_nim');
    if (savedNim) setNim(savedNim);

    const raw = localStorage.getItem('populi_receipt');
    if (raw) {
      try {
        setReceipt(JSON.parse(raw));
      } catch {
        setReceipt(null);
      }
    }
  }, []);

  const receiptCode = receipt?.receipt_id || 'POP-2026-8941-X9A';
  const receiptHash = receipt?.receipt_hash || '0x8f4e9b2c71a04d56e9c3b81f2a7d4e60';

  const handleDownloadReceipt = () => {
    const content = [
      '==============================================',
      '        POPULI SMART VOTING SYSTEM',
      '       SALINAN BUKTI PENCATATAN SUARA',
      '==============================================',
      `NIM Pemilih   : ${nim}`,
      `Kode Receipt  : ${receiptCode}`,
      `Hash Enkripsi : ${receiptHash}`,
      `Status        : HAK PILIH TELAH DIGUNAKAN`,
      '----------------------------------------------',
      'Pilihan kandidat tidak ditampilkan demi',
      'menjaga kerahasiaan suara pemilih.',
      '==============================================',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Vote-Receipt-${receiptCode}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem('populi_access_token');
    localStorage.removeItem('populi_voting_token');
    router.push('/login');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-10 font-sans">
      <div className="w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl space-y-6 text-center">
        
        {/* Ikon Status */}
        <div className="w-16 h-16 rounded-2xl bg-sky-500/10 border border-sky-500/30 flex items-center justify-center mx-auto text-3xl text-sky-400">
          🛡️
        </div>

        {/* Judul & Pesan */}
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-[11px] font-bold tracking-wider text-sky-400 uppercase">
            Status Partisipasi
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Hak pilih telah digunakan
          </h1>
          <p className="text-xs md:text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
            Akun dengan NIM <strong className="text-gray-200">{nim}</strong> sudah tercatat menggunakan hak suaranya pada pemilihan ini. Setiap pemilih hanya dapat memberikan suara satu kali.
          </p>
        </div>

        {/* Ringkasan Kode Receipt */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-5 text-left space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Kode Vote Receipt Anda
          </p>
          <div className="p-3 bg-[#18181b] border border-[#27272a] rounded-xl font-mono text-sm font-bold text-white tracking-wider text-center select-all">
            {receiptCode}
          </div>
          <p className="text-[11px] text-gray-500 pt-1">
            Simpan kode ini jika ingin mengecek status pencatatan suara pada portal Saksi.
          </p>
        </div>

        {/* Tombol Aksi */}
        <div className="space-y-3 pt-2">
          <button
            onClick={handleDownloadReceipt}
            className="w-full py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <span>⬇️</span>
            <span>Unduh Ulang Vote Receipt</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full py-3 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-xs transition-all"
          >
            Keluar dari Akun
          </button>
        </div>

      </div>
    </div>
  );
}