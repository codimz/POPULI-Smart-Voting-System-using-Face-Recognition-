// src/app/saksi/page.tsx
'use client';

import React, { useState } from 'react';

type SaksiTab = 'monitoring' | 'receipt' | 'audit';

interface ReceiptRecord {
  receiptHash: string;
  timestamp: string;
  blockIndex: number;
  status: 'TERVERIFIKASI SAH';
}

interface AuditEntry {
  id: string;
  waktu: string;
  aktor: string;
  role: 'KPU' | 'SISTEM' | 'PEMILIH' | 'SUPER_ADMIN';
  aksi: string;
  detail: string;
}

const VALID_RECEIPTS: ReceiptRecord[] = [
  {
    receiptHash: 'RCP-9F8A2C4E-71B0-4D3A-8E12-55C901A4B2E1',
    timestamp: '13 Des 2026, 09:14:22 WIB',
    blockIndex: 101,
    status: 'TERVERIFIKASI SAH',
  },
  {
    receiptHash: 'RCP-3B7D1E90-24A8-49C1-9F05-88D120C7E4A9',
    timestamp: '13 Des 2026, 09:28:05 WIB',
    blockIndex: 102,
    status: 'TERVERIFIKASI SAH',
  },
  {
    receiptHash: 'RCP-7E2C9A11-63F4-4B82-A190-33E450F8D1C2',
    timestamp: '13 Des 2026, 10:02:49 WIB',
    blockIndex: 103,
    status: 'TERVERIFIKASI SAH',
  },
];

const AUDIT_LOGS: AuditEntry[] = [
  {
    id: 'LOG-006',
    waktu: '13 Des 2026, 10:18:10 WIB',
    aktor: 'Ketua KPU HMTD',
    role: 'KPU',
    aksi: 'MANUAL_UNLOCK_APPROVED',
    detail: 'Membuka kunci bilik suara untuk NIM 231011902 setelah verifikasi KTM fisik.',
  },
  {
    id: 'LOG-005',
    waktu: '13 Des 2026, 10:02:49 WIB',
    aktor: 'Anonim (Token Terenkripsi)',
    role: 'PEMILIH',
    aksi: 'VOTE_CAST_VERIFIED',
    detail: 'Suara sah dicatat ke kotak suara digital (Receipt: RCP-7E2C9A11...).',
  },
  {
    id: 'LOG-004',
    waktu: '13 Des 2026, 09:42:15 WIB',
    aktor: 'Biometric Engine',
    role: 'SISTEM',
    aksi: 'BIOMETRIC_LOCKOUT',
    detail: 'Akun NIM 231011902 dikunci otomatis setelah 3x percobaan wajah gagal.',
  },
  {
    id: 'LOG-003',
    waktu: '13 Des 2026, 08:00:00 WIB',
    aktor: 'Ketua KPU HMTD',
    role: 'KPU',
    aksi: 'ELECTION_OPENED',
    detail: 'Status pemilihan diubah menjadi BERLANGSUNG dan kotak suara diinisialisasi.',
  },
  {
    id: 'LOG-002',
    waktu: '12 Des 2026, 21:30:12 WIB',
    aktor: 'Ketua KPU HMTD',
    role: 'KPU',
    aksi: 'DPT_IMPORTED',
    detail: 'Mengimpor 320 data pemilih tetap (DPT) ke dalam database pemilihan.',
  },
  {
    id: 'LOG-001',
    waktu: '12 Des 2026, 19:05:40 WIB',
    aktor: 'Super Admin Sistem',
    role: 'SUPER_ADMIN',
    aksi: 'ROLE_PROVISIONED',
    detail: 'Mendaftarkan akun Saksi Independen 01 dan Ketua KPU HMTD.',
  },
];

