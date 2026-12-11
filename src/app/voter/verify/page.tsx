// src/app/voter/verify/page.tsx
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Webcam from 'react-webcam';
import {
  checkBiometricStatus,
  requestVotingToken,
  castVote,
  Candidate,
} from '@/lib/api';

const MAX_ATTEMPTS = 3;
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export default function VerifyPage() {
  const router = useRouter();
  const webcamRef = useRef<Webcam>(null);
  const [capturedFrames, setCapturedFrames] = useState<string[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [statusText, setStatusText] = useState('');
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

  const capture = useCallback(async () => {
    if (!webcamRef.current) return;
    setIsCapturing(true);

    const frames: string[] = [];
    for (let i = 0; i < 3; i++) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        frames.push(imageSrc);
      }
      if (i < 2) {
        await new Promise((r) => setTimeout(r, 200));
      }
    }

    setCapturedFrames(frames);
    setIsCapturing(false);
  }, [webcamRef]);

  const handleRetake = () => {
    setCapturedFrames([]);
    setStatusText('');
  };

  const handleFailedAttempt = (reason: string) => {
    console.error('[POPULI VERIFY FAILED]:', reason);
    const usedAttempts = Number(localStorage.getItem('populi_verify_attempts') || '0') + 1;
    localStorage.setItem('populi_verify_attempts', String(usedAttempts));
    sessionStorage.setItem('populi_last_verify_error', reason);

    if (usedAttempts >= MAX_ATTEMPTS) {
      router.push('/voter/locked');
    } else {
      router.push('/voter/verify-error');
    }
  };

  const handleConfirmVerify = async () => {
    if (capturedFrames.length === 0 || !selectedCandidate) return;
    setIsVerifying(true);

    try {
      const token = localStorage.getItem('populi_access_token');
      if (!token) {
        throw new Error('Sesi login habis. Silakan login kembali.');
      }

      setStatusText('Memindai kecocokan wajah...');
      const formData = new FormData();
      for (let i = 0; i < capturedFrames.length; i++) {
        const blobRes = await fetch(capturedFrames[i]);
        const blob = await blobRes.blob();
        formData.append('frames', blob, `frame_${i + 1}.jpg`);
      }

      const verifyResRaw = await fetch(`${API_BASE_URL}/biometric/verify`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const verifyJson = await verifyResRaw.json();
      if (!verifyResRaw.ok || verifyJson.success === false) {
        const errObj = verifyJson.error || {};
        const detailList = Array.isArray(errObj.details)
          ? errObj.details.map((d: { message?: string }) => d.message).join(', ')
          : '';
        throw new Error(detailList || errObj.message || verifyJson.message || 'Gagal memproses verifikasi wajah.');
      }

      const verificationId = verifyJson.data?.verification_id;
      if (!verificationId) {
        throw new Error('ID verifikasi tidak ditemukan dari server.');
      }

      setStatusText('Memeriksa hasil biometrik...');
      await new Promise((r) => setTimeout(r, 800));
      const statusRes = await checkBiometricStatus(verificationId);

      if (statusRes.status === 'failed' || statusRes.status === 'rejected') {
        handleFailedAttempt('Wajah belum dapat dikenali dengan data registrasi Anda.');
        return;
      }

      setStatusText('Menerbitkan token surat suara...');
      await requestVotingToken(verificationId);

      setStatusText('Mengirim dan mengenkripsi suara...');
      await castVote(selectedCandidate.candidate_id);

      localStorage.removeItem('populi_verify_attempts');
      sessionStorage.removeItem('populi_selected_candidate');
      router.push('/voter/success');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Wajah belum dapat dikenali. Pastikan pencahayaan cukup.';
      handleFailedAttempt(message);
    } finally {
      setIsVerifying(false);
      setStatusText('');
    }
  };

  const previewImage = capturedFrames[0] || null;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#121212] text-white flex flex-col justify-center items-center px-4 py-8 font-sans">
      <div className="w-full max-w-5xl bg-[#18181b] border border-[#27272a] rounded-3xl p-6 md:p-10 shadow-2xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        
        {/* Kolom Kiri: Informasi Verifikasi Akhir */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#27272a] text-[11px] font-bold tracking-wider text-emerald-400 uppercase">
              Verifikasi Wajah
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold text-white leading-tight">
              Konfirmasi identitas sebelum mengirim suara
            </h1>
            <p className="text-xs md:text-sm text-gray-400 leading-relaxed">
              Posisikan wajah Anda di dalam bingkai untuk memastikan pemilih yang sama yang mengirimkan surat suara.
            </p>
          </div>

          <div className="bg-[#09090b] border border-[#27272a] rounded-2xl p-4 space-y-2.5">
            <p className="text-xs font-semibold text-gray-200">Panduan verifikasi:</p>
            <ul className="space-y-2 text-xs text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Hadapkan wajah lurus ke kamera dengan pencahayaan merata.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 mt-0.5">✓</span>
                <span>Maksimal 3 kali percobaan verifikasi sebelum akun dikunci sementara.</span>
              </li>
            </ul>
          </div>

          <button
            onClick={() => router.push('/voter/confirm')}
            disabled={isVerifying || isCapturing}
            className="text-xs text-gray-400 hover:text-white flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>←</span>
            <span>Kembali ke konfirmasi pilihan</span>
          </button>
        </div>

        {/* Kolom Kanan: Kamera & Tombol Verifikasi */}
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
                  <div className="w-48 h-64 md:w-56 md:h-72 border-2 border-dashed border-emerald-400/60 rounded-[999px]" />
                </div>
              </>
            ) : (
              <img
                src={previewImage}
                alt="Pratinjau Verifikasi Wajah"
                className="w-full h-full object-cover"
              />
            )}
          </div>

          {!previewImage ? (
            <button
              onClick={capture}
              disabled={isCapturing}
              className="w-full py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <span>📷</span>
              <span>{isCapturing ? 'Mengambil 3 Frame Wajah...' : 'Ambil Foto Verifikasi'}</span>
            </button>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={handleRetake}
                disabled={isVerifying}
                className="flex-1 py-3.5 bg-[#27272a] hover:bg-[#3f3f46] text-gray-200 font-semibold rounded-2xl text-sm transition-all disabled:opacity-50"
              >
                Foto Ulang
              </button>
              <button
                onClick={handleConfirmVerify}
                disabled={isVerifying}
                className="flex-1 py-3.5 bg-gray-200 hover:bg-white text-gray-950 font-semibold rounded-2xl text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <span>{isVerifying ? (statusText || 'Memverifikasi...') : 'Verifikasi & Kirim Suara ➔'}</span>
              </button>
            </div>
          )}

          <p className="text-[11px] text-gray-400 text-center flex items-center justify-center gap-1.5">
            <span>🔒</span> Verifikasi wajah diproses terpisah dari pilihan kandidat untuk menjaga kerahasiaan suara.
          </p>
        </div>

      </div>
    </div>
  );
}