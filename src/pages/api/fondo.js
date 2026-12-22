// Se ejecuta en el servidor porque la API de Wallhaven no permite CORS
export const prerender = false;

const API = 'https://wallhaven.cc/api/v1/search?' + new URLSearchParams({
  q: 'christmas',
  categories: '100',
  purity: '100', // solo contenido apto para todo público
  sorting: 'random',
  ratios: '16x9',
  atleast: '1920x1080',
});

export async function GET() {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const res = await fetch(API, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) throw new Error(`Wallhaven ${res.status}`);
    const [foto] = (await res.json()).data;
    return Response.json({ imagen: foto.path, fuente: foto.url }, { headers });
  } catch {
    return Response.json({ error: 'Sin fondo disponible' }, { status: 502, headers });
  }
}
