import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform, View } from 'react-native';
/** Menggeser isi ke atas papan ketik. Bila jendela sudah mengecil sendiri (Android lama), tidak menambah jarak dua kali. */
export function KbView({ children }: { children: React.ReactNode }) {
  const v = useRef<any>(null), [pad, setPad] = useState(0), last = useRef(0); last.current = pad;
  useEffect(() => { if (Platform.OS === 'web') return; const s = Keyboard.addListener('keyboardDidShow', (e) => v.current?.measureInWindow((_x: number, y: number, _w: number, h: number) => setPad(Math.max(0, y + h - e.endCoordinates.screenY)))), t = Keyboard.addListener('keyboardDidHide', () => setPad(0)); return () => { s.remove(); t.remove(); }; }, []);
  return <View ref={v} collapsable={false} style={{ flex: 1, paddingBottom: pad }}>{children}</View>;
}
