import React, { useEffect, useRef, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { Btn, C, IconBtn, Txt } from '../ui';
import { useBack } from '../ui/nav';
import type { KameraProps } from './Kamera';
export type { KameraProps };
/** Komputer tidak punya aplikasi kamera bawaan, jadi webcam dibuka di halaman. Di HP dipakai kamera sistem yang hasilnya lebih tajam. */
export const kameraLangsung = () => window.matchMedia('(pointer: fine)').matches && !!navigator.mediaDevices?.getUserMedia;
export function Kamera({ bingkai, rasio, area, onFoto, onClose }: KameraProps) {
  const v = useRef<HTMLVideoElement | null>(null), [err, setErr] = useState(''), [siap, setSiap] = useState(false), { width, height } = useWindowDimensions(); useBack(() => { onClose(); return true; });
  useEffect(() => { let s: MediaStream | null = null, mati = false; navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false }).then((x) => { if (mati) { x.getTracks().forEach((t) => t.stop()); return; } s = x; if (v.current) { v.current.srcObject = x; void v.current.play().catch(() => {}); } }, (e) => setErr(e?.name === 'NotAllowedError' ? 'Izin kamera ditolak. Izinkan kamera lewat ikon di bilah alamat, lalu coba lagi.' : 'Kamera tidak ditemukan atau sedang dipakai aplikasi lain.')); return () => { mati = true; s?.getTracks().forEach((t) => t.stop()); }; }, []);
  const jepret = () => { const e = v.current; if (!e?.videoWidth) return; const c = document.createElement('canvas'); c.width = e.videoWidth; c.height = e.videoHeight; c.getContext('2d')!.drawImage(e, 0, 0); c.toBlob((b) => b && onFoto(URL.createObjectURL(b)), 'image/jpeg', 0.95); };
  const w = Math.min(width - 40, (height - 170) * rasio, 760), h = w / rasio, kotak = { position: 'absolute' as const, left: area.x * w, top: area.y * h, width: area.w * w, height: area.h * h };
  return <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#17201d', zIndex: 30, alignItems: 'center', justifyContent: 'center', gap: 20 }}><View style={{ position: 'absolute', right: 10, top: 10 }}><IconBtn icon="close" label="Tutup kamera" c="#fff" onPress={onClose} /></View>
    {err ? <View style={{ maxWidth: 380, gap: 16, padding: 20 }}><Txt center c="#fff">{err}</Txt><Btn label="Tutup" kind="soft" onPress={onClose} /></View> : <><View style={{ width: w, height: h, backgroundColor: '#fff', overflow: 'hidden', borderRadius: 6 }}>{React.createElement('video', { ref: v, muted: true, playsInline: true, onLoadedData: () => setSiap(true), style: { ...kotak, objectFit: 'cover', transform: 'scaleX(-1)', background: C.dark } })}{React.createElement('img', { src: bingkai, alt: '', style: { position: 'absolute', left: 0, top: 0, width: w, height: h } })}</View><Btn label="Jepret" icon="camera" disabled={!siap} onPress={jepret} style={{ minWidth: 200 }} /></>}</View>;
}
