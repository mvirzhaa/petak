export type GalFoto = { key: string; uri: string }; export type Album = { id: string; nama: string; n?: number };
export const HAS_GALLERY = false;
export const askPermission = async () => true; export const albums = async (): Promise<Album[]> => []; export const photos = async (_a: string, _b?: string): Promise<{ items: GalFoto[]; next?: string }> => ({ items: [] });
const choose = (multi: boolean, cam: boolean) => new Promise<string[]>((ok) => { const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = multi; if (cam) i.setAttribute('capture', 'environment'); i.style.display = 'none'; document.body.appendChild(i); i.onchange = () => { ok(Array.from(i.files ?? []).map((f) => URL.createObjectURL(f))); i.remove(); }; i.addEventListener('cancel', () => { ok([]); i.remove(); }); i.click(); });
export const camera = () => choose(false, true); export const system = (max: number) => choose(max > 1, false).then((u) => u.slice(0, max));
