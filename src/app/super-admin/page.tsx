// src/app/super-admin/page.tsx
'use client';

import React, { useState } from 'react';

type SuperAdminTab = 'accounts' | 'audit';

interface StaffAccount {
  id: string;
  nama: string;
  email: string;
  role: 'KPU' | 'SAKSI';
  status: 'AKTIF' | 'NONAKTIF';
  dibuatPada: string;
}

interface SystemAuditLog {
  id: string;
  waktu: string;
  aktor: string;
  role: 'SUPER_ADMIN' | 'KPU' | 'SISTEM';
  aksi: string;
  detail: string;
}

const INITIAL_STAFF: StaffAccount[] = [
  {
    id: 'USR-01',
    nama: 'Ketua KPU HMTD',
    email: 'kpu@populi.id',
    role: 'KPU',
    status: 'AKTIF',
    dibuatPada: '10 Des 2026, 09:00 WIB',
  },
  {
    id: 'USR-02',
    nama: 'Divisi Teknis & DPT KPU',
    email: 'teknis.kpu@populi.id',
    role: 'KPU',
    status: 'AKTIF',
    dibuatPada: '10 Des 2026, 09:15 WIB',
  },
  {
    id: 'USR-03',
    nama: 'Saksi Independen 01',
    email: 'saksi@populi.id',
    role: 'SAKSI',
    status: 'AKTIF',
    dibuatPada: '11 Des 2026, 13:20 WIB',
  },
  {
    id: 'USR-04',
    nama: 'Saksi Perwakilan Paslon 01',
    email: 'saksi.paslon1@populi.id',
    role: 'SAKSI',
    status: 'AKTIF',
    dibuatPada: '11 Des 2026, 14:05 WIB',
  },
];

const INITIAL_LOGS: SystemAuditLog[] = [
  {
    id: 'AUD-104',
    waktu: '13 Des 2026, 10:18:10 WIB',
    aktor: 'Ketua KPU HMTD',
    role: 'KPU',
    aksi: 'MANUAL_UNLOCK_APPROVED',
    detail: 'Membuka kunci bilik suara untuk NIM 231011902 setelah verifikasi KTM.',
  },
  {
    id: 'AUD-103',
    waktu: '13 Des 2026, 08:00:00 WIB',
    aktor: 'Ketua KPU HMTD',
    role: 'KPU',
    aksi: 'ELECTION_OPENED',
    detail: 'Status pemilihan diubah menjadi BERLANGSUNG.',
  },
  {
    id: 'AUD-102',
    waktu: '11 Des 2026, 14:05:00 WIB',
    aktor: 'Super Admin Sistem',
    role: 'SUPER_ADMIN',
    aksi: 'STAFF_ACCOUNT_CREATED',
    detail: 'Menambahkan akun saksi.paslon1@populi.id dengan peran SAKSI.',
  },
  {
    id: 'AUD-101',
    waktu: '10 Des 2026, 09:00:00 WIB',
    aktor: 'Super Admin Sistem',
    role: 'SUPER_ADMIN',
    aksi: 'STAFF_ACCOUNT_CREATED',
    detail: 'Menambahkan akun kpu@populi.id dengan peran KPU.',
  },
];

