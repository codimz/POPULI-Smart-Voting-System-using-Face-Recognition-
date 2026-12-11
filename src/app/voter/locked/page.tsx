// src/app/voter/locked/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AccountLockedPage() {
  const router = useRouter();
  const [nim, setNim] = useState<string>('-');

  useEffect(() => {
    const savedNim = localStorage.getItem('populi_nim');
    if (savedNim) {
      setNim(savedNim);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('populi_access_token');
    localStorage.removeItem('populi_voting_token');
    router.push('/login');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-10 font-sans">
      <div className="w-full max-w-xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl space-y-6 text-center">
        
        {/* Ikon Terkunci */}
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center mx-auto text-3xl text-red-400">
          🔒
        </div>

        {/* Judul & Penjelasan */}
        <div className="space-y-2">
          <span className="inline-block px-3 py-1 rounded-full bg-red-950/60 border border-red-800/60 text-[11px] font-bold tracking-wider text-red-300 uppercase">
            Batas Percobaan Tercapai
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white">
            Akun pemilihan sementara terkunci
          </h1>
          <p className="text-xs md:text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
            Tiga percobaan verifikasi wajah tidak berhasil. Demi keamanan suara, akses bilik suara otomatis dikunci dan memerlukan verifikasi manual oleh Panitia KPU.
          </p>
        </div>

        {/* Kartu Identitas & Instruksi Verifikasi Manual Staff KPU */}
        <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-5 text-left space-y-3">
          <div className="flex items-center justify-between border-b border-[#27272a] pb-3">
            <span className="text-xs text-gray-400">NIM Pemilih</span>
            <span className="font-mono text-sm font-bold text-white">{nim}</span>
          </div>

          <p className="text-xs font-semibold text-gray-200 pt-1">
            Langkah penyelesaian dengan Panitia KPU:
          </p>
          <ol className="space-y-2 text-xs text-gray-400 list-decimal list-inside">
            <li>Siapkan <strong>Kartu Tanda Mahasiswa (KTM)</strong> fisik atau digital Anda.</li>
            <li>Hubungi petugas melalui jalur verifikasi daring atau datang langsung ke <strong>Posko Panitia Pemilihan (Gedung Kemahasiswaan Lt. 1)</strong>.</li>
            <li>Sebutkan <strong>NIM ({nim})</strong> agar panitia dapat mencocokkan data DPT dan menyetujui pencatatan suara Anda.</li>
          </ol>
        </div>

        {/* Tombol Opsi Eskalasi */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href="mailto:pemira@kampus.ac.id?subject=Verifikasi%20Manual%20Pemilih%20POPULI"
            className="flex-1 py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
          >
            <span>💬</span>
            <span>Hubungi Panitia Daring</span>
          </a>
          <button
            onClick={handleLogout}
            className="flex-1 py-3.5 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-sm transition-all"
          >
            Keluar ke Halaman Login
          </button>
        </div>

        <p className="text-[11px] text-gray-400">
          Setelah panitia menyetujui verifikasi manual pada sistem KPU, hak suara Anda akan tercatat sah.
        </p>

      </div>
    </div>
  );
}