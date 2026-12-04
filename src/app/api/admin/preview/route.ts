import {portfolioSchema} from '@/data/portfolio-schema';
import {editorSession, sameOrigin} from '@/lib/admin/session';
import {renderResume} from '@/lib/resume';

export async function POST(request: Request) {
  if (!await editorSession() || !await sameOrigin(request)) return new Response(null,{status:403});
  const length = Number(request.headers.get('content-length'));
  if (!Number.isSafeInteger(length) || length <= 0 || length > 350_000) return new Response(null,{status:413});
  const draft = await request.json().catch(() => null);
  const locale = draft?.locale;
  const parsed = portfolioSchema.safeParse(draft?.portfolio);
  if (!parsed.success || (locale !== 'es' && locale !== 'en')) {
    return Response.json({message:'Completa los campos requeridos antes de generar la vista previa.'},{status:400});
  }
  const pdf = await renderResume(parsed.data,locale);
  return new Response(new Uint8Array(pdf),{headers:{'Content-Type':'application/pdf','Cache-Control':'no-store'}});
}
