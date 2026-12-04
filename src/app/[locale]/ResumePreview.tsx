'use client';

import {useId, useRef, useState} from 'react';
import type {ContentLocale} from '@/data/portfolio-schema';
import styles from './ResumePreview.module.css';

export function ResumePreview({locale}: {locale: ContentLocale}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [documentLocale, setDocumentLocale] = useState(locale);
  const t = (es: string, en: string) => locale === 'es' ? es : en;
  const pdf = '/cv/'+documentLocale;
  const inlinePdf = pdf+'?view=inline';

  return <>
    <button
      className={`button outline ${styles.trigger}`}
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        dialog.current?.showModal();
        setOpen(true);
      }}
    >{t('Ver CV','View résumé')} <span className={styles.eye} aria-hidden="true"/></button>

    <dialog ref={dialog} className={styles.dialog} aria-labelledby={titleId} onClose={() => setOpen(false)}>
      <div className={styles.heading}>
        <h2 id={titleId}>{t('Currículum','Résumé')}</h2>
        <button className={styles.close} type="button" onClick={() => dialog.current?.close()}>
          {t('Cerrar','Close')} <span aria-hidden="true">×</span>
        </button>
      </div>
      <div className={styles.toolbar}>
        <label className={styles.language}>
          {t('Idioma','Language')}
          <select value={documentLocale} onChange={event => setDocumentLocale(event.target.value === 'en' ? 'en' : 'es')}>
            <option value="es" lang="es">Español</option>
            <option value="en" lang="en">English</option>
          </select>
        </label>
        <div className={styles.links}>
          <a className={styles.openPdf} href={inlinePdf} target="_blank" rel="noopener noreferrer">
            {t('Abrir en otra pestaña','Open in a new tab')} <span aria-hidden="true">↗</span>
          </a>
          <a className={styles.download} href={pdf} download>
            {t('Descargar PDF','Download PDF')} <span aria-hidden="true">↓</span>
          </a>
        </div>
      </div>
      {open && <iframe className={styles.viewer} src={inlinePdf}
        title={t('Vista previa del currículum en ','Résumé preview in ')+(documentLocale === 'es' ? t('español','Spanish') : t('inglés','English'))}/>}
    </dialog>
  </>;
}
