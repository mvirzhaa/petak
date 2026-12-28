import React from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, useWide } from '../ui';
/** Kerangka alat layar penuh: bar atas, area gambar, panel bawah (atau samping di layar lebar). */
export function Full({ top, stage, panel, dark }: { top?: React.ReactNode; stage: (w: number, h: number) => React.ReactNode; panel: React.ReactNode; dark?: boolean }) {
  const wide = useWide(), [z, setZ] = React.useState({ w: 0, h: 0 }); const lay = (e: LayoutChangeEvent) => { const { width, height } = e.nativeEvent.layout; setZ({ w: width, h: height }); };
  return <SafeAreaView style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: C.paper, zIndex: 20 }}>{top}<View style={{ flex: 1, flexDirection: wide ? 'row' : 'column' }}><View onLayout={lay} style={{ flex: 1, backgroundColor: dark ? '#2b3431' : C.desk, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>{z.w > 0 && stage(z.w, z.h)}</View><View style={wide ? { width: 380, borderLeftWidth: 1, borderColor: C.line } : { borderTopWidth: 1, borderColor: C.line }}>{panel}</View></View></SafeAreaView>;
}
