// src/lib/api.ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export interface Candidate {
  candidate_id: number;
  election_type: string;
  candidate_name: string;
  vision_mission: string | null;
  photo_url: string | null;
}

export interface CastVoteResult {
  receipt_id: string;
  receipt_hash: string;
  status: string;
  message: string;
}

export interface ActiveElectionInfo {
  election_id?: string;
  title?: string;
  period?: string;
  status?: string;
  schedule_text?: string;
  time_text?: string;
  voter_criteria?: string;
}

function extractApiError(json: Record<string, unknown>, fallback: string): string {
  const errObj = (json?.error as { message?: string; details?: Array<{ field?: string; message?: string }> }) || {};
  const detailList = Array.isArray(errObj.details)
    ? errObj.details
        .map((d) => `${d.field ? `${d.field}: ` : ''}${d.message || ''}`.trim())
        .filter(Boolean)
        .join(', ')
    : '';

  return (
    detailList ||
    errObj.message ||
    (typeof json?.detail === 'string' ? json.detail : '') ||
    (typeof json?.message === 'string' ? json.message : '') ||
    fallback
  );
}

// 0. Ambil Info Pemilihan Aktif (untuk Landing Page & Status)
export async function fetchActiveElection(): Promise<ActiveElectionInfo | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/elections/active`);
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.success === false) return null;
    return (json?.data || json) as ActiveElectionInfo;
  } catch {
    return null;
  }
}

// 1. Login Mahasiswa -> simpan access_token
export async function loginVoter(nim: string, password: string) {
  const res = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nim, password }),
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(extractApiError(json, 'NIM atau Password salah.'));
  }

  const accessToken = json.data.access_token;
  localStorage.setItem('populi_access_token', accessToken);
  localStorage.setItem('populi_nim', nim);
  return json.data;
}

// 2. Verifikasi Wajah (mengirim 3 frame webcam sebagai file JPEG ke field 'frames')
export async function verifyBiometricFrames(frames: string[]) {
  const token = localStorage.getItem('populi_access_token');
  if (!token) throw new Error('Sesi login tidak ditemukan. Silakan login ulang.');

  const formData = new FormData();
  for (let i = 0; i < frames.length; i++) {
    const blobRes = await fetch(frames[i]);
    const blob = await blobRes.blob();
    formData.append('frames', blob, `frame_${i + 1}.jpg`);
  }

  const res = await fetch(`${API_BASE_URL}/biometric/verify`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(extractApiError(json, 'Gagal memproses verifikasi wajah.'));
  }

  return json.data as { verification_id: string; status: string; expires_in: number };
}

// 3. Cek Status Verifikasi Biometrik
export async function checkBiometricStatus(verificationId: string) {
  const token = localStorage.getItem('populi_access_token');
  const res = await fetch(`${API_BASE_URL}/biometric/status/${verificationId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(extractApiError(json, 'Gagal memeriksa status verifikasi.'));
  }

  return json.data as { verification_id: string; status: string; verified_at: string | null };
}

// 4. Tukar verification_id dengan one-time voting_token
export async function requestVotingToken(verificationId: string) {
  const token = localStorage.getItem('populi_access_token');
  const res = await fetch(`${API_BASE_URL}/voting/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ verification_id: verificationId }),
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(extractApiError(json, 'Gagal menerbitkan token suara.'));
  }

  localStorage.setItem('populi_voting_token', json.data.voting_token);
  localStorage.setItem('populi_election_id', json.data.election_id);
  return json.data as { voting_token: string; election_id: string; expires_in: number };
}

// 5. Ambil Daftar Kandidat
export async function fetchCandidates(): Promise<Candidate[]> {
  const token = localStorage.getItem('populi_access_token');
  const res = await fetch(`${API_BASE_URL}/candidates`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(extractApiError(json, 'Gagal mengambil daftar kandidat.'));
  }

  return json.data;
}

// 6. Kirim Suara (Cast Vote)
export async function castVote(candidateId: number): Promise<CastVoteResult> {
  const votingToken = localStorage.getItem('populi_voting_token');
  const electionId = localStorage.getItem('populi_election_id') || 'E-2026-001';

  if (!votingToken) {
    throw new Error('Token pemilihan tidak ditemukan. Ulangi verifikasi wajah.');
  }

  const idempotencyKey = `vote-${electionId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const res = await fetch(`${API_BASE_URL}/voting/cast`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${votingToken}`,
    },
    body: JSON.stringify({
      candidate_id: candidateId,
      election_id: electionId,
      idempotency_key: idempotencyKey,
    }),
  });

  const json = await res.json();
  if (!res.ok || json.success === false) {
    throw new Error(extractApiError(json, 'Gagal mengirim suara.'));
  }

  localStorage.setItem('populi_receipt', JSON.stringify(json.data));
  return json.data;
}