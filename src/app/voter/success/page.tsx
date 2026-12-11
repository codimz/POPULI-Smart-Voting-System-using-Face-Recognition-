// src/app/voter/success/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CastVoteResult } from '@/lib/api';

export default function VoteSuccessPage() {
  const router = useRouter();
  const [receipt, setReceipt] = useState<CastVoteResult | null>(null);
  const [timestamp, setTimestamp] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem('populi_receipt');
    if (raw) {
      try {
        setReceipt(JSON.parse(raw));
      } catch {
        setReceipt(null);
      }
    }

    setTimestamp(
      new Date().toLocaleString('id-ID', {
        dateStyle: 'long',
        timeStyle: 'short',
      })
    );
  }, []);

  const receiptCode = receipt?.receipt_id || 'POP-2026-8941-X9A';
  const receiptHash = receipt?.receipt_hash || '0x8f4e9b2c71a04d56e9c3b81f2a7d4e60';

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(receiptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadReceipt = () => {
    const content = [
      '==============================================',
      '        POPULI SMART VOTING SYSTEM',
      '         BUKTI PENCATATAN SUARA',
      '==============================================',
      `Kode Receipt  : ${receiptCode}`,
      `Hash Enkripsi : ${receiptHash}`,
      `Waktu Tercatat: ${timestamp}`,
      `Status        : SUARA SAH & TERENKRIPSI`,
      '----------------------------------------------',
      'Catatan: Demi menjaga asas LUBER, pilihan',
      'kandidat tidak dicantumkan pada bukti ini.',
      'Gunakan kode receipt ini pada portal Saksi',
      'untuk memverifikasi bahwa suara Anda tercatat.',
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

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-10 font-sans">
      <div className="w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl space-y-6 text-center">
        
        {/* Ikon Sukses */}
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto text-3xl text-emerald-400">
          ✓
        </div>

        {/* Judul & Deskripsi */}
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
            Pemilihan Selesai
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Suara Berhasil Direkam
          </h1>
          <p className="text-xs md:text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
            Terima kasih telah berpartisipasi. Surat suara Anda telah dienkripsi dan masuk ke kotak suara digital tanpa mengaitkan identitas pribadi Anda.
          </p>
        </div>

        {/* Kartu Kode Vote Receipt */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-5 text-left space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Kode Vote Receipt
            </span>
            <button
              onClick={handleCopyCode}
              className="text-xs text-gray-300 hover:text-white underline transition-colors"
            >
              {copied ? 'Tersalin ✓' : 'Salin Kode'}
            </button>
          </div>

          <div className="p-3 bg-[#18181b] border border-[#27272a] rounded-xl font-mono text-sm md:text-base font-bold text-white tracking-wider text-center select-all">
            {receiptCode}
          </div>

          <div className="pt-1 space-y-1 text-[11px] text-gray-400">
            <div className="flex justify-between">
              <span>Waktu Tercatat:</span>
              <span className="text-gray-300">{timestamp}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="shrink-0">Hash Verifikasi:</span>
              <span className="font-mono text-gray-300 truncate">{receiptHash}</span>
            </div>
          </div>
        </div>

        {/* Tombol Unduh & Selesai */}
        <div className="space-y-3 pt-2">
          <button
            onClick={handleDownloadReceipt}
            className="w-full py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <span>⬇️</span>
            <span>Unduh Vote Receipt</span>
          </button>

          <button
            onClick={() => router.push('/voter/already-voted')}
            className="w-full py-3 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-xs transition-all"
          >
            Selesai & Tutup Bilik Suara
          </button>
        </div>

        <p className="text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
          <span>🔒</span> Pilihan kandidat Anda dirahasiakan dan tidak ditampilkan pada bukti ini.
        </p>

      </div>
    </div>
  );
}