export default function SuperAdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<SuperAdminTab>('accounts');
  const [staffList, setStaffList] = useState<StaffAccount[]>(INITIAL_STAFF);
  const [auditLogs, setAuditLogs] = useState<SystemAuditLog[]>(INITIAL_LOGS);

  const [newAccount, setNewAccount] = useState({
    nama: '',
    email: '',
    role: 'KPU' as 'KPU' | 'SAKSI',
  });
  const [logFilter, setLogFilter] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const appendAudit = (aksi: string, detail: string) => {
    const now = new Date().toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setAuditLogs((prev) => [
      {
        id: `AUD-${101 + prev.length}`,
        waktu: `${now} WIB`,
        aktor: 'Super Admin Sistem',
        role: 'SUPER_ADMIN',
        aksi,
        detail,
      },
      ...prev,
    ]);
  };

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const nama = newAccount.nama.trim();
    const email = newAccount.email.trim().toLowerCase();
    if (!nama || !email) return;

    if (staffList.some((s) => s.email === email)) {
      showToast('Email petugas sudah terdaftar di sistem.');
      return;
    }

    const created: StaffAccount = {
      id: `USR-0${staffList.length + 1}`,
      nama,
      email,
      role: newAccount.role,
      status: 'AKTIF',
      dibuatPada: 'Baru saja',
    };

    setStaffList((prev) => [created, ...prev]);
    appendAudit(
      'STAFF_ACCOUNT_CREATED',
      `Menambahkan akun ${email} (${nama}) dengan peran ${newAccount.role}.`
    );
    setNewAccount({ nama: '', email: '', role: 'KPU' });
    showToast(`Akun ${created.role} untuk ${created.nama} berhasil dibuat.`);
  };

  const handleToggleRole = (id: string) => {
    setStaffList((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        const nextRole = acc.role === 'KPU' ? 'SAKSI' : 'KPU';
        appendAudit(
          'STAFF_ROLE_UPDATED',
          `Mengubah peran akun ${acc.email} dari ${acc.role} menjadi ${nextRole}.`
        );
        showToast(`Peran ${acc.email} diubah menjadi ${nextRole}.`);
        return { ...acc, role: nextRole };
      })
    );
  };

  const handleToggleStatus = (id: string) => {
    setStaffList((prev) =>
      prev.map((acc) => {
        if (acc.id !== id) return acc;
        const nextStatus = acc.status === 'AKTIF' ? 'NONAKTIF' : 'AKTIF';
        appendAudit(
          nextStatus === 'AKTIF' ? 'STAFF_ACCOUNT_ACTIVATED' : 'STAFF_ACCOUNT_DEACTIVATED',
          `Mengubah status akun ${acc.email} menjadi ${nextStatus}.`
        );
        showToast(`Status akun ${acc.email} sekarang ${nextStatus}.`);
        return { ...acc, status: nextStatus };
      })
    );
  };

  const kpuAktif = staffList.filter((s) => s.role === 'KPU' && s.status === 'AKTIF').length;
  const saksiAktif = staffList.filter((s) => s.role === 'SAKSI' && s.status === 'AKTIF').length;

  const filteredLogs = auditLogs.filter(
    (log) =>
      log.aksi.toLowerCase().includes(logFilter.toLowerCase()) ||
      log.detail.toLowerCase().includes(logFilter.toLowerCase()) ||
      log.aktor.toLowerCase().includes(logFilter.toLowerCase())
  );

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white px-4 md:px-8 py-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {toastMsg && (
          <div className="fixed bottom-6 right-6 z-50 bg-purple-950 border border-purple-600 text-purple-200 px-4 py-3 rounded-2xl shadow-2xl text-xs font-medium flex items-center gap-2">
            <span>✓</span>
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Header Super Admin */}
        <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/30">
              SUPER ADMIN CONSOLE
            </span>
            <h1 className="text-xl md:text-2xl font-extrabold text-white mt-2">
              Manajemen Akses Penyelenggara &amp; Audit Sistem
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Kelola hak akses akun KPU dan Saksi serta pantau seluruh catatan keamanan sistem POPULI.
            </p>
          </div>
        </div>

        {/* Kartu Statistik Ringkas */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Akun Panitia (KPU) Aktif</p>
            <p className="text-3xl font-extrabold text-amber-400 mt-2">{kpuAktif}</p>
            <p className="text-[11px] text-gray-500 mt-1">Memiliki akses kelola pemilihan &amp; DPT</p>
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Akun Pengawas (Saksi) Aktif</p>
            <p className="text-3xl font-extrabold text-sky-400 mt-2">{saksiAktif}</p>
            <p className="text-[11px] text-gray-500 mt-1">Akses read-only &amp; verifikasi receipt</p>
          </div>
          <div className="bg-[#18181b] border border-[#27272a] rounded-2xl p-5">
            <p className="text-xs text-gray-400">Total Catatan Audit Log</p>
            <p className="text-3xl font-extrabold text-purple-400 mt-2">{auditLogs.length}</p>
            <p className="text-[11px] text-gray-500 mt-1">Terekam otomatis &amp; immutable</p>
          </div>
        </div>

        {/* Navigasi Tab */}
        <div className="flex flex-wrap gap-2 bg-[#18181b] border border-[#27272a] p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'accounts'
                ? 'bg-gray-200 text-gray-950 shadow'
                : 'text-gray-400 hover:text-white hover:bg-[#27272a]/50'
            }`}
          >
            1. Kelola Akun KPU &amp; Saksi ({staffList.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'audit'
                ? 'bg-gray-200 text-gray-950 shadow'
                : 'text-gray-400 hover:text-white hover:bg-[#27272a]/50'
            }`}
          >
            2. Audit Log Sistem ({auditLogs.length})
          </button>
        </div>

        {/* TAB 1: KELOLA AKUN KPU & SAKSI */}
        {activeTab === 'accounts' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Form Tambah Akun Baru */}
            <form
              onSubmit={handleCreateAccount}
              className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-white">Tambah Akun KPU / Saksi</h2>
              <p className="text-xs text-gray-400">
                Daftarkan kredensial petugas penyelenggara atau saksi pengawas pemilihan.
              </p>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Nama Lengkap / Jabatan</label>
                <input
                  type="text"
                  placeholder="Contoh: Saksi Paslon 02"
                  value={newAccount.nama}
                  onChange={(e) => setNewAccount({ ...newAccount, nama: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Email Login</label>
                <input
                  type="email"
                  placeholder="contoh@populi.id"
                  value={newAccount.email}
                  onChange={(e) => setNewAccount({ ...newAccount, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-gray-400">Peran Sistem (Role)</label>
                <select
                  value={newAccount.role}
                  onChange={(e) =>
                    setNewAccount({ ...newAccount, role: e.target.value as 'KPU' | 'SAKSI' })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
                >
                  <option value="KPU">KPU (Panitia Penyelenggara)</option>
                  <option value="SAKSI">SAKSI (Pengawas Read-Only)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-gray-200 hover:bg-white text-gray-950 font-bold rounded-xl text-xs mt-2"
              >
                + Buat Akun Petugas
              </button>
            </form>

            {/* Daftar Akun KPU & Saksi */}
            <div className="lg:col-span-2 bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-4">
              <h2 className="text-base font-bold text-white">Daftar Akun Terdaftar</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#27272a] text-gray-400">
                      <th className="py-3 px-3">Nama &amp; Email</th>
                      <th className="py-3 px-3">Peran</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#27272a]">
                    {staffList.map((acc) => (
                      <tr key={acc.id} className="hover:bg-[#09090b]/50">
                        <td className="py-3 px-3">
                          <p className="font-bold text-white">{acc.nama}</p>
                          <p className="font-mono text-[11px] text-gray-400">{acc.email}</p>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              acc.role === 'KPU'
                                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                                : 'bg-sky-500/10 text-sky-400 border border-sky-500/30'
                            }`}
                          >
                            {acc.role}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              acc.status === 'AKTIF'
                                ? 'bg-emerald-500/10 text-emerald-400'
                                : 'bg-red-500/10 text-red-400'
                            }`}
                          >
                            {acc.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right space-x-2 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleRole(acc.id)}
                            className="px-3 py-1.5 rounded-lg bg-[#27272a] hover:bg-[#3f3f46] text-[11px] font-semibold text-gray-200"
                          >
                            Ubah Peran
                          </button>
                          <button
                            onClick={() => handleToggleStatus(acc.id)}
                            className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold ${
                              acc.status === 'AKTIF'
                                ? 'bg-red-950/60 hover:bg-red-900/70 text-red-200 border border-red-800/50'
                                : 'bg-emerald-950/60 hover:bg-emerald-900/70 text-emerald-200 border border-emerald-800/50'
                            }`}
                          >
                            {acc.status === 'AKTIF' ? 'Nonaktifkan' : 'Aktifkan'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: AUDIT LOG SISTEM */}
        {activeTab === 'audit' && (
          <div className="bg-[#18181b] border border-[#27272a] rounded-3xl p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-white">Audit Log Keamanan &amp; Perubahan Akses</h2>
                <p className="text-xs text-gray-400 mt-1">
                  Seluruh pembuatan akun, perubahan peran, dan aktivitas inti pemilihan tercatat otomatis.
                </p>
              </div>
              <input
                type="text"
                placeholder="Cari log aktivitas..."
                value={logFilter}
                onChange={(e) => setLogFilter(e.target.value)}
                className="w-full max-w-xs px-4 py-2 bg-[#09090b] border border-[#27272a] rounded-xl text-xs text-white"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#27272a] text-gray-400">
                    <th className="py-3 px-4">ID</th>
                    <th className="py-3 px-4">Waktu</th>
                    <th className="py-3 px-4">Aktor</th>
                    <th className="py-3 px-4">Peran</th>
                    <th className="py-3 px-4">Aksi</th>
                    <th className="py-3 px-4">Detail</th>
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
                      <td className="py-3 px-4 font-mono text-purple-400">{log.aksi}</td>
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