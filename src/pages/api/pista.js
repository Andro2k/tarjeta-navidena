// Sirve el audio desde nuestro dominio: sin CORS, el espectro solo recibiría silencio
export const prerender = false;

// Lista cerrada de servidores, para que no sea un proxy abierto
const PERMITIDOS = /(^|\.)(jamendo\.com|freesound\.org|wikimedia\.org)$/;

export async function GET({ url }) {
  try {
    const origen = new URL(url.searchParams.get('u'));
    if (origen.protocol !== 'https:' || !PERMITIDOS.test(origen.hostname)) {
      return new Response('Origen no permitido', { status: 403 });
    }
    const res = await fetch(origen);
    if (!res.ok) throw new Error(`Audio ${res.status}`);
    return new Response(res.body, {
      headers: {
        'Content-Type': res.headers.get('content-type') ?? 'audio/mpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return new Response('Audio no disponible', { status: 502 });
  }
}
