// src/app/voter/verify-error/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const MAX_ATTEMPTS = 3;

export default function VerifyErrorPage() {
  const router = useRouter();
  const [remainingAttempts, setRemainingAttempts] = useState<number>(2);
  const [errorReason, setErrorReason] = useState<string>(
    'Wajah belum dapat dikenali dengan data registrasi Anda.'
  );

  useEffect(() => {
    const used = Number(localStorage.getItem('populi_verify_attempts') || '1');
    const left = Math.max(0, MAX_ATTEMPTS - used);

    if (left === 0) {
      router.replace('/voter/locked');
      return;
    }

    setRemainingAttempts(left);

    const savedReason = sessionStorage.getItem('populi_last_verify_error');
    if (savedReason) {
      setErrorReason(savedReason);
    }
  }, [router]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-10 font-sans">
      <div className="w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl space-y-6 text-center">
        
        {/* Ikon Peringatan */}
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-3xl text-amber-400">
          ⚠️
        </div>

        {/* Judul & Pesan Error */}
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-950/60 border border-amber-800/60 text-[11px] font-bold tracking-wider text-amber-300 uppercase">
            Verifikasi Gagal
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Wajah belum dapat dikenali
          </h1>
          <p className="text-xs md:text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
            {errorReason}
          </p>
        </div>

        {/* Indikator Sisa Percobaan */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-400">Sisa Kesempatan Verifikasi</span>
            <span className="font-bold text-amber-400">
              {remainingAttempts} dari {MAX_ATTEMPTS} percobaan tersisa
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((slot) => (
              <div
                key={slot}
                className={`h-1.5 rounded-full ${
                  slot <= remainingAttempts ? 'bg-amber-400' : 'bg-[#27272a]'
                }`}
              />
            ))}
          </div>
          <p className="text-[11px] text-gray-500 text-left pt-1">
            Jika seluruh percobaan habis, akun pemilihan akan dikunci sementara dan dialihkan ke verifikasi manual panitia.
          </p>
        </div>

        {/* Panduan Perbaikan Posisi */}
        <div className="bg-[#09090b]/80 border border-[#27272a] rounded-2xl p-4 text-left space-y-2">
          <p className="text-xs font-semibold text-gray-200">Pastikan hal berikut sebelum mencoba ulang:</p>
          <ul className="space-y-1.5 text-xs text-gray-400">
            <li>• Wajah menghadap lurus ke kamera dan berada di tengah bingkai.</li>
            <li>• Pencahayaan di depan wajah terang dan tidak berbayang.</li>
            <li>• Tidak menggunakan masker, kacamata gelap, atau penutup wajah.</li>
          </ul>
        </div>

        {/* Tombol Aksi */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => router.push('/voter/confirm')}
            className="flex-1 py-3.5 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-sm transition-all"
          >
            Kembali ke Konfirmasi
          </button>
          <button
            onClick={() => router.push('/voter/verify')}
            className="flex-1 py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Coba Verifikasi Lagi</span>
            <span>➔</span>
          </button>
        </div>

      </div>
    </div>
  );
}