"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { inr } from "@/lib/format";
import { stillOf, type leadPiece } from "@/lib/hero";
import { useStage } from "@/lib/stage";
import { Magnet } from "./Magnet";
import { MovingCloth } from "./MovingCloth";

/** The first screen of a shop with its own products: its newest piece, in the photo the shop took, on the brand's satin. */
export function PlainHero({ title, line, lead }: { title: string; line: string; lead: NonNullable<ReturnType<typeof leadPiece>> }) {
  const box = useRef<HTMLElement>(null);
  useStage(box, "Rani");
  return (
    <section ref={box} className="hero hero-own" id="hero" aria-labelledby="hero-title" data-look="Rani">
      <MovingCloth kind="Rani" around className="hero-cloth"><Image className="hero-still is-now" src={stillOf("Rani")} alt="" fill sizes="100vw" preload /></MovingCloth>
      <div className="hero-own-in">
        <div className="hero-say">
          <h1 className="hero-title" id="hero-title"><span className="hero-word"><span>{title}</span></span></h1>
          <p className="hero-line">{line}</p>
          <div className="hero-go"><Magnet><Link className="btn btn-light" href="/shop">See all products</Link></Magnet>{lead.fresh && <Link className="btn btn-clear" href="/shop?sort=new">New arrivals</Link>}</div>
        </div>
        <Link className="hero-own-photo" href={lead.href}>
          <span className="photo"><Image src={lead.photo.src} alt={lead.photo.alt} fill sizes="(min-width: 1024px) 420px, 60vw" preload /></span>
          <span className="hero-own-name">{lead.product.name}<b>{inr(lead.product.price)}</b></span>
        </Link>
      </div>
    </section>
  );
}
