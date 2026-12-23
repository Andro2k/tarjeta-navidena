// Canciones navideñas con licencia libre desde Openverse (sin clave)
export const prerender = false;

const API = 'https://api.openverse.org/v1/audio/?' + new URLSearchParams({
  q: 'christmas',
  category: 'music',
  license: 'cc0,pdm,by',
  page_size: '20',
});

export async function GET() {
  try {
    const res = await fetch(API, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`Openverse ${res.status}`);
    const { results } = await res.json();
    // Solo los servidores que /api/pista admite
    const pistas = results.filter((p) => /jamendo\.com|freesound\.org|wikimedia\.org/.test(p.url)).map((p) => ({
      url: p.url,
      titulo: p.title,
      autor: p.creator ?? 'Autor desconocido',
      licencia: `CC ${p.license.toUpperCase()}`,
      fuente: p.foreign_landing_url,
    }));
    // Se guarda una hora en la CDN: el acceso anónimo tiene un límite diario
    return Response.json(pistas, { headers: { 'Netlify-CDN-Cache-Control': 'public, s-maxage=3600' } });
  } catch {
    return Response.json([], { status: 502 });
  }
}
