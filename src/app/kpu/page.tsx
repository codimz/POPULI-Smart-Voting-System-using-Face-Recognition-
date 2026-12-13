'use client';

import React, { useState } from 'react';

type KpuTab = 'dashboard' | 'dpt' | 'kandidat' | 'verifikasi' | 'hasil';

interface VoterDpt {
  nim: string;
  nama: string;
  prodi: string;
  angkatan: string;
  status: 'Belum Memilih' | 'Sudah Memilih' | 'Terkunci';
  lockReason?: string;
}

interface CandidateItem {
  id: string;
  noUrut: number;
  ketua: string;
  wakil: string;
  visi: string;
  misi: string;
  suara: number;
}

const INITIAL_DPT: VoterDpt[] = [
  { nim: '231011900', nama: 'Ahmad Fauzan', prodi: 'Teknik Informatika', angkatan: '2023', status: 'Belum Memilih' },
  { nim: '231011901', nama: 'Siti Nurhaliza', prodi: 'Teknik Informatika', angkatan: '2023', status: 'Sudah Memilih' },
  { nim: '231011902', nama: 'Budi Santoso', prodi: 'Sistem Informasi', angkatan: '2023', status: 'Terkunci', lockReason: 'Gagal verifikasi wajah 3x (pencahayaan minim)' },
  { nim: '241011014', nama: 'Nadia Putri', prodi: 'Teknik Informatika', angkatan: '2024', status: 'Sudah Memilih' },
  { nim: '241011028', nama: 'Rizky Pratama', prodi: 'Sistem Informasi', angkatan: '2024', status: 'Terkunci', lockReason: 'Liveness check gagal (kacamata memantul)' },
];

const INITIAL_CANDIDATES: CandidateItem[] = [
  {
    id: 'paslon-1',
    noUrut: 1,
    ketua: 'Muhammad Raffi Akbar',
    wakil: 'Alya Zahra Maharani',
    visi: 'Mewujudkan HMTD yang adaptif, kolaboratif, dan berbasis inovasi teknologi.',
    misi: '1. Digitalisasi layanan aspirasi mahasiswa. 2. Inkubasi riset dan kompetisi teknologi.',
    suara: 142,
  },
  {
    id: 'paslon-2',
    noUrut: 2,
    ketua: 'Dimas Arya Nugraha',
    wakil: 'Clarissa Putria',
    visi: 'Sinergi himpunan yang inklusif, transparan, dan berdaya saing tinggi.',
    misi: '1. Transparansi anggaran terbuka. 2. Penguatan jejaring alumni dan industri.',
    suara: 118,
  },
];

