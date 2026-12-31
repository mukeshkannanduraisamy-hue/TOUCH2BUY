import Image from "next/image";
import Link from "next/link";
import { inr } from "@/lib/format";
import { WALL, type leadPiece } from "@/lib/hero";
import { Magnet } from "./Magnet";

/** The first screen of a shop with its own products: its newest piece, in the photo the shop took. */
export function PlainHero({ title, line, lead }: { title: string; line: string; lead: NonNullable<ReturnType<typeof leadPiece>> }) {
  return (
    <section className="hero hero-own" id="hero" aria-labelledby="hero-title">
      <div className="hero-wall"><div><Image src={WALL.src} alt="" fill sizes="100vw" preload /></div></div>
      <div className="wrap hero-own-in">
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
