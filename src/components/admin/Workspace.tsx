'use client';

import {useEffect,useRef,useState,type FormEvent} from 'react';
import type {ContentLocale, Portfolio} from '@/data/portfolio-schema';
import {Field,Items,ListField,Translation} from './Fields';
import {PhotoCropper} from './PhotoCropper';
import styles from './Admin.module.css';

const sections = ['Perfil','Proyectos','Currículum'] as const;
const bilingual = () => ({es:'',en:''});

export function Workspace({initial,revision,local}: {initial:Portfolio;revision:string;local:boolean}) {
  const [saved,setSaved] = useState(initial);
  const [draft,setDraft] = useState(initial);
  const [sha,setSha] = useState(revision);
  const [section,setSection] = useState<(typeof sections)[number]>('Perfil');
  const [photo,setPhoto] = useState<{file:File; url:string; source:string}>();
  const [cropSource,setCropSource] = useState('');
  // A just-published photo is not served until the deployment ends, so keep showing the local copy.
  const [published,setPublished] = useState<{path:string; url:string; source:string}>();
  const [pdfUrl,setPdfUrl] = useState('');
  const previewDialog = useRef<HTMLDialogElement>(null);
  const [compact,setCompact] = useState(false);
  const [siteLanguage,setSiteLanguage] = useState<ContentLocale>('es');
  const [language,setLanguage] = useState<ContentLocale>('es');
  const [operation,setOperation] = useState<'save'|'preview'>();
  const [message,setMessage] = useState<{text:string;error?:boolean}>();
  const dirty = Boolean(photo) || JSON.stringify(saved) !== JSON.stringify(draft);
  const {profile,projects} = draft;
  const recent = published?.path === profile.photo ? published : undefined;
  const photoUrl = photo?.url || recent?.url || profile.photo;
  const updateProfile = (patch: Partial<Portfolio['profile']>) => setDraft(old=>({...old,profile:{...old.profile,...patch}}));

  useEffect(()=>()=>{if (photo) URL.revokeObjectURL(photo.url);},[photo])
  useEffect(()=>()=>{if (pdfUrl) URL.revokeObjectURL(pdfUrl);},[pdfUrl]);

  useEffect(()=>{
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    const warnOnLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a') : null;
      if (link && !link.target && link.origin === location.origin && link.pathname !== location.pathname
        && !window.confirm('Tienes cambios pendientes. ¿Salir del editor?')) event.preventDefault();
    };
    window.addEventListener('beforeunload',warn);
    document.addEventListener('click',warnOnLink,true);
    return ()=>{
      window.removeEventListener('beforeunload',warn);
      document.removeEventListener('click',warnOnLink,true);
    };
  },[dirty]);

  function clearPreview() { setPdfUrl(''); }

  function prepare() {
    const clean = (values:string[])=>values.map(value=>value.trim()).filter(Boolean);
    return {
      profile:{...profile,skills:profile.skills.map(skill=>({...skill,tools:clean(skill.tools)})),experience:profile.experience.map(entry=>({...entry,tags:clean(entry.tags ?? [])}))},
      projects:projects.map(project=>({...project,tags:clean(project.tags),features:{es:clean(project.features.es),en:clean(project.features.en)}})),
    };
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!dirty || operation) return;
    if (!local && !window.confirm('Se guardará un commit en GitHub y Vercel iniciará un despliegue. ¿Publicar los cambios?')) return;
    setMessage(undefined);
    setOperation('save');
    try {
      const form = new FormData();
      form.set('portfolio',JSON.stringify(prepare()));
      form.set('revision',sha);
      if (photo) form.set('photo',photo.file);
      const response = await fetch('/api/admin/content',{method:'POST',body:form});
      const result = await response.json();
      if (!response.ok) throw new Error(result.message ?? 'No se pudo guardar.');
      if (photo) setPublished({path:result.portfolio.profile.photo,url:URL.createObjectURL(photo.file),source:photo.source});
      setSha(result.revision);
      setSaved(result.portfolio);
      setDraft(result.portfolio);
      setPhoto(undefined);
      setMessage({text:local?'Cambios guardados en el proyecto local.':'Cambios guardados en GitHub. El despliegue de Vercel puede tardar unos minutos.'});
    } catch (error) {
      setMessage({error:true,text:error instanceof Error ? error.message : 'No se pudo guardar.'});
    } finally {
      setOperation(undefined);
    }
  }

  async function preview() {
    setMessage(undefined);
    setOperation('preview');
    try {
      const form = new FormData();
      form.set('locale',language);
      form.set('portfolio',JSON.stringify(prepare()));
      if (photo) form.set('photo',photo.file);
      const response = await fetch('/api/admin/preview',{method:'POST',body:form});
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(error?.message ?? 'No se pudo generar la vista previa.');
      }
      setPdfUrl(URL.createObjectURL(await response.blob()));
    } catch (error) {
      setMessage({error:true,text:error instanceof Error ? error.message : 'No se pudo abrir el PDF.'});
    } finally {
      setOperation(undefined);
    }
  }

  function applyCrop(file: File) {
    setPhoto({file,url:URL.createObjectURL(file),source:cropSource});
    setCropSource('');
    clearPreview();
  }

  const previewControls = (<div className={styles.siteControls}>
          <label>Idioma <select value={siteLanguage} onChange={event=>setSiteLanguage(event.target.value==='en'?'en':'es')}>
            <option value="es">Español</option><option value="en">Inglés</option>
          </select></label>
          <div className={styles.devices} role="group" aria-label="Tamaño de la vista previa">
            <button type="button" aria-pressed={!compact} onClick={()=>setCompact(false)}>Amplia</button>
            <button type="button" aria-pressed={compact} onClick={()=>setCompact(true)}>Móvil</button>
          </div>
        </div>);

  const previewStage = (<div className={styles.stage}>
        <div className={styles.siteSample} data-compact={compact} lang={siteLanguage}
          tabIndex={0} aria-label="Contenido del borrador">
          <div className={styles.sampleChrome} aria-hidden="true"><i/><i/><i/><span>andriu-dex.vercel.app</span></div>
          <div className={styles.sampleHero}>
            <strong>{profile.name}</strong>
            <p>{profile.role[siteLanguage]}</p>
            <p>{profile.intro[siteLanguage]}</p>
          </div>
          <div className={styles.sampleBody}>
            {photoUrl && <div className={styles.avatar} role="img" aria-label="Foto de perfil"
              style={{backgroundImage:`url("${photoUrl}")`}}/>}
            <p>{profile.bio[siteLanguage]}</p>
            {projects.map((project,index)=><article key={index}>
              <strong>{project.title || 'Nuevo proyecto'}</strong>
              {index===0 && <small>{siteLanguage==='es'?'Destacado':'Featured'}</small>}
              <p>{project.description[siteLanguage]}</p>
            </article>)}
          </div>
        </div>
        </div>);

  return <div className={styles.workspace}>
    {cropSource && <PhotoCropper src={cropSource} onApply={applyCrop} onCancel={()=>setCropSource('')}/>}
    <div className={styles.intro}>
      <p className={styles.eyebrow}>{local?'Edición local':'Edición privada'}</p>
      <h1>Editor del portafolio</h1>
      <p>Edita tu sitio y genera el currículum con los mismos datos.</p>
    </div>
    <div className={styles.toolbar}>
      <nav className={styles.tabs} aria-label="Secciones del editor">
        {sections.map(item=><button type="button" key={item} aria-current={item===section?'page':undefined}
          onClick={()=>{setSection(item);setMessage(undefined);}}>{item}</button>)}
      </nav>
      <div className={styles.save}>
        <span className={styles.saveState} data-dirty={dirty} role="status">{dirty?'Cambios pendientes':'Al día'}</span>
        <button className={styles.primary} type="submit" form="portfolio-editor" disabled={!dirty || Boolean(operation)}>
          {operation==='save'?'Guardando…':local?'Guardar cambios':'Publicar cambios'}
        </button>
      </div>
    </div>
    {message && <p className={styles.feedback} role={message.error?'alert':'status'}>{message.text}</p>}
    <div className={styles.layout}>
      <form id="portfolio-editor" className={styles.form} onSubmit={save} noValidate onChange={clearPreview}>
        <div className={styles.heading}><h2>{section}</h2></div>
        <fieldset className={styles.fields} disabled={Boolean(operation)}>
          <section hidden={section!=='Perfil'} className={styles.section}>
            <div className={styles.photo}>
              <div className={styles.avatar}
                style={photoUrl ? {backgroundImage:`url("${photoUrl}")`} : undefined}
                role="img" aria-label={photo || profile.photo ? 'Foto de perfil' : 'Silueta de perfil'}>
                {!photo && !profile.photo && <span aria-hidden="true">AD</span>}
              </div>
              <div>
                <h3>Foto de perfil</h3>
                <p>{photo ? 'Foto ajustada, pendiente de guardar.' : 'JPEG, PNG o WebP.'}</p>
                <div className={styles.photoActions}>
                  <label className={styles.fileButton}>
                    <span>{photo || profile.photo ? 'Cambiar foto' : 'Subir foto'}</span>
                    <input type="file" accept="image/jpeg,image/png,image/webp"
                      onChange={event=>{const file=event.target.files?.[0];if (file) setCropSource(URL.createObjectURL(file));event.target.value='';}}/>
                  </label>
                  {photoUrl && <button type="button" onClick={()=>setCropSource(photo?.source || recent?.source || photoUrl)}>Ajustar</button>}
                  {(photo || profile.photo) && <button type="button" onClick={()=>{setPhoto(undefined);updateProfile({photo:''});}}>Quitar foto</button>}
                </div>
              </div>
            </div>
            <div className="editor-pair">
              <Field label="Nombre público" value={profile.name} change={name=>updateProfile({name})}/>
              <Field label="Nombre legal (solo en el CV)" value={profile.legalName ?? ''} change={legalName=>updateProfile({legalName})} optional/>
            </div>
            <div className="editor-pair">
              <Field label="Correo público" type="email" value={profile.email} change={email=>updateProfile({email})}/>
              <Field label="Perfil de GitHub" type="url" value={profile.github} change={github=>updateProfile({github})}/>
            </div>
            <div className="editor-pair">
              <Field label="Perfil de LinkedIn" type="url" value={profile.linkedin ?? ''} change={linkedin=>updateProfile({linkedin})} optional/>
              <Field label="Sitio del portafolio" type="url" value={profile.website ?? ''} change={website=>updateProfile({website})} optional/>
            </div>
            <div className="editor-pair">
              <Field label="Ubicación" value={profile.location ?? ''} change={location=>updateProfile({location})} optional/>
              <Field label="Teléfono (CV y portada)" type="tel" value={profile.phone ?? ''} change={phone=>updateProfile({phone})} optional/>
            </div>
            <Translation label="Rol profesional" value={profile.role} change={role=>updateProfile({role})}/>
            <Translation label="Presentación" value={profile.intro} change={intro=>updateProfile({intro})} multiline/>
            <Translation label="Sobre mí" value={profile.bio} change={bio=>updateProfile({bio})} multiline/>
          </section>
          <section hidden={section!=='Proyectos'} className={styles.section}>
            <Items order title="Proyectos del portafolio" items={projects} heading={project=>project.title}
              create={()=>({title:'',repo:'',symbol:'↗',workflow:bilingual(),summary:bilingual(),description:bilingual(),features:{es:[],en:[]},tags:[]})}
              change={projects=>{setDraft({...draft,projects});clearPreview();}}>
              {(project,update)=><>
                <div className="editor-pair"><Field label="Nombre" value={project.title} change={title=>update({...project,title})}/>
                  <Field label="Repositorio de GitHub" value={project.repo} change={repo=>update({...project,repo})}/></div>
                <div className="editor-pair"><Field label="Símbolo de portada" value={project.symbol} change={symbol=>update({...project,symbol})}/>
                  <Field label="Demo en línea" type="url" value={project.demo ?? ''} change={demo=>update({...project,demo})} optional/></div>
                <Field label="Captura para el portafolio impreso (ruta en public, p. ej. /projects/dexflow.webp)" value={project.image ?? ''} change={image=>update({...project,image})} optional/>
                <Field label="Logo (ruta en public)" value={project.logo ?? ''} change={logo=>update({...project,logo})} optional/>
                <Field label="Enlace del repositorio (solo si no está en tu cuenta)" type="url" value={project.repoUrl ?? ''} change={repoUrl=>update({...project,repoUrl})} optional/>
                {([['problem','Caso de estudio: problema (vacío = lista compacta)'],['work','Caso de estudio: mi trabajo'],['result','Caso de estudio: resultado']] as const).map(([key,label])=>{
                  const caseStudy = project.caseStudy ?? {problem:bilingual(),work:bilingual(),result:bilingual()};
                  return <Translation key={key} label={label} value={caseStudy[key]} change={value=>update({...project,caseStudy:{...caseStudy,[key]:value}})} multiline/>;
                })}
                <label><input type="checkbox" checked={project.inResume !== false} onChange={event=>update({...project,inResume:event.target.checked})}/> <span>Incluir en el CV</span></label>
                <Translation label="Flujo de trabajo" value={project.workflow} change={workflow=>update({...project,workflow})}/>
                <Translation label="Subtítulo" value={project.summary} change={summary=>update({...project,summary})}/>
                <Translation label="Descripción" value={project.description} change={description=>update({...project,description})} multiline/>
                <ListField label="Tecnologías" value={project.tags} change={tags=>update({...project,tags})}/>
                <div className="editor-pair">
                  <ListField label="Detalles técnicos en español" value={project.features.es} change={es=>update({...project,features:{...project.features,es}})}/>
                  <ListField label="Detalles técnicos en inglés" value={project.features.en} change={en=>update({...project,features:{...project.features,en}})}/>
                </div>
              </>}
            </Items>
          </section>
          <section hidden={section!=='Currículum'} className={styles.section}>
            <Translation label="Formación" value={profile.education} change={education=>updateProfile({education})}/>
            <Translation label="Idiomas" value={profile.languages ?? bilingual()} change={languages=>updateProfile({languages})}/>
            <Translation label="Modalidad de trabajo" value={profile.availability ?? bilingual()} change={availability=>updateProfile({availability})}/>
            <Items title="Experiencia" items={profile.experience} heading={entry=>entry.organization}
              create={()=>({organization:'',period:'',title:bilingual(),description:bilingual(),logo:'',tags:[] as string[]})}
              change={experience=>{updateProfile({experience});clearPreview();}}>
              {(entry,update)=><>
                <div className="editor-pair"><Field label="Organización" value={entry.organization} change={organization=>update({...entry,organization})}/>
                <Field label="Período" value={entry.period} change={period=>update({...entry,period})}/></div>
                <Field label="Logo (ruta en public, p. ej. /logos/uta.png)" value={entry.logo ?? ''} change={logo=>update({...entry,logo})} optional/>
                <ListField label="Tecnologías" value={entry.tags ?? []} change={tags=>update({...entry,tags})}/>
                <Translation label="Puesto" value={entry.title} change={title=>update({...entry,title})}/>
                <Translation label="Descripción" value={entry.description} change={description=>update({...entry,description})} multiline/>
              </>}
            </Items>
            <Items title="Cursos y certificaciones" items={profile.certifications} heading={entry=>entry.name}
              create={()=>({name:'',issuer:'',date:'',logo:''})}
              change={certifications=>{updateProfile({certifications});clearPreview();}}>
              {(entry,update)=><>
                <Field label="Nombre" value={entry.name} change={name=>update({...entry,name})}/>
                <div className="editor-pair"><Field label="Institución" value={entry.issuer} change={issuer=>update({...entry,issuer})}/>
                <Field label="Fecha" value={entry.date} change={date=>update({...entry,date})}/></div>
                <Field label="Logo (ruta en public)" value={entry.logo ?? ''} change={logo=>update({...entry,logo})} optional/>
              </>}
            </Items>
            <Items title="Habilidades" items={profile.skills} heading={skill=>skill.title.es}
              create={()=>({title:bilingual(),description:bilingual(),tools:[]})}
              change={skills=>{updateProfile({skills});clearPreview();}}>
              {(skill,update)=><>
                <Translation label="Grupo" value={skill.title} change={title=>update({...skill,title})}/>
                <Translation label="Descripción" value={skill.description} change={description=>update({...skill,description})} multiline/>
                <ListField label="Tecnologías" value={skill.tools} change={tools=>update({...skill,tools})}/>
              </>}
            </Items>
            <div className={styles.previewControls}>
              <label><span>Idioma del PDF</span><select value={language} onChange={event=>setLanguage(event.target.value==='en'?'en':'es')}>
                <option value="es">Español</option><option value="en">Inglés</option>
              </select></label>
              <button type="button" onClick={preview}>{operation==='preview'?'Generando…':'Previsualizar CV'}</button>
              {pdfUrl && <a href={pdfUrl} target="_blank" rel="noreferrer">Abrir PDF ↗</a>}
            </div>
            {pdfUrl && <iframe className={styles.preview} title="Vista previa del currículum" src={pdfUrl}/>}
          </section>
        </fieldset>
      </form>
      <aside className={styles.sitePreview} aria-label="Vista previa del portafolio">
        <div className={styles.previewHeading}>
          <h2>Vista previa</h2>
          <button className={styles.previewAction} type="button" aria-haspopup="dialog"
            onClick={()=>previewDialog.current?.showModal()}>
            Ampliar <span aria-hidden="true">⤢</span>
          </button>
        </div>
        {previewControls}
        {previewStage}
      </aside>
      <dialog ref={previewDialog} className={styles.previewDialog} aria-labelledby="expanded-preview-title">
        <div className={styles.dialogHeader}>
          <h2 id="expanded-preview-title">Vista previa del borrador</h2>
          <button className={styles.previewAction} type="button" onClick={()=>previewDialog.current?.close()}>
            Cerrar <span aria-hidden="true">×</span>
          </button>
        </div>
        {previewControls}
        {previewStage}
      </dialog>
    </div>
  </div>;
}
