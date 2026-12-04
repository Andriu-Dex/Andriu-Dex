import Link from 'next/link';
import {stat} from 'node:fs/promises';
import {join} from 'node:path';
import Image from 'next/image';
import {profile, projects} from '@/data/content';
import {ResumePreview} from './ResumePreview';
import about from './About.module.css';
import closing from './Closing.module.css';

const whatsapp = 'https://wa.me/593969008396';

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
        <div className="language-switch" role="group" aria-label={t('Idioma del portafolio','Portfolio language')}>
          <a href="/es" hrefLang="es" lang="es" aria-current={es ? 'page' : undefined}>Español</a>
          <a href="/en" hrefLang="en" lang="en" aria-current={es ? undefined : 'page'}>English</a>
        </div>
      </div>
    </header>
    <main id="content">
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="intro">
            <p className="role">{profile.role[lang]}</p>
            <h1>{name}</h1>
            <p className="lede">{profile.intro[lang]}</p>
            <div className="actions">
              <a className="button orange" href="#projects">{t('Ver proyectos', 'Explore work')} <span aria-hidden="true">↓</span></a>
              <a className="button outline" href={cv} download>{t('Descargar CV', 'Download résumé')} <span aria-hidden="true">↧</span></a>
              <ResumePreview locale={lang}/>
            </div>
          </div>
          {projects.length > 0 && (
            <aside className="work-index" aria-labelledby="work-index-heading">
              <div className="work-index-inner">
                <h2 id="work-index-heading">{t('Explora mi trabajo', 'Explore my work')}</h2>
                <ul>
                  {projects.slice(0,3).map(project => (
                    <li key={project.repo}>
                      <a href={'#project-'+project.repo}>
                        <span>
                          <strong>{project.title}</strong>
                          <span className="index-summary">{project.summary[lang]}</span>
                        </span>
                        <span className="index-arrow" aria-hidden="true">↗</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </section>

      <section className="wrap section" id="projects">
        <div className="section-head">
          <h2>{t('Proyectos seleccionados', 'Selected work')}</h2>
          <a className="section-link" href={github+'?tab=repositories'} target="_blank" rel="noopener noreferrer">{t('Todos en GitHub', 'All on GitHub')} <span aria-hidden="true">↗</span></a>
        </div>
        <div className="projects">
          {projects.map((project, index) => <article className={'project project-'+(index === 0 ? 0 : index % 2 ? 1 : 2)}
            id={'project-'+project.repo} key={project.repo} data-project={project.repo} tabIndex={-1}>
            <div className="project-art">
              <div className="project-mark" aria-hidden="true"><i/><i/><i/></div>
              <div className="project-flow">
                <p>{t('Flujo de trabajo', 'Workflow')}</p>
                <ol>
                  {project.workflow[lang].split('→').map((step, position) => (
                    <li key={position}>{step.trim()}</li>
                  ))}
                </ol>
              </div>
            </div>
            <div className="project-body">
              {index === 0 && <p className="project-featured">{t('Proyecto destacado', 'Featured project')}</p>}
              <h3>{project.title}</h3>
              <p className="project-summary">{project.summary[lang]}</p>
              <p>{project.description[lang]}</p>
              <details className="project-details">
                <summary>{t('Detalles técnicos', 'Technical details')}</summary>
                <ul>{project.features[lang].map(feature => <li key={feature}>{feature}</li>)}</ul>
              </details>
              <ul className="tags">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
              <a className="text-link" href={github+'/'+project.repo} target="_blank" rel="noopener noreferrer">{t('Ver repositorio', 'View repository')} <span className="sr-only">{project.title}</span> <span aria-hidden="true">↗</span></a>
            </div>
          </article>)}
        </div>
      </section>

      <section className={`section ${about.section}`} id="about" aria-labelledby="about-heading">
        <div className={`wrap ${about.layout}`}>
          <div className={about.opening}>
            <p className={about.label}>{t('Sobre mí', 'About me')}</p>
            <h2 id="about-heading">{t('Diseño y desarrollo sistemas de software', 'I design and build software systems')}</h2>
          </div>

          <figure className={about.identity}>
            <div className={about.portraitStage}>
              <div className={about.portraitFrame}>
                {photo ? (
                  <Image className={about.portrait} src={photo} alt={t('Retrato de ', 'Portrait of ')+name}
                    width={800} height={800} unoptimized/>
                ) : (
                  <div className={about.placeholder} role="img" aria-label={t('Silueta de perfil provisional', 'Temporary profile silhouette')}/>
                )}
              </div>
            </div>
            <figcaption className={about.caption}>
              <strong>{name}</strong>
              <span>{profile.education[lang]}</span>
              {process.env.NODE_ENV === 'development' && <Link className="text-link" href="/admin">{t('Editar perfil', 'Edit profile')}</Link>}
            </figcaption>
          </figure>

          <div className={about.details}>
            <p className={about.bio}>{profile.bio[lang]}</p>
            {profile.experience.map(entry => <div className={about.experience} key={entry.organization+entry.period}>
              <h3>{entry.title[lang]} · {entry.organization}</h3>
              <p>{entry.period} | {entry.description[lang]}</p>
            </div>)}
            <div className={about.resume}>
              <h3>{t('Currículum', 'Résumé')}</h3>
              <div className={about.downloads}>
                <a lang="es" href="/cv/es" download aria-label="Descargar CV en español">Español <span aria-hidden="true">↓</span></a>
                <a lang="en" href="/cv/en" download aria-label="Download résumé in English">English <span aria-hidden="true">↓</span></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className={`section ${closing.capabilities}`} id="skills" aria-labelledby="skills-heading">
        <div className="wrap">
          <div className={closing.skillsHeading}>
            <h2 id="skills-heading">{t('Habilidades técnicas','Technical skills')}</h2>
            <p>{t('De una interfaz editorial a un prototipo de visión por computadora. Así aplico las tecnologías en mis proyectos.',
              'From publishing interfaces to a computer vision prototype. Here’s how I use these technologies in my projects.')}</p>
          </div>
          <div className={closing.skillsList}>
            {profile.skills.map(skill => {
              const evidence = projects
                .map(project => ({project, matches:project.tags.filter(tag=>skill.tools.includes(tag)).length}))
                .sort((first,second)=>second.matches-first.matches)[0];
              return <article className={closing.skill} key={skill.title.es}>
                <h3>{skill.title[lang]}</h3>
                <div>
                  <p>{skill.description[lang]}</p>
                  <ul className="tags">{skill.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
                </div>
                {evidence && evidence.matches > 0 && <a className={closing.evidence} href={'#project-'+evidence.project.repo}>
                  <span>{t('En práctica','In practice')}<strong>{evidence.project.title}</strong></span>
                  <span aria-hidden="true">↗</span>
                </a>}
              </article>;
            })}
          </div>
        </div>
      </section>

      <section className={`section ${closing.contact}`} id="contact" aria-labelledby="contact-heading">
        <div className={`wrap ${closing.contactFrame}`}>
          <div>
            <h2 id="contact-heading">{t('Hablemos','Let’s talk')}</h2>
            <p>{t('Si tienes un proyecto, estás formando un equipo o quieres comentar alguno de mis repositorios, cuéntame qué estás preparando.',
              'If you’re planning a project, building a team or want to discuss one of my repositories, tell me what you’re working on.')}</p>
          </div>
          <div className={closing.contactLinks}>
            <a className={closing.email} href={'mailto:'+email}>
              <span><strong>{t('Escríbeme por correo','Send me an email')}</strong><span>{email}</span></span>
              <span className={closing.contactArrow} aria-hidden="true">↗</span>
            </a>
            <a className={closing.contactOption} href={whatsapp} target="_blank" rel="noopener noreferrer">{t('Hablemos por WhatsApp','Chat on WhatsApp')} <span aria-hidden="true">↗</span></a>
            <a className={closing.contactOption} href={github} target="_blank" rel="noopener noreferrer">{t('Visita mi perfil de GitHub','Visit my GitHub profile')} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>
    </main>
    <footer className={closing.footer}>
      <div className={`wrap ${closing.footerInner}`}>
        <div className={closing.footerIdentity}>
          <a className="brand" href={'/'+locale}><span aria-hidden="true">A/</span> {name}</a>
          <p>{profile.role[lang]}</p>
        </div>
        <div className={closing.footerGroup}>
          <h2>{t('Portafolio','Portfolio')}</h2>
          <ul>
            {navigation.map(([id,label])=><li key={id}><a href={'#'+id}>{label}</a></li>)}
          </ul>
        </div>
        <div className={closing.footerGroup}>
          <h2>{t('Currículum','Résumé')}</h2>
          <ul>
            <li><a lang="es" href="/cv/es" download aria-label="Descargar CV en español">Español <span aria-hidden="true">↓</span></a></li>
            <li><a lang="en" href="/cv/en" download aria-label="Download résumé in English">English <span aria-hidden="true">↓</span></a></li>
          </ul>
        </div>
        <a className={closing.up} href="#content">{t('Volver arriba','Back to top')} <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  </>;
}
