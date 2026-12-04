import type {ReactNode} from 'react';

type TextProps = {label:string; value:string; change:(value:string)=>void; multiline?:boolean; optional?:boolean; type?:string};

export function Field({label,value,change,multiline,optional,type='text'}: TextProps) {
  return <label>
    <span>{label}</span>
    {multiline
      ? <textarea value={value} onChange={event=>change(event.target.value)} rows={3} required={!optional}/>
      : <input type={type} value={value} onChange={event=>change(event.target.value)} required={!optional}/>}
  </label>;
}

export function Translation({label,value,change,multiline}: {
  label:string; value:{es:string;en:string}; change:(value:{es:string;en:string})=>void; multiline?:boolean;
}) {
  return <fieldset>
    <legend>{label}</legend>
    <div className="editor-pair">
      <Field label="Español" value={value.es} change={es=>change({...value,es})} multiline={multiline}/>
      <Field label="Inglés" value={value.en} change={en=>change({...value,en})} multiline={multiline}/>
    </div>
  </fieldset>;
}

export function ListField({label,value,change}: {label:string;value:string[];change:(value:string[])=>void}) {
  return <Field label={label+' (una por línea)'} value={value.join('\n')} change={text=>change(text.split('\n'))} multiline optional/>;
}

export function Items<T>({title,items,heading,create,change,children}: {
  title:string;items:T[];heading:(item:T)=>string;create:()=>T;change:(items:T[])=>void;
  children:(item:T,update:(item:T)=>void)=>ReactNode;
}) {
  return <section className="editor-items">
    <div className="editor-item-head"><h3>{title}</h3><button type="button" onClick={()=>change([...items,create()])}>+ Añadir</button></div>
    {items.length === 0 && <p>No hay entradas.</p>}
    {items.map((item,index)=><details key={index}>
      <summary>{heading(item) || 'Nueva entrada'}</summary>
      <div className="editor-detail">
        {children(item,next=>change(items.map((value,i)=>i===index?next:value)))}
        <button className="editor-remove" type="button" onClick={()=>change(items.filter((_,i)=>i!==index))}>Quitar entrada</button>
      </div>
    </details>)}
  </section>;
}
