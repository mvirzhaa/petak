import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Pressable, ScrollView, TextInput, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as api from '../api';
import { load } from '../engine/assets';
import { baseDoc } from '../engine/types';
import { download, fileUri } from '../platform/files';
import { Btn, C, Checker, F, Icon, IconBtn, sh, toast, Txt } from '../ui';
import { useNav } from '../ui/nav';
/** Daftar twibbon dari admin. Mengetuk satu bingkai langsung membuka editor untuk memasukkan foto. */
export function TwibbonScreen({ kode }: { kode?: string }) {
  const nav = useNav(), { width } = useWindowDimensions(), [l, setL] = useState<api.TwibbonInfo[] | null>(null), [err, setErr] = useState(''), [cari, setCari] = useState(''), [buka, setBuka] = useState(''), sudah = useRef(false);
  const muat = useCallback(() => { setErr(''); setL(null); api.twibbonList().then(setL, (e) => setErr(e.message)); }, []); useEffect(muat, [muat]);
  const pakai = useCallback(async (t: api.TwibbonInfo) => { setBuka(t.id); try { const src = 'u:tw-' + t.id; if (!(await fileUri(src))) await download(src, api.twibbonUrl(t.id)); await load(src); nav.go({ n: 'editor', doc: { ...baseDoc('twibbon'), ratio: { id: 'twibbon', r: t.lebar / t.tinggi }, twibbon: { id: t.id, src, judul: t.judul, caption: t.caption, area: t.area } } }); } catch (e: any) { toast(e.message ?? 'Twibbon tidak bisa dibuka'); } finally { setBuka(''); } }, [nav]);
  useEffect(() => { if (!kode || sudah.current) return; sudah.current = true; api.twibbonGet(kode).then(pakai, (e) => toast(e.message)); }, [kode, pakai]);
  const W = Math.min(width, 1160) - 28, col = width > 1000 ? 5 : width > 640 ? 3 : 2, w = Math.floor((W - (col - 1) * 14) / col), q = cari.trim().toLowerCase(), hasil = l?.filter((t) => t.judul.toLowerCase().includes(q));
  return <SafeAreaView style={{ flex: 1, backgroundColor: C.paper }}><View style={{ height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6, borderBottomWidth: 1, borderColor: C.line }}><IconBtn icon="arrow-left" label="Kembali" onPress={nav.back} /><Txt w="s" s={17} style={{ flex: 1 }}>Twibbon</Txt></View>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ width: '100%', maxWidth: 1160, alignSelf: 'center', padding: 14, gap: 14, paddingBottom: 40 }}>
      {(l?.length ?? 0) > 6 && <View style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#c9d3ce', borderRadius: 12, height: 48, paddingLeft: 12 }}><Icon name="magnify" size={21} color={C.mut} /><TextInput accessibilityLabel="Cari twibbon" placeholder="Cari twibbon" placeholderTextColor={C.mut} value={cari} onChangeText={setCari} style={{ flex: 1, height: 46, paddingHorizontal: 10, fontFamily: F.m, fontSize: 15, color: C.ink }} /></View>}
      {err ? <View style={{ padding: 30, gap: 14, alignItems: 'center' }}><Icon name="wifi-off" size={40} color={C.faint} /><Txt center c={C.mut}>{err}</Txt><Btn label="Coba lagi" kind="soft" onPress={muat} /></View> : !hasil ? <ActivityIndicator color={C.brand} style={{ margin: 40 }} /> : hasil.length === 0 ? <View style={{ padding: 36, alignItems: 'center', gap: 10 }}><Icon name="account-box-outline" size={46} color={C.faint} /><Txt center c={C.mut}>{q ? 'Tidak ada twibbon dengan judul itu.' : 'Belum ada twibbon. Bingkai yang diunggah admin akan muncul di sini.'}</Txt></View> :
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>{hasil.map((t) => <Pressable key={t.id} testID={'tw-' + t.kode} accessibilityRole="button" accessibilityLabel={'Pakai twibbon ' + t.judul} disabled={!!buka} onPress={() => pakai(t)} style={({ pressed }) => ({ width: w, gap: 7, opacity: pressed ? 0.75 : 1 })}><View style={{ width: w, height: w, borderRadius: 14, overflow: 'hidden', backgroundColor: C.desk, alignItems: 'center', justifyContent: 'center', ...sh(1) }}>{(() => { const r = t.lebar / t.tinggi, a = r >= 1 ? w : w * r, b = r >= 1 ? w / r : w; return <View style={{ width: a, height: b }}><Checker size={{ width: a, height: b }} /><Image source={{ uri: api.twibbonUrl(t.id, true) }} style={{ width: a, height: b }} /></View>; })()}{buka === t.id && <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#ffffffb0', alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={C.brand} /></View>}</View><Txt s={13.5} w="m" lines={2}>{t.judul}</Txt></Pressable>)}</View>}
    </ScrollView></SafeAreaView>;
}
