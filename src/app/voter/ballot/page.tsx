// src/app/voter/ballot/page.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchCandidates, Candidate } from '@/lib/api';

// Fallback data jika backend sedang offline saat pengembangan UI
const MOCK_CANDIDATES: Candidate[] = [
  {
    candidate_id: 1,
    election_type: 'Ketua Himpunan',
    candidate_name: 'Raka Pratama & Sinta Maharani',
    vision_mission:
      'VISI:\nMewujudkan Himpunan Mahasiswa yang inklusif, inovatif, dan berdampak nyata bagi pengembangan akademik maupun karier digital mahasiswa.\n\nMISI:\n1. Mempercepat digitalisasi layanan administrasi dan aspirasi mahasiswa.\n2. Menghadirkan inkubator riset, proyek teknologi, dan persiapan karier industri.\n3. Memperluas kolaborasi lintas himpunan serta transparansi anggaran organisasi.',
    photo_url: null,
  },
  {
    candidate_id: 2,
    election_type: 'Ketua Himpunan',
    candidate_name: 'Naufal Hakim & Alya Putri',
    vision_mission:
      'VISI:\nMembangun ekosistem organisasi yang kolaboratif, adaptif, dan berorientasi pada kesejahteraan seluruh anggota.\n\nMISI:\n1. Mengoptimalkan ruang diskusi terbuka dan pendampingan akademik tiap angkatan.\n2. Mendorong kompetisi minat bakat serta pelatihan kepemimpinan berkelanjutan.\n3. Menguatkan jejaring alumni untuk membuka peluang magang dan beasiswa.',
    photo_url: null,
  },
];

export default function BallotPage() {
  const router = useRouter();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeDetail, setActiveDetail] = useState<Candidate | null>(null);

  useEffect(() => {
    async function loadCandidates() {
      try {
        const data = await fetchCandidates();
        setCandidates(data.length > 0 ? data : MOCK_CANDIDATES);
      } catch {
        // Gunakan mock data jika backend belum dijalankan
        setCandidates(MOCK_CANDIDATES);
      } finally {
        setIsLoading(false);
      }
    }
    loadCandidates();
  }, []);

  const handleSelectCandidate = (candidate: Candidate) => {
    sessionStorage.setItem('populi_selected_candidate', JSON.stringify(candidate));
    router.push('/voter/confirm');
  };

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex items-center justify-center">
        <p className="text-sm text-gray-400 animate-pulse">Memuat surat suara kandidat...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white px-4 md:px-8 py-10 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header Surat Suara */}
        <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
              Surat Suara Digital
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
              Pilih Kandidat Ketua HMTD
            </h1>
            <p className="text-xs md:text-sm text-gray-400">
              Tinjau visi & misi setiap kandidat terlebih dahulu sebelum menentukan pilihan Anda.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-2xl bg-[#09090b] border border-[#27272a] text-xs text-gray-300">
            Status: <span className="text-emerald-400 font-semibold">Wajah Terdaftar ✓</span>
          </div>
        </div>

        {/* Tampilan Detail Visi & Misi (Layar 15-16 Figma) */}
        {activeDetail ? (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl space-y-6">
            <button
              onClick={() => setActiveDetail(null)}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-2 transition-colors"
            >
              <span>←</span>
              <span>Kembali ke daftar kandidat</span>
            </button>

            <div className="flex flex-col md:flex-row gap-6 items-start border-b border-[#27272a] pb-6">
              <div className="w-24 h-24 rounded-2xl bg-[#27272a] border border-[#3f3f46] flex items-center justify-center text-3xl font-extrabold text-white shrink-0 overflow-hidden">
                {activeDetail.photo_url ? (
                  <img
                    src={activeDetail.photo_url}
                    alt={activeDetail.candidate_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>0{activeDetail.candidate_id}</span>
                )}
              </div>

              <div className="space-y-2">
                <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-[11px] font-bold text-gray-300">
                  Nomor Urut 0{activeDetail.candidate_id} • {activeDetail.election_type}
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                  {activeDetail.candidate_name}
                </h2>
              </div>
            </div>

            <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-6 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Visi & Misi Kandidat
              </h3>
              <p className="text-sm text-gray-200 whitespace-pre-line leading-relaxed">
                {activeDetail.vision_mission || 'Informasi visi dan misi belum tersedia.'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => setActiveDetail(null)}
                className="flex-1 py-3.5 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-sm transition-all"
              >
                Lihat Kandidat Lain
              </button>
              <button
                onClick={() => handleSelectCandidate(activeDetail)}
                className="flex-1 py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2"
              >
                <span>Pilih kandidat ini</span>
                <span>➔</span>
              </button>
            </div>
          </div>
        ) : (
          /* Grid Daftar Kandidat (Layar 13-14 Figma) */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {candidates.map((candidate) => (
              <div
                key={candidate.candidate_id}
                className="bg-[#18181b] border border-[#27272a] hover:border-[#3f3f46] rounded-3xl p-6 flex flex-col justify-between space-y-6 transition-all shadow-xl"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#27272a] text-xs font-bold text-white">
                      Kandidat 0{candidate.candidate_id}
                    </span>
                    <span className="text-xs text-gray-400">{candidate.election_type}</span>
                  </div>

                  <div className="w-full h-48 rounded-2xl bg-[#09090b] border border-[#27272a] flex items-center justify-center overflow-hidden">
                    {candidate.photo_url ? (
                      <img
                        src={candidate.photo_url}
                        alt={candidate.candidate_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center space-y-1">
                        <div className="text-4xl font-black text-gray-600">
                          0{candidate.candidate_id}
                        </div>
                        <p className="text-[11px] text-gray-500">Foto Kandidat</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-white">{candidate.candidate_name}</h2>
                    <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                      {candidate.vision_mission}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveDetail(candidate)}
                  className="w-full py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-xs transition-all flex items-center justify-center gap-2"
                >
                  <span>Lihat Visi & Misi</span>
                  <span>➔</span>
                </button>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}