'use client';

import {useEffect, useRef, useState, type KeyboardEvent, type PointerEvent} from 'react';
import styles from './Admin.module.css';

// Same proportion as the portrait arch on the site; the résumé uses the top square.
const width = 800;
const height = 940;

export function PhotoCropper({src, onApply, onCancel}: {src: string; onApply: (file: File) => void; onCancel: () => void}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{x: number; y: number} | null>(null);
  const [image, setImage] = useState<HTMLImageElement>();
  const [view, setView] = useState({x: 0, y: 0, zoom: 1});
  const [failed, setFailed] = useState(false);

  useEffect(() => { dialog.current?.showModal(); }, []);

  useEffect(() => {
    const next = new window.Image();
    next.onload = () => setImage(next);
    next.onerror = () => setFailed(true);
    next.src = src;
  }, [src]);

  useEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context || !image) return;
    const scale = Math.max(width/image.naturalWidth, height/image.naturalHeight)*view.zoom;
    const drawWidth = image.naturalWidth*scale;
    const drawHeight = image.naturalHeight*scale;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, (width-drawWidth)/2+view.x, (height-drawHeight)/2+view.y, drawWidth, drawHeight);
  }, [image, view]);

  // Keeps part of the picture inside the frame.
  const move = (dx: number, dy: number) => setView(old => ({...old,
    x: Math.max(-width/2, Math.min(width/2, old.x+dx)),
    y: Math.max(-height/2, Math.min(height/2, old.y+dy)),
  }));

  function dragTo(event: PointerEvent<HTMLCanvasElement>) {
    if (!drag.current) return;
    const ratio = width/event.currentTarget.clientWidth;
    move((event.clientX-drag.current.x)*ratio, (event.clientY-drag.current.y)*ratio);
    drag.current = {x: event.clientX, y: event.clientY};
  }

  function nudge(event: KeyboardEvent) {
    const step = event.shiftKey ? 40 : 10;
    const delta = ({ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step]} as Record<string, number[]>)[event.key];
    if (!delta) return;
    event.preventDefault();
    move(delta[0], delta[1]);
  }

  function apply() {
    // WebP keeps transparency; browsers that cannot encode it return PNG, which the server also accepts.
    canvas.current?.toBlob(blob => {
      if (blob) onApply(new File([blob], 'retrato.'+blob.type.split('/')[1], {type: blob.type}));
    }, 'image/webp', .92);
  }

  return <dialog ref={dialog} className={styles.cropper} aria-labelledby="cropper-title" onClose={onCancel}>
    <h2 id="cropper-title">Ajustar foto</h2>
    <p>Arrastra la imagen o usa las flechas del teclado. El círculo marca lo que aparece en el CV.</p>
    {failed ? <p role="alert">No se pudo abrir la imagen.</p> : <div className={styles.cropFrame}>
      <canvas ref={canvas} width={width} height={height} tabIndex={0} aria-label="Posición de la foto" onKeyDown={nudge}
        onPointerDown={event => {drag.current = {x: event.clientX, y: event.clientY}; event.currentTarget.setPointerCapture(event.pointerId);}}
        onPointerMove={dragTo} onPointerUp={() => {drag.current = null;}} onPointerCancel={() => {drag.current = null;}}/>
      <span aria-hidden="true"/>
    </div>}
    <label>Zoom
      <input type="range" min="0.6" max="3" step="0.01" value={view.zoom}
        onChange={event => setView(old => ({...old, zoom: Number(event.target.value)}))}/>
    </label>
    <div className={styles.cropActions}>
      <button type="button" onClick={() => setView({x: 0, y: 0, zoom: 1})}>Restablecer</button>
      <button type="button" onClick={onCancel}>Cancelar</button>
      <button type="button" className={styles.primary} disabled={!image} onClick={apply}>Usar esta foto</button>
    </div>
  </dialog>;
}
