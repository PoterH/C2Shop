// Devolve o país do visitante pelo IP, informado pela Vercel no cabeçalho x-vercel-ip-country.
// Usado só para escolher idioma/moeda padrão (IP do Brasil → pt-BR + R$). Nada é gravado aqui.
interface GeoRequest { headers?: Record<string, string | string[] | undefined> }
interface GeoResponse {
  setHeader(name: string, value: string): void;
  status(code: number): { json(body: unknown): void };
}

export default function handler(req: GeoRequest, res: GeoResponse) {
  const raw = req.headers?.['x-vercel-ip-country'];
  const value = String(Array.isArray(raw) ? raw[0] : raw || '').toUpperCase();
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.status(200).json({ country: /^[A-Z]{2}$/.test(value) ? value : null });
}