export default function SaksiDashboardPage() {
  const [activeTab, setActiveTab] = useState<SaksiTab>('monitoring');
  const [receiptQuery, setReceiptQuery] = useState('');
  const [checkedResult, setCheckedResult] = useState<'IDLE' | 'FOUND' | 'NOT_FOUND'>('IDLE');
  const [matchedReceipt, setMatchedReceipt] = useState<ReceiptRecord | null>(null);
  const [auditFilter, setAuditFilter] = useState('');

  const candidates = [
    { noUrut: 1, ketua: 'Muhammad Raffi Akbar', wakil: 'Alya Zahra Maharani', suara: 142 },
    { noUrut: 2, ketua: 'Dimas Arya Nugraha', wakil: 'Clarissa Putria', suara: 118 },
  ];

  const totalDpt = 320;
  const totalSuara = candidates.reduce((sum, c) => sum + c.suara, 0);
  const partisipasi = ((totalSuara / totalDpt) * 100).toFixed(1);

  const handleCheckReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = receiptQuery.trim().toUpperCase();
    if (!cleaned) return;

    const found = VALID_RECEIPTS.find((r) => r.receiptHash === cleaned);
    if (found) {
      setMatchedReceipt(found);
      setCheckedResult('FOUND');
    } else {
      setMatchedReceipt(null);
      setCheckedResult('NOT_FOUND');
    }
  };

  const filteredLogs = AUDIT_LOGS.filter(
    (log) =>
      log.aksi.toLowerCase().includes(auditFilter.toLowerCase()) ||
      log.detail.toLowerCase().includes(auditFilter.toLowerCase()) ||
      log.aktor.toLowerCase().includes(auditFilter.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white px-4 md:px-8 py-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Banner Header Saksi (Read-Only) */}
        <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/30">
                MODE SAKSI (READ-ONLY)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Integritas Hash: VALID
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-extrabold text-white mt-2">
              Dashboard Pengawasan &amp; Verifikasi Saksi Pemilihan
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Pantau partisipasi pemilih, perolehan suara sah, keaslian bukti suara (Vote Receipt), dan jejak audit sistem secara transparan.
            </p>
          </div>

          <div className="bg-[#09090b] border border-[#27272a] rounded-2xl px-4 py-3 text-xs space-y-1">
            <p className="text-gray-400">Checksum Kotak Suara (SHA-256)</p>
            <p className="font-mono text-emerald-400 font-semibold">8f4d9c12...e70b3a91 (Tersegel)</p>
          </div>
        </div>

        {/* Kartu Statistik Ringkas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Total Pemilih Tetap (DPT)</p>
            <p className="text-3xl font-extrabold text-white mt-2">{totalDpt}</p>
            <p className="text-[11px] text-gray-500 mt-1">Terkunci sejak penetapan DPT</p>
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Total Suara Sah Tercatat</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-2">{totalSuara}</p>
            <p className="text-[11px] text-gray-500 mt-1">100% cocok dengan jumlah receipt</p>
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Partisipasi Pemilih</p>
            <p className="text-3xl font-extrabold text-sky-400 mt-2">{partisipasi}%</p>
            <p className="text-[11px] text-gray-500 mt-1">Sisa hak pilih belum digunakan: {totalDpt - totalSuara}</p>
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Anomali / Manipulasi Data</p>
            <p className="text-3xl font-extrabold text-emerald-400 mt-2">0</p>
            <p className="text-[11px] text-gray-500 mt-1">Tidak ada perubahan record tidak sah</p>
          </div>
        </div>

        {/* Navigasi Tab Saksi */}
        <div className="flex flex-wrap gap-2 bg-[#18181b] border border-[#27272a] p-1.5 rounded-2xl">
          {[
            { id: 'monitoring', label: '1. Monitoring Partisipasi & Hasil Suara' },
            { id: 'receipt', label: '2. Cek Vote Receipt & Integritas' },
            { id: 'audit', label: '3. Audit Log Sistem' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as SaksiTab)}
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

        {/* TAB 1: MONITORING PARTISIPASI & HASIL SUARA */}
        {activeTab === 'monitoring' && (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white">Perolehan Suara Sementara (Tampilan Pengawas)</h2>
              <p className="text-xs text-gray-400 mt-1">
                Data diperbarui secara otomatis dari kotak suara terenkripsi tanpa menampilkan identitas pemilih.
              </p>
            </div>

            <div className="space-y-4">
              {candidates.map((c) => {
                const pct = totalSuara > 0 ? ((c.suara / totalSuara) * 100).toFixed(1) : '0.0';
                return (
                  <div key={c.noUrut} className="p-5 bg-[#09090b] border border-[#27272a] rounded-2xl space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-xs font-bold text-sky-400">Paslon Nomor Urut 0{c.noUrut}</span>
                        <h3 className="text-base font-bold text-white">
                          {c.ketua} &amp; {c.wakil}
                        </h3>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-extrabold text-white">{c.suara} Suara</p>
                        <p className="text-xs font-bold text-sky-400">{pct}%</p>
                      </div>
                    </div>
                    <div className="w-full h-3 bg-[#18181b] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-sky-400 rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: CEK VOTE RECEIPT & RINGKASAN INTEGRITAS */}
        {activeTab === 'receipt' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-5">
              <div>
                <h2 className="text-lg font-bold text-white">Verifikasi Bukti Suara (Vote Receipt)</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Masukkan kode hash struk suara pemilih untuk memastikan suara tercatat sah di server tanpa membuka pilihan kandidat.
                </p>
              </div>

              <form onSubmit={handleCheckReceipt} className="space-y-3">
                <input
                  type="text"
                  placeholder="Contoh: RCP-9F8A2C4E-71B0-4D3A-8E12-55C901A4B2E1"
                  value={receiptQuery}
                  onChange={(e) => setReceiptQuery(e.target.value)}
                  className="w-full px-4 py-3 bg-[#09090b] border border-[#27272a] rounded-xl text-xs font-mono text-white"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gray-200 hover:bg-white text-gray-950 font-bold rounded-xl text-xs"
                >
                  🔍 Verifikasi Kode Receipt
                </button>
              </form>

              {checkedResult === 'FOUND' && matchedReceipt && (
                <div className="p-4 bg-emerald-950/50 border border-emerald-700 rounded-2xl space-y-1.5 text-xs">
                  <p className="font-bold text-emerald-300">✓ BUKTI SUARA TERCATAT &amp; VALID</p>
                  <p className="text-gray-300 font-mono break-all">Hash: {matchedReceipt.receiptHash}</p>
                  <p className="text-gray-400">Waktu Pencatatan: {matchedReceipt.timestamp}</p>
                  <p className="text-gray-400">Nomor Urut Ledger: #{matchedReceipt.blockIndex}</p>
                  <p className="text-[11px] text-emerald-400 pt-1">
                    * Pilihan kandidat tetap dirahasiakan sesuai prinsip Luber Jurdil.
                  </p>
                </div>
              )}

              {checkedResult === 'NOT_FOUND' && (
                <div className="p-4 bg-red-950/50 border border-red-800 rounded-2xl text-xs text-red-300">
                  ✕ Kode Vote Receipt tidak ditemukan di dalam buku besar kotak suara.
                </div>
              )}

              <div className="pt-2 border-t border-[#27272a] space-y-2">
                <p className="text-[11px] text-gray-400 font-semibold">Contoh kode receipt aktif untuk uji coba:</p>
                <div className="space-y-1">
                  {VALID_RECEIPTS.map((r) => (
                    <button
                      key={r.receiptHash}
                      type="button"
                      onClick={() => setReceiptQuery(r.receiptHash)}
                      className="block text-left font-mono text-[11px] text-sky-400 hover:underline"
                    >
                      {r.receiptHash}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-white">Ringkasan Integritas Kriptografi</h2>
              <div className="space-y-3 text-xs">
                <div className="p-4 bg-[#09090b] border border-[#27272a] rounded-2xl flex justify-between items-center">
                  <span className="text-gray-400">Pemisahan Identitas &amp; Surat Suara (Unlinkability)</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">AKTIF</span>
                </div>
                <div className="p-4 bg-[#09090b] border border-[#27272a] rounded-2xl flex justify-between items-center">
                  <span className="text-gray-400">Keseimbangan Jumlah Pemilih vs Jumlah Suara</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">
                    COCOK ({totalSuara} = {totalSuara})
                  </span>
                </div>
                <div className="p-4 bg-[#09090b] border border-[#27272a] rounded-2xl flex justify-between items-center">
                  <span className="text-gray-400">Proteksi Replay Attack (Single-Use Vote Token)</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">TERVERIFIKASI</span>
                </div>
                <div className="p-4 bg-[#09090b] border border-[#27272a] rounded-2xl flex justify-between items-center">
                  <span className="text-gray-400">Integritas Tabel Audit Log (Append-Only)</span>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 font-bold">UTUH</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AUDIT LOG SISTEM */}
        {activeTab === 'audit' && (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Audit Log Aktivitas Sistem</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Rekam jejak seluruh kejadian penting pemilihan secara kronologis dan tidak dapat diubah.
                </p>
              </div>
              <input
                type="text"
                placeholder="Filter aktivitas atau aktor..."
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value)}
                className="w-full max-w-xs px-4 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#27272a] text-gray-400">
                    <th className="py-3 px-4">ID Log</th>
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Aktor</th>
                    <th className="py-3 px-4">Peran</th>
                    <th className="py-3 px-4">Kode Aksi</th>
                    <th className="py-3 px-4">Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272a]">
                  {filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#09090b]/50">
                      <td className="py-3 px-4 font-mono text-gray-400">{log.id}</td>
                      <td className="py-3 px-4 text-gray-300 whitespace-nowrap">{log.waktu}</td>
                      <td className="py-3 px-4 font-medium text-white">{log.aktor}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded bg-[#27272a] text-[10px] font-bold text-gray-300">
                          {log.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-sky-400">{log.aksi}</td>
                      <td className="py-3 px-4 text-gray-400">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}