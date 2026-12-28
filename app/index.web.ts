import '@expo/metro-runtime';
import { registerRootComponent } from 'expo';
import { LoadSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
// CanvasKit (mesin Skia untuk browser) harus siap sebelum aplikasi dimuat.
LoadSkiaWeb({ locateFile: (f: string) => `${process.env.EXPO_BASE_URL ?? ''}/${f}` }).then(async () => { const App = (await import('./App')).default; document.getElementById('muat')?.remove(); registerRootComponent(App); }).catch((e) => { const m = document.getElementById('muat'); if (m) m.textContent = 'Aplikasi gagal dimuat. Muat ulang halaman, atau pakai versi terbaru Chrome, Edge, atau Firefox.'; console.error(e); });
