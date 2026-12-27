'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';

type Slide = {title: string; image?: string; symbol: string; contain?: boolean};
type Labels = {region: string; previous: string; next: string; pause: string; play: string};

// Autoplay is the CSS animation of the active tab: hover, keyboard focus and open details pause it,
// and reduced motion removes it (see globals.css). Its end moves to the next slide.
export function Carousel({slides, labels, children}: {slides: Slide[]; labels: Labels; children: ReactNode}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {threshold: .35});
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  // On narrow screens the tab row scrolls sideways; keep the current one in view without moving the page.
  useEffect(() => {
    const bar = tabs.current;
    const tab = bar?.children[active] as HTMLElement | undefined;
    if (bar && tab) bar.scrollTo({left: tab.offsetLeft-(bar.clientWidth-tab.clientWidth)/2, behavior: 'smooth'});
  }, [active]);

  const offset = (index: number) => {
    const items = track.current!.children;
    return (items[index] as HTMLElement).offsetLeft-(items[0] as HTMLElement).offsetLeft;
  };

  function go(index: number) {
    const next = (index+slides.length)%slides.length;
    track.current?.scrollTo({left: offset(next), behavior: 'smooth'});
    setActive(next);
  }

  // Keeps the tabs in step when the visitor swipes.
  function settle() {
    const left = track.current!.scrollLeft;
    const nearest = slides.reduce((best, _, index) => Math.abs(offset(index)-left) < Math.abs(offset(best)-left) ? index : best, 0);
    setActive(nearest);
  }

  return <div ref={root} className="carousel" role="region" aria-roledescription="carousel" aria-label={labels.region}
    data-paused={paused || !visible || undefined}>
    <div className="carousel-tabs" ref={tabs}>
      {slides.map((slide, index) => <button type="button" key={slide.title} aria-pressed={index === active} onClick={() => go(index)}>
        {slide.image
          // eslint-disable-next-line @next/next/no-img-element -- tiny decorative thumbnail
          ? <img src={slide.image} alt="" loading="lazy" data-contain={slide.contain || undefined}/>
          : <span aria-hidden="true">{slide.symbol}</span>}
        {slide.title}
        {index === active && <i className="timer" aria-hidden="true" onAnimationEnd={() => go(active+1)}/>}
      </button>)}
    </div>
    <div className="carousel-track" ref={track} onScrollEnd={settle}>{children}</div>
    <div className="carousel-controls">
      <button type="button" aria-label={labels.previous} onClick={() => go(active-1)}>←</button>
      <button type="button" className="play" aria-label={paused ? labels.play : labels.pause} onClick={() => setPaused(!paused)}>{paused ? '▶' : '❚❚'}</button>
      <button type="button" aria-label={labels.next} onClick={() => go(active+1)}>→</button>
    </div>
  </div>;
}
