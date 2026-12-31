import { InfoNav } from "@/components/InfoNav";

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="wrap page info-layout">
      <InfoNav />
      <article className="grid content-start gap-6">{children}</article>
    </div>
  );
}
