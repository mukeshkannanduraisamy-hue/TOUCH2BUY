"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HERO_BANNERS } from "@/lib/pictures";
import { Icon } from "./Icon";

/** Campaign hero carousel with manual prev/next controls and dot navigation. */
export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const total = HERO_BANNERS.length;
  const slide = HERO_BANNERS[index];

  const prev = () => setIndex((i) => (i - 1 + total) % total);
  const next = () => setIndex((i) => (i + 1) % total);

  return (
    <section
      className="hero-carousel"
      id="banner"
      aria-roledescription="carousel"
      aria-label="Featured fashion collections"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") prev();
        if (e.key === "ArrowRight") next();
      }}
    >
      <div className="hero-slide" role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${total}: ${slide.kicker}`}>
        <div className="hero-media">
          <Image
            key={slide.id}
            src={slide.photo.src}
            alt={slide.photo.alt}
            fill
            sizes="100vw"
            preload={index === 0}
          />
          <div className="hero-scrim" aria-hidden="true" />
        </div>
        <div className="hero-over">
          <div className="hero-copy">
            <p className="kicker">{slide.kicker}</p>
            <h1>{slide.title}</h1>
            <p>{slide.body}</p>
            <div className="hero-ctas">
              <Link className="btn" href={slide.primaryCta.href}>
                {slide.primaryCta.label}
                <Icon name="arrow-right" />
              </Link>
              <Link className="btn btn-line" href={slide.secondaryCta.href}>
                {slide.secondaryCta.label}
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="hero-ctrl">
        <button type="button" onClick={prev} aria-label="Previous campaign slide">
          <Icon name="chevron-left" />
        </button>
        <div className="hero-dots" role="tablist" aria-label="Campaign slides">
          {HERO_BANNERS.map((b, i) => (
            <button
              key={b.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Show slide ${i + 1}: ${b.kicker}`}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <button type="button" onClick={next} aria-label="Next campaign slide">
          <Icon name="chevron-right" />
        </button>
      </div>
    </section>
  );
}
