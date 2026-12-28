import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Font from 'expo-font'; import * as Splash from 'expo-splash-screen';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { NavCtx, type Nav, type PickOpt, type Route } from './src/ui/nav';
import { ToastHost } from './src/ui'; import type { ImgState } from './src/engine/types';
import { initApi } from './src/api'; import { bersihkan, initPasang } from './src/store/local';
import { HomeScreen } from './src/screens/Home'; import { PickerScreen } from './src/screens/Picker'; import { EditorScreen } from './src/screens/Editor';
import { TwibbonScreen } from './src/screens/Twibbon';
import { AkunScreen, MultiFitScreen, ProyekScreen, SavedScreen, SetelanScreen, TemplatesScreen, TentangScreen, TokoScreen } from './src/screens/More';
void Splash.preventAutoHideAsync().catch(() => {});
/** Tautan bagikan: ?twibbon=kode langsung membuka twibbon tersebut. */
const TAUTAN = Platform.OS === 'web' ? new URLSearchParams((globalThis as any).location.search).get('twibbon') : null;
type Entry = { key: number; r: Route };
export default function App() {
  const [ready, setReady] = useState(false), [st, setSt] = useState<Entry[]>([{ key: 0, r: { n: 'home' } }, ...(TAUTAN ? [{ key: -1, r: { n: 'twibbon', kode: TAUTAN } as Route }] : [])]), [pk, setPk] = useState<{ o: PickOpt; done: (r: ImgState[] | null) => void } | null>(null), n = useRef(1), hs = useRef<(() => boolean)[]>([]), len = useRef(1); len.current = st.length;
  useEffect(() => { (async () => { await Promise.all([Font.loadAsync({ ui: require('./assets/fonts/BeVietnamPro-Regular.ttf'), 'ui-m': require('./assets/fonts/BeVietnamPro-Medium.ttf'), 'ui-s': require('./assets/fonts/BeVietnamPro-SemiBold.ttf'), 'ui-b': require('./assets/fonts/BeVietnamPro-Bold.ttf'), ...Icon.font }).catch(() => {}), initApi().catch(() => {})]); setReady(true); void Splash.hideAsync().catch(() => {}); void initPasang().catch(() => {}).then(bersihkan).catch(() => {}); })(); }, []);
  const back = useCallback(() => setSt((s) => (s.length > 1 ? s.slice(0, -1) : s)), []);
  const nav = useMemo<Nav>(() => ({ go: (r) => setSt((s) => [...s, { key: n.current++, r }]), replace: (r) => setSt((s) => [...s.slice(0, -1), { key: n.current++, r }]), back, home: () => setSt((s) => s.slice(0, 1)), pick: (o) => new Promise((ok) => setPk({ o, done: (r) => { setPk(null); ok(r); } })), onBack: (f) => { hs.current.push(f); return () => { hs.current = hs.current.filter((x) => x !== f); }; } }), [back]);
  /** true bila tombol kembali sudah ditangani di dalam aplikasi. */
  const press = useCallback(() => { for (let i = hs.current.length - 1; i >= 0; i--) if (hs.current[i]()) return true; if (len.current > 1) { back(); return true; } return false; }, [back]);
  useEffect(() => { if (Platform.OS === 'web') { const w = window as any; if (TAUTAN) w.history.replaceState(null, '', w.location.pathname); w.history.pushState(null, ''); const f = () => { if (press()) w.history.pushState(null, ''); else w.history.back(); }; w.addEventListener('popstate', f); return () => w.removeEventListener('popstate', f); } const s = BackHandler.addEventListener('hardwareBackPress', press); return () => s.remove(); }, [press]);
  if (!ready) return null;
  return <SafeAreaProvider><StatusBar style="dark" /><NavCtx.Provider value={nav}><View style={{ flex: 1, backgroundColor: '#fff' }}>{st.map((e, i) => { const top = i === st.length - 1, r = e.r; return <View key={e.key} style={{ flex: 1, display: top ? 'flex' : 'none' }}>{r.n === 'home' ? <HomeScreen focus={top} /> : r.n === 'editor' ? <EditorScreen init={r.doc} id={r.id} /> : r.n === 'multifit' ? <MultiFitScreen imgs={r.imgs} /> : r.n === 'templates' ? <TemplatesScreen /> : r.n === 'twibbon' ? <TwibbonScreen kode={r.kode} /> : r.n === 'saved' ? <SavedScreen docs={r.docs} edge={r.edge} fmt={r.fmt} /> : r.n === 'proyek' ? <ProyekScreen focus={top} /> : r.n === 'akun' ? <AkunScreen /> : r.n === 'toko' ? <TokoScreen /> : r.n === 'setelan' ? <SetelanScreen /> : <TentangScreen />}</View>; })}{pk && <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#fff', zIndex: 50 }}><PickerScreen opt={pk.o} onDone={pk.done} /></View>}<ToastHost /></View></NavCtx.Provider></SafeAreaProvider>;
}
