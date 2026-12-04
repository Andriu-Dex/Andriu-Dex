import Link from 'next/link';
import {authConfig, editorSession} from '@/lib/admin/session';
import {readPortfolio} from '@/lib/admin/store';
import {Workspace} from '@/components/admin/Workspace';
import styles from '@/components/admin/Admin.module.css';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Editor | Andriu Dex',robots:{index:false,follow:false}};

export default async function Admin({searchParams}: {searchParams:Promise<{auth?:string}>}) {
  const session = await editorSession();
  const status = await searchParams;
  const snapshot = session && await readPortfolio(session).catch(() => null);
  return <main className={styles.shell}>
    <header className={styles.masthead}>
      <Link className={styles.wordmark} href="/es"><span>A/</span> Andriu Dex</Link>
      <div className={styles.headerActions}>
        <Link className={styles.portfolioLink} href="/es" target="_blank" rel="noopener noreferrer">
          Ver portafolio <span aria-hidden="true">↗</span>
        </Link>
        {session?.mode === 'github' && <form action="/api/admin/logout" method="post"><button type="submit">Cerrar sesión</button></form>}
      </div>
    </header>
    {session && snapshot ? <Workspace initial={snapshot.portfolio} revision={snapshot.revision} local={session.mode === 'local'}/>
      : <section className={styles.login}>
        <div>
          <p className={styles.eyebrow}>Administración</p>
          <h1>Editor del portafolio</h1>
          {session ? <p role="alert">No se pudo leer el contenido. Comprueba el acceso al repositorio y recarga la página.</p>
            : <p>Accede para actualizar tu perfil, proyectos y currículum.</p>}
          {status.auth === 'failed' && <p role="alert">No se pudo iniciar sesión con la cuenta autorizada. Inténtalo de nuevo.</p>}
          {authConfig() ? <form action="/api/admin/login" method="get"><button className={styles.primary} type="submit">Continuar con GitHub ↗</button></form>
            : <p className={styles.notice}>El acceso en línea está pendiente de conectar con GitHub.</p>}
        </div>
      </section>}
  </main>;
}
