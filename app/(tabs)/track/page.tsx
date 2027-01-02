import type { Metadata } from "next";
import { Row } from "@/components/Row";
import { TrackForm } from "@/components/TrackForm";

export const metadata: Metadata = { title: "Track an order", referrer: "no-referrer" };

export default function TrackPage() {
  return (
    <div className="wrap page"><h1>Track an order</h1>
      <div className="track">
        <div><TrackForm /></div>
        <section aria-labelledby="track-more"><h2 id="track-more">Something else about an order?</h2>
          <ul className="rows">
            <Row icon="truck" href="/shipping" title="Shipping" note="Charges, delivery dates and Cash on Delivery" />
            <Row icon="rotate-ccw" href="/returns" title="Returns and exchanges" note="How to send something back" />
            <Row icon="user" href="/account" title="Account" note="What this device and your account remember" />
            <Row icon="circle-help" href="/help" title="Help" note="Questions, answers and contact" />
          </ul>
        </section>
      </div>
    </div>
  );
}
