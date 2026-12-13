'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginVoter } from '@/lib/api';

type LoginTab = 'voter' | 'staff';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export default function LoginPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<LoginTab>('voter');
  const [formData, setFormData] = useState({ nim: '', password: '' });
  const [staffData, setStaffData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleVoterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.nim.trim() || !formData.password.trim()) {
      setError('Silakan isi NIM dan Password Anda.');
      return;
    }

    setIsLoading(true);
    try {
      await loginVoter(formData.nim.trim(), formData.password);
      router.push('/voter/register-face');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal login ke sistem.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStaffSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const email = staffData.email.trim().toLowerCase();
    if (!email || !staffData.password.trim()) {
      setError('Silakan isi Email/Username dan Password petugas.');
      return;
    }

    setIsLoading(true);
    try {
      // Coba autentikasi ke backend terlebih dahulu jika endpoint tersedia
      const res = await fetch(`${API_BASE_URL}/auth/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password: staffData.password }),
      }).catch(() => null);

      if (res && res.ok) {
        const json = await res.json();
        const role = (json?.data?.role || '').toLowerCase();
        localStorage.setItem('populi_staff_token', json?.data?.access_token || 'staff-session');
        localStorage.setItem('populi_staff_role', role);
        localStorage.setItem('populi_staff_name', json?.data?.name || email);

        if (role.includes('super')) return router.push('/super-admin');
        if (role.includes('saksi')) return router.push('/saksi');
        return router.push('/kpu');
      }

      // Fallback demo lokal sesuai akun peran
      if (email.includes('super') || email === 'admin@populi.id') {
        localStorage.setItem('populi_staff_token', 'demo-super-admin');
        localStorage.setItem('populi_staff_role', 'super_admin');
        localStorage.setItem('populi_staff_name', 'Super Admin Sistem');
        router.push('/super-admin');
      } else if (email.includes('saksi')) {
        localStorage.setItem('populi_staff_token', 'demo-saksi');
        localStorage.setItem('populi_staff_role', 'saksi');
        localStorage.setItem('populi_staff_name', 'Saksi Independen 01');
        router.push('/saksi');
      } else if (email.includes('kpu') || email.includes('panitia')) {
        localStorage.setItem('populi_staff_token', 'demo-kpu');
        localStorage.setItem('populi_staff_role', 'kpu');
        localStorage.setItem('populi_staff_name', 'Ketua KPU HMTD');
        router.push('/kpu');
      } else {
        setError('Akun tidak dikenali. Gunakan kpu@populi.id, saksi@populi.id, atau admin@populi.id');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-between font-sans">
      <main className="flex-1 w-full max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 min-h-[calc(100vh-4rem)]">
        {/* Sisi Kiri: Deskripsi & Informasi Keamanan */}
        <div className="p-8 md:p-16 flex flex-col justify-center space-y-8 bg-[#18181b]/50 border-r border-[#27272a]">
          <div className="w-10 h-10 rounded-xl bg-[#27272a] border border-[#3f3f46] flex items-center justify-center text-gray-300">
            🛡️
          </div>

          <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight">
            Satu identitas. Satu suara. Satu pilihan bermakna.
          </h1>

          <p className="text-sm md:text-base text-gray-400 leading-relaxed max-w-lg">
            Sistem memastikan hanya pemilih terdaftar yang dapat mengakses surat suara, tanpa menyimpan hubungan antara identitas dan pilihan.
          </p>

          <div className="space-y-4 pt-2 text-sm text-gray-300">
            <div className="flex items-center gap-3">
              <span className="text-emerald-400">✓</span>
              <span>Token unik sekali pakai</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-emerald-400">✓</span>
              <span>Verifikasi identitas berlapis</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-emerald-400">✓</span>
              <span>Audit log transparan & tidak dapat diubah</span>
            </div>
          </div>

          <div className="pt-8 text-xs text-gray-400 max-w-md border-t border-[#27272a]">
            Ada kendala akses? Hubungi Posko Panitia Pemilihan di Gedung Kemahasiswaan lantai 1.
          </div>
        </div>

        {/* Sisi Kanan: Form Login Multi-Peran */}
        <div className="p-8 md:p-16 flex flex-col justify-center items-center">
          <div className="w-full max-w-md bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
            {/* Switcher Tab Pemilih / Petugas */}
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#09090b] border border-[#27272a] rounded-2xl">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('voter');
                  setError('');
                }}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'voter'
                    ? 'bg-gray-200 text-gray-900 shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Pemilih (Mahasiswa)
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('staff');
                  setError('');
                }}
                className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === 'staff'
                    ? 'bg-gray-200 text-gray-900 shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                KPU / Saksi / Admin
              </button>
            </div>

            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                {activeTab === 'voter' ? 'Akses Pemilih' : 'Akses Penyelenggara & Pengawas'}
              </p>
              <h2 className="text-2xl font-bold text-white mt-1">
                {activeTab === 'voter' ? 'Masuk ke ruang pemilihan' : 'Masuk ke panel kendali'}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {activeTab === 'voter'
                  ? 'Masukkan NIM dan kata sandi akun DPT Anda.'
                  : 'Gunakan kredensial resmi KPU, Saksi, atau Super Admin.'}
              </p>
            </div>

            {error && (
              <div className="p-3 bg-red-950/50 border border-red-800 rounded-xl text-xs text-red-300">
                {error}
              </div>
            )}

            {activeTab === 'voter' ? (
              <form onSubmit={handleVoterSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-300">NIM</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-gray-400 text-sm">🪪</span>
                    <input
                      type="text"
                      placeholder="Contoh: 231011900"
                      value={formData.nim}
                      onChange={(e) => setFormData({ ...formData, nim: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400">Gunakan NIM aktif yang terdaftar pada semester ini.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-300">Password</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-gray-400 text-sm">🔑</span>
                    <input
                      type="password"
                      placeholder="Masukkan password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-gray-400">Demo Mahasiswa: NIM 231011900 / Pass: password</p>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gray-200 hover:bg-white disabled:bg-gray-600 text-gray-900 font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all text-sm mt-4"
                >
                  <span>{isLoading ? 'Memverifikasi Akun...' : 'Next'}</span>
                  <span>➔</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleStaffSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-300">Email / Username Petugas</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-gray-400 text-sm">👤</span>
                    <input
                      type="text"
                      placeholder="kpu@populi.id / saksi@populi.id / admin@populi.id"
                      value={staffData.email}
                      onChange={(e) => setStaffData({ ...staffData, email: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-gray-300">Password</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-gray-400 text-sm">🔑</span>
                    <input
                      type="password"
                      placeholder="Masukkan password petugas"
                      value={staffData.password}
                      onChange={(e) => setStaffData({ ...staffData, password: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 bg-[#09090b] border border-[#27272a] rounded-xl text-sm text-white placeholder-gray-500 focus:outline-none focus:border-gray-400 transition-colors"
                    />
                  </div>
                  <div className="bg-[#09090b] border border-[#27272a] rounded-xl p-2.5 text-[11px] text-gray-400 space-y-0.5">
                    <p>• KPU: <span className="text-gray-200 font-mono">kpu@populi.id</span></p>
                    <p>• Saksi: <span className="text-gray-200 font-mono">saksi@populi.id</span></p>
                    <p>• Super Admin: <span className="text-gray-200 font-mono">admin@populi.id</span></p>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full py-3 bg-gray-200 hover:bg-white disabled:bg-gray-600 text-gray-900 font-semibold rounded-2xl flex items-center justify-center gap-2 transition-all text-sm mt-4"
                >
                  <span>{isLoading ? 'Memverifikasi Akses...' : 'Masuk ke Dashboard'}</span>
                  <span>➔</span>
                </button>
              </form>
            )}

            <p className="text-[11px] text-gray-400 text-center flex items-center justify-center gap-1.5 pt-2">
              <span>🔒</span> Setiap aktivitas tercatat otomatis pada Audit Log sistem.
            </p>
          </div>

          <p className="text-xs text-gray-400 mt-6 text-center">
            Panitia Pemira HMTD • pemira@kampus.ac.id
          </p>
        </div>
      </main>
    </div>
  );
}