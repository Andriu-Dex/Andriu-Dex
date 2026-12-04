import Link from 'next/link';
import {stat} from 'node:fs/promises';
import {join} from 'node:path';
import Image from 'next/image';
import {profile, projects} from '@/data/content';

export default async function Home({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const lang = locale === 'en' ? 'en' : 'es';
  const es = lang === 'es';
  const {name, github, email} = profile;
  const localPhoto = await stat(join(process.cwd(), 'public', 'profile.webp')).catch(() => null);
  const photo = profile.photo?.startsWith('/uploads/')
    ? profile.photo
    : localPhoto ? '/profile.webp?v='+localPhoto.mtimeMs : undefined;
  const t = (spanish: string, english: string) => es ? spanish : english;
  const cv = '/cv/' + lang;
  const navigation = [
    ['projects', t('Proyectos', 'Work')],
    ['about', t('Sobre mí', 'About')],
    ['skills', t('Habilidades', 'Skills')],
    ['contact', t('Contacto', 'Contact')],
  ];

  return <>
    <a className="skip" href="#content">{t('Saltar al contenido', 'Skip to content')}</a>
    <div className="progress" aria-hidden="true"/>
    <header className="header">
      <div className="wrap header-inner">
        <a className="brand" href={'/'+locale}><span aria-hidden="true">A/</span> {name}</a>
        <nav aria-label={t('Navegación principal', 'Main navigation')}>
          {navigation.map(([id, label]) => <a key={id} href={'#'+id}>{label}</a>)}
        </nav>
        <a className="language" href={es?'/en':'/es'} hrefLang={es?'en':'es'} lang={es?'en':'es'} aria-label={t('View in English','Ver en español')}>{es?'EN':'ES'} ↗</a>
      </div>
    </header>
    <main id="content">
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="intro">
            <p className="role">{profile.role[lang]}</p>
            <h1>{name}<span>.</span></h1>
            <p className="lede">{profile.intro[lang]}</p>
            <div className="actions">
              <a className="button orange" href="#projects">{t('Ver proyectos', 'Explore work')} <span aria-hidden="true">↓</span></a>
              <a className="button outline" href={cv} download>{t('Descargar CV', 'Download résumé')} <span aria-hidden="true">↧</span></a>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="art-grid"/>
            <div className="art-frame"><Image src="/knot.webp" priority alt="" width={1200} height={915} sizes="(max-width: 740px) 90vw, 48vw"/></div>
            <span className="art-corner cross-top">+</span><span className="art-corner cross-bottom">+</span>
          </div>
        </div>
      </section>

      <section className="wrap section" id="projects">
        <div className="section-head">
          <h2>{t('Proyectos seleccionados', 'Selected work')}</h2>
          <a className="text-link" href={github+'?tab=repositories'}>{t('Todos en GitHub', 'All on GitHub')} ↗</a>
        </div>
        <div className="projects">
          {projects.map((project, index) => <article className={'project project-'+(index === 0 ? 0 : index % 2 ? 1 : 2)} key={project.repo}>
            <div className="project-art" aria-hidden="true">
              <span className="glyph">{project.symbol}</span>
              <span className="flow">{project.workflow[lang]}</span>
            </div>
            <div className="project-body">
              <h3>{project.title}</h3>
              <p className="project-summary">{project.summary[lang]}</p>
              <p>{project.description[lang]}</p>
              <details className="project-details">
                <summary>{t('Detalles técnicos', 'Technical details')}</summary>
                <ul>{project.features[lang].map(feature => <li key={feature}>{feature}</li>)}</ul>
              </details>
              <ul className="tags">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
              <a className="text-link" href={github+'/'+project.repo}>{t('Ver repositorio', 'View repository')} <span className="sr-only">{project.title}</span> ↗</a>
            </div>
          </article>)}
        </div>
      </section>

      <section className="about section" id="about">
        <div className="wrap about-grid">
          <div className="about-identity">
            <h2>{t('Sobre mí', 'About me')}</h2>
            {photo ? (
              <Image className="profile-photo" src={photo} alt={t('Retrato de ', 'Portrait of ')+name} width={220} height={220} unoptimized/>
            ) : (
              <div className="profile-photo profile-placeholder" role="img" aria-label={t('Silueta de perfil provisional', 'Temporary profile silhouette')}/>
            )}
            {process.env.NODE_ENV === 'development' && <Link className="text-link" href="/admin">{t('Editar perfil', 'Edit profile')}</Link>}
          </div>
          <div>
            <h3>{profile.education[lang]}</h3>
            <p>{profile.bio[lang]}</p>
            {(profile.experience ?? []).map(entry => <div className="experience-entry" key={entry.organization+entry.period}>
              <h4>{entry.title[lang]} · {entry.organization}</h4>
              <p>{entry.period} | {entry.description[lang]}</p>
            </div>)}
            <div className="resume-panel">
              <div>
                <h4>{t('Currículum profesional', 'Professional résumé')}</h4>
                <p>{t('Formación, habilidades y proyectos. Formato PDF.', 'Education, skills and projects. PDF format.')}</p>
              </div>
              <div className="resume-links">
                <a className="text-link" lang="es" href="/cv/es" download>Español ↓</a>
                <a className="text-link" lang="en" href="/cv/en" download>English ↓</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap section" id="skills">
        <div className="section-head"><h2>{t('Habilidades técnicas', 'Technical skills')}</h2></div>
        <div className="skills">
          {(profile.skills ?? []).map(skill => <article key={skill.title.es}>
            <h3>{skill.title[lang]}</h3>
            <p>{skill.description[lang]}</p>
            <ul className="tags">{skill.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
          </article>)}
        </div>
      </section>

      <section className="contact section" id="contact">
        <div className="wrap contact-inner">
          <h2>{t('Hablemos.', 'Let’s talk.')}</h2>
          <div>
            <p>{t('¿Tienes un proyecto, una vacante o una idea para colaborar?', 'Have a project, role or idea for a collaboration?')}</p>
            <div className="actions">
              <a className="button orange" href={'mailto:'+email}>{t('Escríbeme', 'Email me')} ↗</a>
              <a className="button outline" href={github}>GitHub ↗</a>
            </div>
          </div>
        </div>
      </section>
    </main>
    <footer className="wrap footer"><span>{name}</span><a href="#content">{t('Volver arriba', 'Back to top')} ↑</a></footer>
  </>;
}
