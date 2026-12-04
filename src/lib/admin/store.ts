import 'server-only';
import {createHash, randomUUID} from 'node:crypto';
import {mkdir, readFile, rename, rm, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {portfolioSchema, type Portfolio} from '@/data/portfolio-schema';
import {editorSession, owner} from './session';

type Session = NonNullable<Awaited<ReturnType<typeof editorSession>>>;
const dataPath = 'src/data/portfolio.json';
const repository = '/repos/'+owner+'/Andriu-Dex';
const localFile = join(process.cwd(),dataPath);
const branch = 'main';
const reference = '/git/ref/heads/'+branch;

export class Conflict extends Error {}
export class GitHubError extends Error {
  constructor(public status: number) { super('GitHub request failed'); }
}

async function git<T>(token: string, path: string, method = 'GET', body?: object): Promise<T> {
  const response = await fetch('https://api.github.com'+repository+path,{
    method,
    headers:{Authorization:'Bearer '+token, Accept:'application/vnd.github+json', 'Content-Type':'application/json'},
    body:body && JSON.stringify(body), cache:'no-store', signal:AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new GitHubError(response.status);
  return response.json();
}

async function head(token: string) {
  return (await git<{object:{sha:string}}>(token,reference)).object.sha;
}

const digest = (content: Buffer) => createHash('sha256').update(content).digest('hex');

export async function readPortfolio(session: Session) {
  if (session.mode === 'local') {
    const bytes = await readFile(localFile);
    return {revision:digest(bytes), portfolio:portfolioSchema.parse(JSON.parse(bytes.toString().replace(/^\uFEFF/,'')))};
  }
  const revision = await head(session.token);
  const file = await git<{content:string}>(session.token,'/contents/'+dataPath+'?ref='+revision);
  return {revision,portfolio:portfolioSchema.parse(JSON.parse(Buffer.from(file.content,'base64').toString()))};
}

type Photo = {name:string; bytes:Buffer};
const json = (portfolio: Portfolio) => JSON.stringify(portfolio,null,2)+'\n';
let localSave: Promise<unknown> = Promise.resolve();

export function savePortfolio(session: Session, revision: string, portfolio: Portfolio, photo?: Photo) {
  if (session.mode === 'local') {
    const save = localSave.then(async () => {
      if (digest(await readFile(localFile)) !== revision) throw new Conflict();
      const temporary = localFile+'.'+randomUUID()+'.tmp';
      try {
        if (photo) {
          const folder = join(process.cwd(),'public','uploads');
          await mkdir(folder,{recursive:true});
          await writeFile(join(folder,photo.name),photo.bytes,{flag:'wx'});
        }
        const bytes = Buffer.from(json(portfolio));
        await writeFile(temporary,bytes,{flag:'wx'});
        await rename(temporary,localFile);
        return {revision:digest(bytes)};
      } catch (error) {
        await rm(temporary,{force:true});
        if (photo) await rm(join(process.cwd(),'public','uploads',photo.name),{force:true});
        throw error;
      }
    });
    localSave = save.catch(() => {});
    return save;
  }

  return publishGitHub(session.token,revision,portfolio,photo);
}

async function publishGitHub(token: string, revision: string, portfolio: Portfolio, photo?: Photo) {
  if (await head(token) !== revision) throw new Conflict();
  const base = await git<{tree:{sha:string}}>(token,'/git/commits/'+revision);
  const entries: ({path:string;mode:string;type:string} & ({content:string} | {sha:string}))[] = [{path:dataPath, mode:'100644', type:'blob', content:json(portfolio)}];
  if (photo) {
    const blob = await git<{sha:string}>(token,'/git/blobs','POST',{content:photo.bytes.toString('base64'),encoding:'base64'});
    entries.push({path:'public/uploads/'+photo.name, mode:'100644', type:'blob', sha:blob.sha});
  }
  const tree = await git<{sha:string}>(token,'/git/trees','POST',{base_tree:base.tree.sha,tree:entries});
  const commit = await git<{sha:string}>(token,'/git/commits','POST',{
    message:'Actualizar el portafolio desde el editor', tree:tree.sha, parents:[revision],
  });
  try {
    await git(token,'/git/refs/heads/'+branch,'PATCH',{sha:commit.sha,force:false});
  } catch (error) {
    if (error instanceof GitHubError && [409,422].includes(error.status) && await head(token) !== revision) throw new Conflict();
    throw error;
  }
  return {revision:commit.sha};
}
