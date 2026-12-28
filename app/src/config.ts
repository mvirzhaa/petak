import { Platform } from 'react-native';
import Constants from 'expo-constants';
/** Folder web (mis. "/petak"). Diganti server saat dijalankan lewat BASE_PATH. */
export const BASE = Platform.OS === 'web' ? (process.env.EXPO_BASE_URL ?? '') : '';
/** Alamat server: ubah di app.json -> extra.apiUrl sebelum membuat APK. */
export const DEFAULT_API: string = Platform.OS === 'web' ? BASE : ((Constants.expoConfig?.extra?.apiUrl as string) ?? '');
export const APP = 'Petak';
