import {randomUUID} from 'node:crypto';
import sharp from 'sharp';
import {portfolioSchema} from '@/data/portfolio-schema';
import {editorSession, sameOrigin} from '@/lib/admin/session';
import {Conflict, GitHubError, savePortfolio} from '@/lib/admin/store';

const maxPhoto = 2 * 1024 * 1024;
const headers = {'Cache-Control':'no-store'};
const failure = (message:string, status:number) => Response.json({message},{status,headers});

export async function POST(request: Request) {
  const session = await editorSession();
  if (!session || !await sameOrigin(request)) return failure('La sesión no está disponible.',403);
  const length = Number(request.headers.get('content-length'));
  if (!Number.isSafeInteger(length) || length <= 0 || length > maxPhoto+350_000) return failure('El archivo o el contenido excede el tamaño permitido.',413);

  let data;
  let photo;
  let revision;
  try {
    const form = await request.formData();
    revision = form.get('revision');
    if (typeof revision !== 'string' || !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(revision)) return failure('Recarga el panel antes de guardar.',400);
    const parsed = portfolioSchema.safeParse(JSON.parse(String(form.get('portfolio'))));
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return failure('Revisa el campo '+issue.path.join(' / ')+'. Hay un valor vacío, inválido o demasiado largo.',400);
    }
    data = parsed.data;
    const file = form.get('photo');
    if (file instanceof File && file.size) {
      if (file.size > maxPhoto) return failure('La foto puede pesar hasta 2 MB.',413);
      const image = sharp(Buffer.from(await file.arrayBuffer()),{limitInputPixels:32_000_000});
      const {format} = await image.metadata();
      if (format !== 'jpeg' && format !== 'png' && format !== 'webp') return failure('Elige una foto JPEG, PNG o WebP.',400);
      photo = {name:'retrato-'+randomUUID()+'.webp', bytes:await image.rotate().resize(800,800,{fit:'cover',position:'attention'}).webp({quality:86}).toBuffer()};
      data.profile.photo = '/uploads/'+photo.name;
    }
  } catch {
    return failure('No se pudo leer el formulario o la imagen.',400);
  }

  try {
    const saved = await savePortfolio(session,revision,data,photo);
    return Response.json({...saved,portfolio:data},{headers});
  } catch (error) {
    if (error instanceof Conflict) return failure('El contenido cambió en otra sesión. Copia los cambios pendientes y recarga el panel.',409);
    if (error instanceof GitHubError && [401,403,404].includes(error.status)) return failure('GitHub no autorizó el cambio. Revisa la sesión y los permisos de la aplicación.',403);
    return failure('No se pudo guardar. Comprueba la conexión e inténtalo de nuevo.',502);
  }
}
