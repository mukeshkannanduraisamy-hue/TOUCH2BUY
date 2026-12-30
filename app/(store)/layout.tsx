import { SiteFrame } from "@/components/SiteFrame";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame>{children}</SiteFrame>;
}