export default function KpuDashboardPage() {
  const [activeTab, setActiveTab] = useState<KpuTab>('dashboard');
  const [electionTitle, setElectionTitle] = useState('PEMIRA Ketua & Wakil Ketua HMTD 2026');
  const [electionStatus, setElectionStatus] = useState<'BERLANGSUNG' | 'DITUTUP' | 'PERSIAPAN'>('BERLANGSUNG');
  const [publishResult, setPublishResult] = useState<boolean>(true);

  const [dptList, setDptList] = useState<VoterDpt[]>(INITIAL_DPT);
  const [searchDpt, setSearchDpt] = useState('');
  const [importFeedback, setImportFeedback] = useState('');

  const [candidates, setCandidates] = useState<CandidateItem[]>(INITIAL_CANDIDATES);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [candForm, setCandForm] = useState({ noUrut: 3, ketua: '', wakil: '', visi: '', misi: '' });

  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // Statistik
  const totalDpt = dptList.length + 315; // Simulasi populasi kampus + sampel tabel
  const sudahMemilih = dptList.filter((d) => d.status === 'Sudah Memilih').length + 258;
  const terkunciList = dptList.filter((d) => d.status === 'Terkunci');
  const totalSuaraMasuk = candidates.reduce((acc, c) => acc + c.suara, 0);
  const partisipasiPersen = ((sudahMemilih / totalDpt) * 100).toFixed(1);

  // Download Template CSV DPT
  const handleDownloadTemplateDpt = () => {
    const csv = [
      'NIM,Nama_Lengkap,Program_Studi,Angkatan',
      '231011905,Dewi Lestari,Teknik Informatika,2023',
      '241011099,Fajar Nugroho,Sistem Informasi,2024',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Template-Import-DPT-POPULI.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Upload & Parse CSV DPT
  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result || '');
      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length <= 1) {
        setImportFeedback('File CSV kosong atau hanya berisi header.');
        return;
      }

      const imported: VoterDpt[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim());
        if (cols[0] && cols[1]) {
          imported.push({
            nim: cols[0],
            nama: cols[1],
            prodi: cols[2] || 'Teknik Informatika',
            angkatan: cols[3] || '2024',
            status: 'Belum Memilih',
          });
        }
      }

      if (imported.length > 0) {
        setDptList((prev) => [...imported, ...prev]);
        setImportFeedback(`Berhasil mengimpor ${imported.length} data pemilih baru dari ${file.name}.`);
        showToast(`${imported.length} pemilih DPT ditambahkan.`);
      } else {
        setImportFeedback('Format kolom CSV tidak valid. Gunakan format: NIM,Nama_Lengkap,Program_Studi,Angkatan');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Tambah / Simpan Kandidat
  const handleSaveCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!candForm.ketua.trim() || !candForm.wakil.trim()) return;

    if (editingId) {
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? {
                ...c,
                noUrut: Number(candForm.noUrut),
                ketua: candForm.ketua,
                wakil: candForm.wakil,
                visi: candForm.visi,
                misi: candForm.misi,
              }
            : c
        )
      );
      setEditingId(null);
      showToast('Data kandidat berhasil diperbarui.');
    } else {
      const newCand: CandidateItem = {
        id: `paslon-${Date.now()}`,
        noUrut: Number(candForm.noUrut),
        ketua: candForm.ketua,
        wakil: candForm.wakil,
        visi: candForm.visi || 'Visi kandidat belum diisi.',
        misi: candForm.misi || 'Misi kandidat belum diisi.',
        suara: 0,
      };
      setCandidates((prev) => [...prev, newCand].sort((a, b) => a.noUrut - b.noUrut));
      showToast('Pasangan kandidat baru berhasil ditambahkan.');
    }

    setCandForm({ noUrut: candidates.length + 2, ketua: '', wakil: '', visi: '', misi: '' });
  };

  const handleEditCandidate = (c: CandidateItem) => {
    setEditingId(c.id);
    setCandForm({
      noUrut: c.noUrut,
      ketua: c.ketua,
      wakil: c.wakil,
      visi: c.visi,
      misi: c.misi,
    });
  };

  const handleDeleteCandidate = (id: string) => {
    setCandidates((prev) => prev.filter((c) => c.id !== id));
    showToast('Kandidat dihapus dari daftar.');
  };

  // Verifikasi Manual Pemilih Terkunci
  const handleApproveManual = (nim: string) => {
    setDptList((prev) =>
      prev.map((d) =>
        d.nim === nim ? { ...d, status: 'Belum Memilih', lockReason: undefined } : d
      )
    );
    showToast(`Akses manual untuk NIM ${nim} disetujui. Pemilih dapat melanjutkan ke bilik suara.`);
  };

  // Ekspor CSV Rekap Data
  const handleExportCsv = () => {
    const rows = [
      ['No_Urut', 'Calon_Ketua', 'Calon_Wakil', 'Jumlah_Suara', 'Persentase'],
      ...candidates.map((c) => [
        c.noUrut,
        `"${c.ketua}"`,
        `"${c.wakil}"`,
        c.suara,
        totalSuaraMasuk > 0 ? `${((c.suara / totalSuaraMasuk) * 100).toFixed(2)}%` : '0%',
      ]),
      [],
      ['Total_DPT', totalDpt],
      ['Total_Suara_Sah', totalSuaraMasuk],
      ['Tingkat_Partisipasi', `${partisipasiPersen}%`],
    ];
    const csvContent = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rekap-Suara-POPULI-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File CSV rekapitulasi suara berhasil diunduh.');
  };

  // Ekspor Berita Acara PDF Siap Cetak (Tanda Tangan Basah & Materai)
  const handlePrintBeritaAcaraPdf = () => {
    const tanggal = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const candidateRows = candidates
      .map(
        (c) => `
        <tr>
          <td style="text-align:center;font-weight:bold;">0${c.noUrut}</td>
          <td>${c.ketua} &amp; ${c.wakil}</td>
          <td style="text-align:center;font-weight:bold;">${c.suara} Suara</td>
          <td style="text-align:center;">${
            totalSuaraMasuk > 0 ? ((c.suara / totalSuaraMasuk) * 100).toFixed(2) : '0.00'
          }%</td>
        </tr>`
      )
      .join('');

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Berita Acara Rekapitulasi Suara - POPULI</title>
        <style>
          body { font-family: 'Times New Roman', serif; padding: 40px; color: #111; line-height: 1.5; }
          .kop { text-align: center; border-bottom: 3px double #000; padding-bottom: 12px; margin-bottom: 24px; }
          .kop h2 { margin: 0; font-size: 18px; text-transform: uppercase; }
          .kop p { margin: 4px 0 0; font-size: 13px; }
          h3 { text-align: center; text-decoration: underline; margin-bottom: 20px; font-size: 16px; }
          table { width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 14px; }
          th, td { border: 1px solid #000; padding: 8px 10px; }
          th { background: #f2f2f2; }
          .ttd-grid { display: flex; justify-content: space-between; margin-top: 48px; text-align: center; font-size: 14px; }
          .ttd-box { width: 42%; }
          .materai { border: 1px dashed #666; width: 95px; height: 55px; margin: 14px auto; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #555; }
          @media print { body { padding: 15px; } }
        </style>
      </head>
      <body>
        <div class="kop">
          <h2>KOMISI PEMILIHAN UMUM MAHASISWA (KPU)</h2>
          <p>Sistem Pemilihan Elektronik Terverifikasi Biometrik — POPULI Smart Voting System</p>
        </div>

        <h3>BERITA ACARA REKAPITULASI HASIL PENGHITUNGAN SUARA</h3>

        <p>Pada hari ini, <strong>${tanggal}</strong>, telah dilaksanakan pemungutan dan penghitungan suara elektronik untuk kegiatan <strong>${electionTitle}</strong> dengan rincian data partisipasi sebagai berikut:</p>

        <table>
          <tr><td>Jumlah Pemilih Terdaftar (DPT)</td><td><strong>${totalDpt} Pemilih</strong></td></tr>
          <tr><td>Jumlah Pengguna Hak Pilih (Suara Sah)</td><td><strong>${totalSuaraMasuk} Suara (${partisipasiPersen}%)</strong></td></tr>
          <tr><td>Status Kotak Suara Digital</td><td><strong>TERSEGEL &amp; TERVERIFIKASI SHA-256</strong></td></tr>
        </table>

        <p>Adapun perolehan suara sah masing-masing pasangan calon adalah sebagai berikut:</p>

        <table>
          <thead>
            <tr>
              <th style="width:80px;">No. Urut</th>
              <th>Nama Pasangan Calon</th>
              <th style="width:140px;">Perolehan Suara</th>
              <th style="width:120px;">Persentase</th>
            </tr>
          </thead>
          <tbody>
            ${candidateRows}
          </tbody>
        </table>

        <p>Demikian Berita Acara ini dibuat dengan sebenar-benarnya untuk dipergunakan sebagaimana mestinya.</p>

        <div class="ttd-grid">
          <div class="ttd-box">
            <p>Mengetahui,<br/><strong>Saksi Pemilihan</strong></p>
            <div style="height:82px;"></div>
            <p>( ........................................... )<br/>NIM. .....................................</p>
          </div>
          <div class="ttd-box">
            <p>Ditetapkan oleh,<br/><strong>Ketua Komisi Pemilihan Umum</strong></p>
            <div class="materai">Materai<br/>Rp10.000</div>
            <p>( ........................................... )<br/>NIM. .....................................</p>
          </div>
        </div>
        <script>window.onload = function() { window.print(); };</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredDpt = dptList.filter(
    (d) =>
      d.nim.toLowerCase().includes(searchDpt.toLowerCase()) ||
      d.nama.toLowerCase().includes(searchDpt.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white px-4 md:px-8 py-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Toast Notifikasi */}
        {toastMsg && (
          <div className="fixed bottom-6 right-6 z-50 bg-emerald-950 border border-emerald-600 text-emerald-200 px-4 py-3 rounded-2xl shadow-2xl text-xs font-medium flex items-center gap-2">
            <span>✓</span>
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Header Kontrol Pemilihan */}
        <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                KPU CONTROL CENTER
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  electionStatus === 'BERLANGSUNG'
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                    : 'bg-red-500/10 text-red-400 border border-red-500/30'
                }`}
              >
                Status: {electionStatus}
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white mt-2">{electionTitle}</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Kelola DPT, kandidat, validasi pemilih terkunci, dan berita acara resmi pemilihan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {electionStatus !== 'BERLANGSUNG' ? (
              <button
                onClick={() => {
                  setElectionStatus('BERLANGSUNG');
                  showToast('Pemilihan resmi DIBUKA untuk pemilih.');
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold text-xs transition-colors"
              >
                ▶ Buka Pemilihan
              </button>
            ) : (
              <button
                onClick={() => {
                  setElectionStatus('DITUTUP');
                  showToast('Pemilihan resmi DITUTUP. Bilik suara dikunci.');
                }}
                className="px-4 py-2.5 rounded-xl bg-red-500/90 hover:bg-red-500 text-white font-bold text-xs transition-colors"
              >
                ⏹ Tutup Pemilihan
              </button>
            )}

            <button
              onClick={handleExportCsv}
              className="px-4 py-2.5 rounded-xl bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold text-xs border border-[#3f3f46] transition-colors"
            >
              📊 Ekspor CSV
            </button>

            <button
              onClick={handlePrintBeritaAcaraPdf}
              className="px-4 py-2.5 rounded-xl bg-gray-200 hover:bg-white text-gray-950 font-bold text-xs transition-colors"
            >
              🖨️ Cetak Berita Acara (PDF)
            </button>
          </div>
        </div>

        {/* Navigasi Tab Fitur KPU */}
        <div className="flex flex-wrap gap-2 bg-[#18181b] border border-[#27272a] p-1.5 rounded-2xl">
          {[
            { id: 'dashboard', label: '1. Dashboard & Pengaturan' },
            { id: 'dpt', label: `2. Import & Data DPT (${dptList.length})` },
            { id: 'kandidat', label: `3. Kelola Kandidat (${candidates.length})` },
            { id: 'verifikasi', label: `4. Verifikasi Manual (${terkunciList.length})` },
            { id: 'hasil', label: '5. Monitoring & Hasil Suara' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as KpuTab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeTab === tab.id
                  ? 'bg-gray-200 text-gray-950 shadow'
                  : 'text-gray-400 hover:text-white hover:bg-[#27272a]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: DASHBOARD RINGKASAN */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
                <p className="text-xs text-gray-400">Total Pemilih Tetap (DPT)</p>
                <p className="text-3xl font-extrabold text-white mt-2">{totalDpt}</p>
                <p className="text-[11px] text-gray-500 mt-1">Mahasiswa aktif tervalidasi</p>
              </div>
              <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
                <p className="text-xs text-gray-400">Suara Masuk Sah</p>
                <p className="text-3xl font-extrabold text-emerald-400 mt-2">{totalSuaraMasuk}</p>
                <p className="text-[11px] text-gray-500 mt-1">Terenkripsi & terverifikasi biometrik</p>
              </div>
              <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
                <p className="text-xs text-gray-400">Tingkat Partisipasi</p>
                <p className="text-3xl font-extrabold text-sky-400 mt-2">{partisipasiPersen}%</p>
                <p className="text-[11px] text-gray-500 mt-1">Target kuorum minimal 50%</p>
              </div>
              <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
                <p className="text-xs text-gray-400">Antrean Verifikasi Manual</p>
                <p className="text-3xl font-extrabold text-amber-400 mt-2">{terkunciList.length}</p>
                <p className="text-[11px] text-gray-500 mt-1">Pemilih terkunci butuh tinjauan</p>
              </div>
            </div>

            <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Konfigurasi Penyelenggaraan Pemilihan</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-gray-400">Judul / Nama Pemilihan</label>
                  <input
                    type="text"
                    value={electionTitle}
                    onChange={(e) => setElectionTitle(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs text-gray-400">Visibilitas Live Count untuk Saksi & Publik</label>
                  <div className="flex items-center justify-between px-4 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl">
                    <span className="text-xs text-gray-300">
                      {publishResult ? 'Ditampilkan Real-Time' : 'Disembunyikan hingga pemilihan ditutup'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setPublishResult(!publishResult);
                        showToast('Pengaturan publikasi hasil diperbarui.');
                      }}
                      className="px-3 py-1 rounded-lg bg-[#27272a] hover:bg-[#3f3f46] text-xs font-semibold text-white"
                    >
                      Ubah
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: IMPORT DPT */}
        {activeTab === 'dpt' && (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#27272a] pb-5">
              <div>
                <h2 className="text-lg font-bold text-white">Import & Manajemen Daftar Pemilih Tetap (DPT)</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Unggah file CSV berisi data mahasiswa yang berhak memilih (NIM, Nama_Lengkap, Program_Studi, Angkatan).
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <button
                  onClick={handleDownloadTemplateDpt}
                  className="px-4 py-2.5 rounded-xl bg-[#27272a] hover:bg-[#3f3f46] text-xs font-semibold text-gray-200 border border-[#3f3f46]"
                >
                  ⬇️ Unduh Template CSV
                </button>
                <label className="px-4 py-2.5 rounded-xl bg-gray-200 hover:bg-white text-gray-950 text-xs font-bold cursor-pointer">
                  📤 Unggah File CSV DPT
                  <input type="file" accept=".csv" onChange={handleImportCsv} className="hidden" />
                </label>
              </div>
            </div>

            {importFeedback && (
              <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-700 text-xs text-emerald-300">
                {importFeedback}
              </div>
            )}

            <div className="flex justify-between items-center gap-4">
              <input
                type="text"
                placeholder="Cari NIM atau nama pemilih..."
                value={searchDpt}
                onChange={(e) => setSearchDpt(e.target.value)}
                className="w-full max-w-sm px-4 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
              />
              <span className="text-xs text-gray-400">Menampilkan {filteredDpt.length} sampel DPT</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#27272a] text-gray-400">
                    <th className="py-3 px-4">NIM</th>
                    <th className="py-3 px-4">Nama Lengkap</th>
                    <th className="py-3 px-4">Program Studi</th>
                    <th className="py-3 px-4">Angkatan</th>
                    <th className="py-3 px-4">Status Hak Pilih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272a]">
                  {filteredDpt.map((item) => (
                    <tr key={item.nim} className="hover:bg-[#09090b]/50">
                      <td className="py-3 px-4 font-mono text-gray-200">{item.nim}</td>
                      <td className="py-3 px-4 font-medium text-white">{item.nama}</td>
                      <td className="py-3 px-4 text-gray-400">{item.prodi}</td>
                      <td className="py-3 px-4 text-gray-400">{item.angkatan}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            item.status === 'Sudah Memilih'
                              ? 'bg-emerald-500/10 text-emerald-400'
                              : item.status === 'Terkunci'
                              ? 'bg-red-500/10 text-red-400'
                              : 'bg-gray-500/10 text-gray-300'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: KELOLA PEMILIHAN & KANDIDAT */}
        {activeTab === 'kandidat' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Tambah / Edit Kandidat */}
            <form
              onSubmit={handleSaveCandidate}
              className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-white">
                {editingId ? 'Edit Pasangan Calon' : 'Tambah Pasangan Calon'}
              </h2>
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Nomor Urut</label>
                <input
                  type="number"
                  min={1}
                  value={candForm.noUrut}
                  onChange={(e) => setCandForm({ ...candForm, noUrut: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Nama Calon Ketua</label>
                <input
                  type="text"
                  placeholder="Nama lengkap ketua"
                  value={candForm.ketua}
                  onChange={(e) => setCandForm({ ...candForm, ketua: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Nama Calon Wakil Ketua</label>
                <input
                  type="text"
                  placeholder="Nama lengkap wakil"
                  value={candForm.wakil}
                  onChange={(e) => setCandForm({ ...candForm, wakil: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Visi</label>
                <textarea
                  rows={2}
                  placeholder="Visi pasangan calon..."
                  value={candForm.visi}
                  onChange={(e) => setCandForm({ ...candForm, visi: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Misi</label>
                <textarea
                  rows={3}
                  placeholder="Misi pasangan calon..."
                  value={candForm.misi}
                  onChange={(e) => setCandForm({ ...candForm, misi: e.target.value })}
                  className="w-full px-3.5 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-gray-200 hover:bg-white text-gray-950 font-bold rounded-xl text-xs"
                >
                  {editingId ? 'Simpan Perubahan' : '+ Tambah Kandidat'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setCandForm({ noUrut: candidates.length + 1, ketua: '', wakil: '', visi: '', misi: '' });
                    }}
                    className="px-3 py-2.5 bg-[#27272a] text-gray-300 rounded-xl text-xs"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>

            {/* Daftar Kandidat Terdaftar */}
            <div className="lg:col-span-2 space-y-4">
              {candidates.map((c) => (
                <div
                  key={c.id}
                  className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 flex flex-col md:flex-row justify-between gap-4"
                >
                  <div className="space-y-2">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-xs font-bold text-white">
                      Paslon Nomor Urut 0{c.noUrut}
                    </span>
                    <h3 className="text-lg font-extrabold text-white">
                      {c.ketua} &amp; {c.wakil}
                    </h3>
                    <p className="text-xs text-gray-300">
                      <strong className="text-gray-400">Visi:</strong> {c.visi}
                    </p>
                    <p className="text-xs text-gray-400">
                      <strong>Misi:</strong> {c.misi}
                    </p>
                  </div>
                  <div className="flex md:flex-col justify-end gap-2 shrink-0">
                    <button
                      onClick={() => handleEditCandidate(c)}
                      className="px-4 py-2 rounded-xl bg-[#27272a] hover:bg-[#3f3f46] text-xs font-semibold text-white"
                    >
                      ✏️ Ubah
                    </button>
                    <button
                      onClick={() => handleDeleteCandidate(c.id)}
                      className="px-4 py-2 rounded-xl bg-red-950/60 hover:bg-red-900/70 border border-red-800/50 text-xs font-semibold text-red-200"
                    >
                      🗑️ Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: VERIFIKASI MANUAL PEMILIH TERKUNCI */}
        {activeTab === 'verifikasi' && (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-white">Verifikasi Manual Pemilih Terkunci</h2>
              <p className="text-xs text-gray-400 mt-1">
                Pemilih yang gagal verifikasi biometrik 3 kali akan otomatis terkunci. Cocokkan KTM fisik pemilih di posko sebelum membuka kunci bilik suara.
              </p>
            </div>

            {terkunciList.length === 0 ? (
              <div className="p-8 text-center bg-[#09090b] border border-[#27272a] rounded-2xl text-xs text-gray-400">
                Tidak ada pemilih yang berstatus terkunci saat ini.
              </div>
            ) : (
              <div className="space-y-3">
                {terkunciList.map((voter) => (
                  <div
                    key={voter.nim}
                    className="p-4 bg-[#09090b] border border-[#27272a] rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-amber-400">{voter.nim}</span>
                        <span className="text-sm font-bold text-white">{voter.nama}</span>
                        <span className="text-xs text-gray-400">({voter.prodi})</span>
                      </div>
                      <p className="text-xs text-red-300">Alasan Terkunci: {voter.lockReason}</p>
                    </div>
                    <button
                      onClick={() => handleApproveManual(voter.nim)}
                      className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold text-xs shrink-0"
                    >
                      ✓ Validasi KTM &amp; Buka Kunci Bilik
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: MONITORING PARTISIPASI & HASIL SUARA */}
        {activeTab === 'hasil' && (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Rekapitulasi Perolehan Suara Real-Time</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Total {totalSuaraMasuk} suara sah dari {totalDpt} pemilih terdaftar ({partisipasiPersen}%).
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleExportCsv}
                  className="px-4 py-2 rounded-xl bg-[#27272a] hover:bg-[#3f3f46] text-xs font-semibold text-white"
                >
                  Unduh CSV
                </button>
                <button
                  onClick={handlePrintBeritaAcaraPdf}
                  className="px-4 py-2 rounded-xl bg-gray-200 hover:bg-white text-gray-950 text-xs font-bold"
                >
                  Cetak Berita Acara PDF
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {candidates.map((c) => {
                const pct = totalSuaraMasuk > 0 ? ((c.suara / totalSuaraMasuk) * 100).toFixed(1) : '0.0';
                return (
                  <div key={c.id} className="p-5 bg-[#09090b] border border-[#27272a] rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-xs font-bold text-gray-400">Nomor Urut 0{c.noUrut}</span>
                        <h3 className="text-base font-bold text-white">
                          {c.ketua} &amp; {c.wakil}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-extrabold text-white">{c.suara} Suara</p>
                        <p className="text-xs font-bold text-emerald-400">{pct}%</p>
                      </div>
                    </div>
                    <div className="w-full h-3 bg-[#18181b] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-emerald-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}