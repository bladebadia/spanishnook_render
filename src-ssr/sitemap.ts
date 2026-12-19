import { readFile } from 'node:fs/promises';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from '../src/supabaseConfig';

const UNA_HORA = 60 * 60 * 1000;
let guardado: { xml: string; caduca: number } | null = null;

/**
 * public/sitemap.xml más una entrada por cada Paulabra publicada. La RLS ya oculta las
 * programadas y los borradores. Si Supabase no responde, se sirve el fichero tal cual.
 */
export async function sitemapConPaulabras(fichero: string): Promise<string> {
  if (guardado && guardado.caduca > Date.now()) return guardado.xml;
  const base = await readFile(fichero, 'utf8');
  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/paulabras?select=slug,fecha_publicacion&publicada=eq.true&order=fecha_publicacion.desc`,
      { headers: { apikey: SUPABASE_ANON_KEY }, signal: AbortSignal.timeout(4000) },
    );
    if (!res.ok) throw new Error(`Supabase respondió ${res.status}`);
    const filas = (await res.json()) as { slug: string; fecha_publicacion: string }[];
    const urls = filas
      .map(
        (f) => `  <url>
    <loc>https://www.spanishnook.com/Paulabras/${encodeURIComponent(f.slug)}</loc>
    <lastmod>${f.fecha_publicacion.slice(0, 10)}</lastmod>
    <priority>0.6</priority>
  </url>
`,
      )
      .join('');
    const xml = base.replace('</urlset>', `${urls}</urlset>`);
    guardado = { xml, caduca: Date.now() + UNA_HORA };
    return xml;
  } catch (e) {
    console.error('[sitemap] Sin Paulabras:', e instanceof Error ? e.message : String(e));
    return base;
  }
}
