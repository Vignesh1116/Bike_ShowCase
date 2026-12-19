# KTM Bikeville — Coimbatore Showroom

A one-page, scroll-driven 3D motorcycle showroom website for **KTM Bikeville (Avinashi Road, Coimbatore)**, built with Next.js (App Router), React, plain CSS, GSAP, Lenis, and direct Three.js with custom GLSL shaders.

Inspired by the design and specifications in [alagappan567/ktm-bikeville-showcase](https://github.com/alagappan567/ktm-bikeville-showcase).

## Features

- **Preloader & Floating Header**: Animated KTM Bikeville intro, floating pill navigation with sliding active/hover pills, scroll progress line, Bikes dropdown panel, cart badge, and mobile navigation sheet.
- **Showroom Walk-in Hero**: 4-screen scroll-driven transition from the night exterior into the showroom interior with four narrative messages and animated odometer stats.
- **3D Showroom & Configurator (`three.js` + GLSL)**:
  - Five KTM motorcycles (`RC 390`, `390 Enduro R`, `350 EXC-F`, `1390 Super Duke R`, `1290 Super Adventure S`) ride in and park on illuminated slots.
  - Custom GLSL paint-repainting shader across four finishes (`Factory orange`, `Stealth black`, `Podium white`, `Factory blue`).
  - Three complete lighting setups (`Studio`, `Sunset`, `Night`) with dynamic slat wall, glossy floor pool, ceiling rails, and headlight glow.
  - Giant rising model numeral, drag-to-orbit camera, spec rows, and direct cart integration.
- **Riders Gallery**: 80m winding Three.js corridor with four themed rooms (`Dirt`, `Track`, `Street`, `Trust`), wall murals, framed action photos, bikes on plinths that turn toward the viewer, and room jump plates.
- **Offers Band & Leaning Doors**: Velocity-reactive tilted marquee and five leaning garage doors (`Adventure`, `Naked`, `Enduro`, `Street`, `Touring`) with stretching typography and duotone-to-color bike reveals.
- **Engineering View**: Scroll-driven exploded view with staged captions.
- **Rider Blogs & Reel Viewer**: Curved 3D carousel wheel with drag/pause/arrow controls and a full-screen reel viewer that opens the featured bike directly in the configurator.
- **Trade Section**: Diagonal split buy/sell showcase that expands dynamically on hover.
- **Footer**: Orange metal plate with hex bolts, chrome sweeping text, RC 390 ride-in, wheelie animation on hover, **Coimbatore showroom** details, and official **KTM India** social media links.
- **Cart Drawer**: Shared browser-side cart store with odometer totals, edit (re-opens configurator), remove, and empty states.

## Showroom & Socials

**KTM Bikeville — Avinashi Road**  
500, Avinashi Road, Nava India  
Peelamedu, Coimbatore, TN 641004  

- **Hours**: Mon–Fri 9am–8pm | Sat–Sun 10am–6pm
- **Instagram**: [@ktm_india](https://www.instagram.com/ktm_india/)
- **Facebook**: [/indiaktm](https://www.facebook.com/indiaktm/)
- **X (Twitter)**: [@india_ktm](https://twitter.com/india_ktm)
- **YouTube**: [@KTMIndia-ReadyToRace](https://www.youtube.com/@KTMIndia-ReadyToRace)

## Tech Stack

- **Framework**: Next.js 15 (App Router), React 19, TypeScript
- **Styling**: Plain CSS per component with Saira variable width font (`wdth` 50–125)
- **3D & Shaders**: Three.js (direct API, custom GLSL shaders)
- **Motion & Scroll**: GSAP + ScrollTrigger, Lenis smooth scroll

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```text
├── public/
│   └── images/          # Showroom, gallery, reel, engineering & bike cutouts
└── src/
    ├── app/             # layout.tsx, page.tsx, globals.css
    ├── components/      # Preloader, Header, Hero, Showroom, RidersGallery,
    │                    # OffersBand, TypesDoors, Engineering, RiderBlogs,
    │                    # Trade, Footer, CartPanel, MovingText, Button, SmoothScroll
    ├── data/            # bikes.ts (specs, prices, finishes, offers, reels, gallery)
    └── lib/             # cart.ts, scroll.ts, openBike.ts
```
