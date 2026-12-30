import { InfoNav } from "@/components/InfoNav";

export default function InfoLayout({ children }: { children: React.ReactNode }) {
  return <div className="wrap page info"><InfoNav /><article className="info-text">{children}</article></div>;
}
