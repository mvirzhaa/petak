import { useWindowDimensions } from 'react-native';
/** Layar lebar (desktop/tablet mendatar): panel alat pindah ke samping. */
export const useWide = () => useWindowDimensions().width >= 900;
