import {portfolio} from '@/data/content';
import {renderResume} from '@/lib/resume';

export async function GET(_request: Request, {params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  if (locale !== 'es' && locale !== 'en') return new Response(null, {status: 404});

  const pdf = await renderResume(portfolio, locale);
  return new Response(new Uint8Array(pdf), {headers:{
    'Content-Type':'application/pdf',
    'Content-Disposition':`attachment; filename="Andriu-Dex-CV-${locale}.pdf"`,
  }});
}
