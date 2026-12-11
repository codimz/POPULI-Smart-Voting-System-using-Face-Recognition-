// src/app/voter/register-face/page.tsx
'use client';

import React, { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Webcam from 'react-webcam';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export default function RegisterFacePage() {
  const router = useRouter();
  const webcamRef = useRef<Webcam>(null);
  const [photoStep, setPhotoStep] = useState<1 | 2>(1);
  const [photos, setPhotos] = useState<string[]>([]);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const capturePhoto = useCallback(() => {
    setError('');
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setPreviewImage(imageSrc);
      }
    }
  }, [webcamRef]);

  const handleRetake = () => {
    setPreviewImage(null);
    setError('');
  };

  const handleNextPhoto = async () => {
    if (!previewImage) return;

    const updatedPhotos = [...photos, previewImage];
    setPhotos(updatedPhotos);
    setPreviewImage(null);

    if (photoStep === 1) {
      setPhotoStep(2);
    } else {
      setIsSaving(true);
      setError('');

      try {
        const token = localStorage.getItem('populi_access_token');
        if (!token) {
          throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');
        }

        const imagesToSend = [updatedPhotos[0], updatedPhotos[1], updatedPhotos[1]];
        const formData = new FormData();

        for (let i = 0; i < imagesToSend.length; i++) {
          const blobRes = await fetch(imagesToSend[i]);
          const blob = await blobRes.blob();
          formData.append('images', blob, `register_${i + 1}.jpg`);
        }

        const res = await fetch(`${API_BASE_URL}/biometric/register`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const json = await res.json();
        if (!res.ok || json.success === false) {
          const errObj = json.error || {};
          const detailList = Array.isArray(errObj.details)
            ? errObj.details.map((d: { field?: string; message?: string }) => `${d.field ? d.field + ': ' : ''}${d.message}`).join(', ')
            : '';
          const msg = detailList || errObj.message || json.message || 'Gagal mendaftarkan wajah ke server.';

          // Jika wajah memang sudah terdaftar di server, langsung lanjutkan ke pemilihan
          if (msg.toLowerCase().includes('sudah terdaftar') || msg.toLowerCase().includes('already')) {
            sessionStorage.setItem('populi_registered_faces', JSON.stringify(updatedPhotos));
            localStorage.removeItem('populi_verify_attempts');
            router.push('/voter/ballot');
            return;
          }

          throw new Error(msg);
        }

        sessionStorage.setItem('populi_registered_faces', JSON.stringify(updatedPhotos));
        localStorage.removeItem('populi_verify_attempts');
        router.push('/voter/ballot');
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Gagal mendaftarkan wajah.';
        setError(message);
        setPhotos([]);
        setPhotoStep(1);
      } finally {
        setIsSaving(false);
      }
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-8 font-sans">
      <div className="w-full max-w-5xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Kolom Kiri: Instruksi & Panduan Registrasi Wajah */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-[11px] font-bold tracking-wider text-gray-300 uppercase">
              Registrasi Wajah
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
              Daftarkan wajah Anda sebelum memilih
            </h1>
            <p className="text-xs md:text-sm text-gray-400 leading-relaxed">
              Ambil 2 foto wajah dengan pencahayaan jelas. Data biometrik hanya dipakai untuk memastikan pemilik akun yang sama saat mengirim suara.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-950/50 border border-red-800 rounded-xl text-xs text-red-300">
              {error}
            </div>
          )}

          {/* Indikator Progres Foto 1 dari 2 / 2 dari 2 */}
          <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Tahap Pengambilan Foto</span>
              <span className="font-bold text-white">Foto {photoStep} dari 2</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-1.5 rounded-full bg-white" />
              <div className={`h-1.5 rounded-full transition-colors ${photoStep === 2 ? 'bg-white' : 'bg-[#27272a]'}`} />
            </div>
          </div>

          {/* Kotak Tips Agar Registrasi Berhasil */}
          <div className="bg-[#09090b]/80 border border-[#27272a] rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-gray-200">Agar registrasi berhasil:</p>
            <ul className="space-y-2 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Pastikan wajah berada di tengah bingkai dan menghadap lurus ke kamera.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Gunakan pencahayaan depan yang cukup (hindari membelakangi lampu/jendela).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Lepas masker, kacamata hitam, atau topi yang menutupi wajah.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Kolom Kanan: Kamera & Tombol Aksi */}
        <div className="lg:col-span-7 space-y-5">
          <div className="relative w-full aspect-[4/3] bg-[#09090b] rounded-2xl overflow-hidden border border-[#27272a] flex items-center justify-center">
            {!previewImage ? (
              <>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  mirrored={true}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-48 h-64 md:w-56 md:h-72 border-2 border-dashed border-white/60 rounded-[999px]" />
                </div>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/70 border border-white/10 text-[11px] text-gray-300">
                  {photoStep === 1 ? 'Posisi wajah lurus ke depan' : 'Sedikit ubah sudut wajah untuk foto ke-2'}
                </div>
              </>
            ) : (
              <img
                src={previewImage}
                alt={`Hasil Foto ${photoStep}`}
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {!previewImage ? (
            <button
              onClick={capturePhoto}
              className="w-full py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <span>📷</span>
              <span>Ambil Foto ({photoStep}/2)</span>
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={handleRetake}
                disabled={isSaving}
                className="flex-1 py-3.5 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-sm transition-all disabled:opacity-50"
              >
                Ulangi Foto
              </button>
              <button
                onClick={handleNextPhoto}
                disabled={isSaving}
                className="flex-1 py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all disabled:opacity-50"
              >
                {isSaving
                  ? 'Mendaftarkan Wajah...'
                  : photoStep === 1
                  ? 'Lanjut ke Foto 2 ➔'
                  : 'Selesai & Lihat Kandidat ➔'}
              </button>
            </div>
          )}

          <p className="text-[11px] text-gray-400 text-center flex items-center justify-center gap-1.5">
            <span>🔒</span> Foto biometrik terenkripsi dan tidak dihubungkan dengan pilihan kandidat.
          </p>
        </div>

      </div>
    </div>
  );
}