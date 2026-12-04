import {portfolioSchema} from '@/data/portfolio-schema';
import {editorSession, sameOrigin} from '@/lib/admin/session';
import {renderResume} from '@/lib/resume';

export async function POST(request: Request) {
  if (!await editorSession() || !await sameOrigin(request)) return new Response(null,{status:403});
  const length = Number(request.headers.get('content-length'));
  const photoLimit = 2 * 1024 * 1024;
  const multipart = request.headers.get('content-type')?.startsWith('multipart/form-data');
  if (!Number.isSafeInteger(length) || length <= 0 || length > 350_000+(multipart ? photoLimit : 0)) {
    return Response.json({message:'La foto puede pesar hasta 2 MB.'},{status:413});
  }
  const form = multipart ? await request.formData().catch(() => null) : null;
  const draft = multipart
    ? {locale:form?.get('locale'),portfolio:parsePortfolio(form?.get('portfolio'))}
    : await request.json().catch(() => null);
  const file = form?.get('photo');
  const photo = file instanceof File && file.size ? file : undefined;
  if (photo && photo.size > photoLimit) return Response.json({message:'La foto puede pesar hasta 2 MB.'},{status:413});
  const locale = draft?.locale;
  const parsed = portfolioSchema.safeParse(draft?.portfolio);
  if (!parsed.success || (locale !== 'es' && locale !== 'en')) {
    return Response.json({message:'Completa los campos requeridos antes de generar la vista previa.'},{status:400});
  }
  const pdf = await renderResume(parsed.data,locale,photo);
  return new Response(new Uint8Array(pdf),{headers:{'Content-Type':'application/pdf','Cache-Control':'no-store'}});
}

function parsePortfolio(value: FormDataEntryValue | null | undefined) {
  try {
    return typeof value === 'string' ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
