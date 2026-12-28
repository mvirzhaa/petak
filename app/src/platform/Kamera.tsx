import type { Rect } from '../engine/types';
export type KameraProps = { bingkai: string; rasio: number; area: Rect; onFoto: (uri: string) => void; onClose: () => void };
/** Android memakai aplikasi kamera HP; pratinjau langsung hanya untuk browser komputer. */
export const kameraLangsung = () => false;
export const Kamera = (_p: KameraProps) => null;
