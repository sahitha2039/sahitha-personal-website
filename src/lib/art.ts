const base = import.meta.env.BASE_URL;
export const art = (p: string) => `${base}art/${p}`;
export const file = (p: string) => `${base}${p}`;
export const prefetch = (p: string) => { const i = new Image(); i.decoding = 'async'; i.src = art(p); };
