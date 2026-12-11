// src/app/voter/confirm/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Candidate } from '@/lib/api';

export default function ConfirmVotePage() {
  const router = useRouter();
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('populi_selected_candidate');
    if (!raw) {
      router.replace('/voter/ballot');
      return;
    }
    try {
      setSelectedCandidate(JSON.parse(raw));
    } catch {
      router.replace('/voter/ballot');
    }
  }, [router]);

  const handleConfirmChoice = () => {
    router.push('/voter/verify');
  };

  if (!selectedCandidate) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex items-center justify-center">
        <p className="text-sm text-gray-400 animate-pulse">Memuat ringkasan pilihan...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-10 font-sans">
      <div className="w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl space-y-6">
        
        {/* Header Konfirmasi */}
        <div className="text-center space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-[11px] font-bold tracking-wider text-amber-400 uppercase">
            Konfirmasi Akhir
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Yakin dengan pilihan Anda?
          </h1>
          <p className="text-xs md:text-sm text-gray-400 leading-relaxed">
            Setelah melanjutkan ke verifikasi wajah dan mengirim suara, pilihan Anda bersifat final dan tidak dapat diubah kembali.
          </p>
        </div>

        {/* Kartu Ringkasan Kandidat Terpilih */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-5 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#27272a] border border-[#3f3f46] flex items-center justify-center text-xl font-extrabold text-white shrink-0 overflow-hidden">
            {selectedCandidate.photo_url ? (
              <img
                src={selectedCandidate.photo_url}
                alt={selectedCandidate.candidate_name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>0{selectedCandidate.candidate_id}</span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-[11px] font-bold text-gray-400 uppercase">
              Nomor Urut 0{selectedCandidate.candidate_id} • {selectedCandidate.election_type}
            </p>
            <h2 className="text-lg font-bold text-white">
              {selectedCandidate.candidate_name}
            </h2>
          </div>
        </div>

        {/* Peringatan Penting */}
        <div className="bg-amber-950/30 border border-amber-800/50 rounded-2xl p-4 text-xs text-amber-200/90 leading-relaxed flex items-start gap-2.5">
          <span className="text-base leading-none">⚠️</span>
          <span>
            Langkah berikutnya adalah <strong>Verifikasi Wajah Akhir</strong> untuk mengesahkan surat suara Anda secara anonim.
          </span>
        </div>

        {/* Tombol Aksi */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={() => router.push('/voter/ballot')}
            className="flex-1 py-3.5 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-sm transition-all"
          >
            ← Ubah Pilihan
          </button>
          <button
            onClick={handleConfirmChoice}
            className="flex-1 py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <span>Lanjut Verifikasi Wajah</span>
            <span>➔</span>
          </button>
        </div>

      </div>
    </div>
  );
}