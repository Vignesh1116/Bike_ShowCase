'use client';

import React, { useState } from 'react';
import { scrollToTarget } from '@/lib/scroll';
import { Button } from './Button';
import { Headline } from './MovingText';
import './Trade.css';

export function Trade() {
  const [hoverSide, setHoverSide] = useState<'none' | 'left' | 'right'>('none');

  return (
    <section
      id="trade"
      className={`trade-section ${hoverSide === 'left' ? 'hover-left' : hoverSide === 'right' ? 'hover-right' : ''}`}
      aria-label="Buy or sell your bike"
      onMouseLeave={() => setHoverSide('none')}
    >
      <div
        className="trade-side trade-side--left"
        onMouseEnter={() => setHoverSide('left')}
      >
        <img src="/images/trade-sell.jpg" alt="Sell your KTM motorcycle" className="trade-img" />
        <div className="trade-content">
          <Headline text="Want to sell your bike?" className="trade-title" />
          <p className="trade-desc">
            Get an instant valuation and trade in towards your next KTM.
          </p>
          <div>
            <Button label="Sell now" variant="dark" onClick={() => scrollToTarget('#contact')} />
          </div>
        </div>
      </div>

      <div
        className="trade-side trade-side--right"
        onMouseEnter={() => setHoverSide('right')}
      >
        <img src="/images/trade-buy.jpg" alt="Find your next KTM motorcycle" className="trade-img" />
        <div className="trade-content">
          <Headline text="Looking for a bike?" className="trade-title" />
          <p className="trade-desc">
            Browse our full KTM range and find the one that fits your ride.
          </p>
          <div>
            <Button label="Find a bike" variant="orange" onClick={() => scrollToTarget('#bikes')} />
          </div>
        </div>
      </div>
    </section>
  );
}
