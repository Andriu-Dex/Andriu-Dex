import {stat} from 'node:fs/promises';
import {join} from 'node:path';
import Image from 'next/image';
import {profile, projects} from '@/data/content';
import {Icon} from './Icon';
import {ResumePreview} from './ResumePreview';
import {ThemeToggle} from './ThemeToggle';

export default async function Home({params}: {params: Promise<{locale: string}>}) {
  const {locale} = await params;
  const lang = locale === 'en' ? 'en' : 'es';
  const es = lang === 'es';
  const {name, github, email, linkedin, phone} = profile;
  const localPhoto = await stat(join(process.cwd(), 'public', 'profile.webp')).catch(() => null);
  const photo = profile.photo?.startsWith('/uploads/')
    ? profile.photo
    : localPhoto ? '/profile.webp?v='+localPhoto.mtimeMs : undefined;
  const t = (spanish: string, english: string) => es ? spanish : english;
  const external = {target: '_blank', rel: 'noopener noreferrer'};
  const cases = projects.filter(project => project.caseStudy?.problem[lang]);
  const others = projects.filter(project => !cases.includes(project));
  const tools = [...new Set(profile.skills.flatMap(skill => skill.tools))];
  const navigation = [
    ['work', t('Proyectos', 'Work')],
    ['experience', t('Trayectoria', 'Experience')],
    ['about', t('Sobre mí', 'About')],
    ['documents', t('Documentos', 'Documents')],
    ['contact', t('Contacto', 'Contact')],
  ];
  const socials = [
    {icon: 'github' as const, label: 'GitHub', href: github},
    ...(linkedin ? [{icon: 'linkedin' as const, label: 'LinkedIn', href: linkedin}] : []),
    ...(phone ? [{icon: 'whatsapp' as const, label: 'WhatsApp', href: 'https://wa.me/'+phone.replace(/\D/g, '')}] : []),
  ];

  const links = (project: typeof projects[number]) => <p className="links">
    {project.demo && <a className="chip-link primary" href={project.demo} {...external}>{t('Ver demo', 'Live demo')}<span className="sr-only"> {project.title}</span><Icon name="arrow"/></a>}
    <a className="chip-link" href={project.repoUrl || github+'/'+project.repo} {...external}><Icon name="github"/>{t('Código', 'Code')}<span className="sr-only"> {project.title}</span></a>
  </p>;
  const tags = (items: string[]) => <ul className="tags">{items.map(tag => <li key={tag}>{tag}</li>)}</ul>;
  const heading = (id: string, eyebrow: string, title: string) => <div className="section-head">
    <p className="eyebrow">{eyebrow}</p>
    <h2 id={id}>{title}</h2>
  </div>;

  return <div className="site">
    <a className="skip" href="#content">{t('Saltar al contenido', 'Skip to content')}</a>
    <div className="progress" aria-hidden="true"/>
    <header className="header">
      <div className="wrap header-inner">
        <a className="brand" href={'/'+lang}><span aria-hidden="true">AD</span>{name}</a>
        <nav aria-label={t('Navegación principal', 'Main navigation')}>
          {navigation.map(([id, label]) => <a key={id} href={'#'+id}>{label}</a>)}
        </nav>
        <div className="header-tools">
        <ThemeToggle label={t('Cambiar entre modo claro y oscuro', 'Switch between light and dark mode')}/>
        <div className="language-switch" role="group" aria-label={t('Idioma del portafolio', 'Portfolio language')}>
          {/* Plain links: a full reload keeps <html lang> in sync with the route. */}
          {(['es', 'en'] as const).map(code => <a key={code} href={'/'+code} hrefLang={code} lang={code}
            aria-label={code === 'es' ? 'Español' : 'English'} aria-current={code === lang ? 'page' : undefined}>{code.toUpperCase()}</a>)}
        </div>
        </div>
      </div>
    </header>

    <main id="content">
      <section className="hero">
        <div className="wrap hero-inner">
          <div>
            {profile.availability && <p className="status">{profile.availability[lang]}</p>}
            <h1><span className="hello">{t('Hola, soy', 'Hi, I’m')} {name}</span><span className="gradient">{profile.role[lang]}</span></h1>
            <p className="lede">{profile.intro[lang]}</p>
            <div className="actions">
              <a className="button solid" href="#work">{t('Ver proyectos', 'Explore work')}</a>
              <a className="button" href={'/cv/'+lang} download><Icon name="download"/>{t('Descargar CV', 'Download résumé')}</a>
              <ResumePreview locale={lang}/>
            </div>
            <ul className="socials">
              {socials.map(social => <li key={social.icon}><a href={social.href} aria-label={social.label} title={social.label} {...external}><Icon name={social.icon}/></a></li>)}
              <li><a href={'mailto:'+email} aria-label={t('Correo', 'Email')} title={email}><Icon name="mail"/></a></li>
            </ul>
          </div>
          {photo && <figure className="portrait">
            <div className="portrait-frame">
              <Image src={photo} alt={t('Retrato de ', 'Portrait of ')+name} width={800} height={900} priority unoptimized/>
            </div>
            {profile.location && <figcaption>{profile.location}</figcaption>}
          </figure>}
        </div>
        <dl className="wrap stats">
          <div><dt>{t('proyectos publicados', 'published projects')}</dt><dd>{projects.length}</dd></div>
          <div><dt>{t('organizaciones atendidas', 'organizations served')}</dt><dd>{profile.experience.length}</dd></div>
          <div><dt>{t('demos en línea', 'live demos')}</dt><dd>{projects.filter(project => project.demo).length}</dd></div>
        </dl>
      </section>

      <div className="marquee" aria-hidden="true">
        {[0, 1].map(copy => <ul key={copy}>{tools.map(tool => <li key={tool}>{tool}</li>)}</ul>)}
      </div>

      <section className="wrap section" id="work" aria-labelledby="work-heading">
        {heading('work-heading', t('Lo que he construido', 'What I have built'), t('Proyectos destacados', 'Featured work'))}
        {cases.map((project, index) => <article className="case reveal" key={project.repo}>
          <div className="case-visual">
            {project.image
              ? <Image src={project.image} alt={t('Captura de ', 'Screenshot of ')+project.title}
                  width={1600} height={900} priority={index === 0} sizes="(max-width: 900px) 100vw, 620px"/>
              : <ol className="stack" aria-label={t('Arquitectura', 'Architecture')}>{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ol>}
          </div>
          <div className="case-body">
            <p className="eyebrow">{project.summary[lang]}</p>
            <h3>{project.title}</h3>
            <dl className="story">
              {([
                [t('Problema', 'Problem'), project.caseStudy!.problem[lang]],
                [t('Mi trabajo', 'My work'), project.caseStudy!.work[lang]],
                [t('Resultado', 'Outcome'), project.caseStudy!.result[lang]],
              ]).map(([label, text]) => text && <div key={label}><dt>{label}</dt><dd>{text}</dd></div>)}
            </dl>
            <details className="technical">
              <summary>{t('Bloque técnico', 'Technical details')}</summary>
              <ul>{project.features[lang].map(feature => <li key={feature}>{feature}</li>)}</ul>
            </details>
            {tags(project.tags)}
            {links(project)}
          </div>
        </article>)}

        {others.length > 0 && <>
          <h3 className="subhead">{t('Más proyectos', 'More projects')}</h3>
          <ul className="grid">
            {others.map(project => <li className="card reveal" key={project.repo}>
              <div className="card-visual">
                {project.image
                  ? <Image src={project.image} alt="" width={860} height={540} sizes="(max-width: 900px) 100vw, 380px"/>
                  : <span aria-hidden="true">{project.symbol}</span>}
              </div>
              <div className="card-body">
                <p className="eyebrow">{project.summary[lang]}</p>
                <h4>{project.title}</h4>
                <p className="muted">{project.description[lang]}</p>
                {tags(project.tags)}
                {links(project)}
              </div>
            </li>)}
          </ul>
        </>}
      </section>

      <section className="wrap section" id="experience" aria-labelledby="experience-heading">
        {heading('experience-heading', t('Dónde he aportado', 'Where I have contributed'), t('Trayectoria', 'Experience'))}
        <ol className="timeline">
          {profile.experience.map(entry => <li className="reveal" key={entry.organization+entry.period}>
            <p className="period">{entry.period}</p>
            <h3>{entry.organization}</h3>
            <p className="position">{entry.title[lang]}</p>
            <p className="muted">{entry.description[lang]}</p>
          </li>)}
        </ol>
        {profile.certifications.length > 0 && <>
          <h3 className="subhead">{t('Cursos y certificaciones', 'Courses and certifications')}</h3>
          <ul className="grid">
            {profile.certifications.map(entry => <li className="panel" key={entry.name}>
              <p className="period">{entry.date}</p>
              <h4>{entry.name}</h4>
              <p className="muted">{entry.issuer}</p>
            </li>)}
          </ul>
        </>}
      </section>

      <section className="wrap section" id="about" aria-labelledby="about-heading">
        {heading('about-heading', t('Quién soy', 'Who I am'), t('Sobre mí', 'About me'))}
        <div className="about">
          <p className="bio">{profile.bio[lang]}</p>
          <dl>
            <div className="panel"><dt>{t('Formación', 'Education')}</dt><dd>{profile.education[lang]}</dd></div>
            {profile.languages && <div className="panel"><dt>{t('Idiomas', 'Languages')}</dt><dd>{profile.languages[lang]}</dd></div>}
          </dl>
        </div>
        <ul className="grid skills">
          {profile.skills.map(skill => <li className="panel reveal" key={skill.title.es}>
            <h4>{skill.title[lang]}</h4>
            <p className="muted">{skill.description[lang]}</p>
            {tags(skill.tools)}
          </li>)}
        </ul>
      </section>

      <section className="wrap section" id="documents" aria-labelledby="documents-heading">
        {heading('documents-heading', t('Para descargar o imprimir', 'To download or print'), t('Documentos', 'Documents'))}
        <ul className="documents">
          {[
            ['cv', t('Currículum', 'Résumé'), t('Perfil, experiencia, formación y habilidades en PDF.', 'Profile, experience, education and skills as a PDF.')],
            ['folder', t('Carpeta para imprimir', 'Printable folder'), t('Portada, currículum y proyectos con capturas y códigos QR.', 'Cover, résumé and projects with screenshots and QR codes.')],
          ].map(([path, label, text]) => <li className="panel" key={path}>
            <h3>{label}</h3>
            <p className="muted">{text}</p>
            <p className="links">
              {([['es', 'Español'], ['en', 'English']] as const).map(([code, language]) => <a className="chip-link" key={code} lang={code}
                href={`/${path}/${code}`} download aria-label={`${label}: ${language}`}><Icon name="download"/>{language}</a>)}
            </p>
          </li>)}
        </ul>
      </section>

      <section className="wrap section" id="contact" aria-labelledby="contact-heading">
        <div className="contact">
          <h2 id="contact-heading">{t('¿Construimos algo juntos?', 'Shall we build something?')}</h2>
          <p>{t('Si tienes un proyecto, buscas sumar a alguien a tu equipo o quieres comentar mi trabajo, escríbeme.',
            'If you have a project, are hiring or want to talk about my work, write to me.')}</p>
          <a className="button solid email" href={'mailto:'+email}><Icon name="mail"/>{email}</a>
          <p className="links">
            {socials.map(social => <a className="chip-link" key={social.icon} href={social.href} {...external}><Icon name={social.icon}/>{social.label}</a>)}
          </p>
        </div>
      </section>
    </main>

    <footer className="footer">
      <div className="wrap">
        <span>{name} · {profile.role[lang]}</span>
        <a href="#content">{t('Volver arriba', 'Back to top')} <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  </div>;
}
