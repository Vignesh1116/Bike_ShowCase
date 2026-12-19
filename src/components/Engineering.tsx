'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ENGINEERING_CAPTIONS } from '@/data/bikes';
import { Headline, Paragraph } from './MovingText';
import './Engineering.css';

export function Engineering() {
  const trackRef = useRef<HTMLElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onScroll = () => {
      const rect = track.getBoundingClientRect();
      const max = Math.max(1, rect.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / max));

      if (imgRef.current) {
        const isNarrow = window.innerWidth < 768;
        const scale = isNarrow ? 1.18 + Math.sin(p * Math.PI) * 0.1 : 1.0 + Math.sin(p * Math.PI) * 0.12;
        const panX = isNarrow ? (0.5 - p) * 26 : (0.5 - p) * 6;
        imgRef.current.style.transform = `scale(${scale.toFixed(4)}) translate3d(${panX.toFixed(2)}%, 0, 0)`;
      }

      if (p < 0.34) setActiveIdx(0);
      else if (p < 0.67) setActiveIdx(1);
      else setActiveIdx(2);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section id="engineering" ref={trackRef} className="eng-track" aria-label="KTM Engineering">
      <div className="eng-pin">
        <img
          ref={imgRef}
          src="/images/engineering-exploded.jpg"
          alt="Exploded view of KTM naked sportbike engineering"
          className="eng-media"
        />
        <div className="eng-vignette" aria-hidden="true" />

        <div className="eng-captions">
          {ENGINEERING_CAPTIONS.map((cap, i) => (
            <div key={cap.headline} className={`eng-caption ${activeIdx === i ? 'is-active' : ''}`}>
              <Headline text={cap.headline} active={activeIdx === i} className="eng-title" />
              <Paragraph text={cap.body} active={activeIdx === i} className="eng-body" />
            </div>
          ))}
        </div>

        <div className="eng-steps" aria-hidden="true">
          {ENGINEERING_CAPTIONS.map((cap, i) => (
            <div key={cap.headline} className={`eng-step ${i <= activeIdx ? 'is-active' : ''}`}>
              <span />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
