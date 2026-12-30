import { SiteFrame } from "@/components/SiteFrame";

export default function TabsLayout({ children }: { children: React.ReactNode }) {
  return <SiteFrame tabs>{children}</SiteFrame>;
}
