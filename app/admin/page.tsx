import type { Metadata } from "next";
import { AdminDemoView } from "@/components/AdminDemoView";
import { SiteFrame } from "@/components/SiteFrame";
import {
  computeDemoAdminSnapshot,
  demoCoupons,
  demoCustomers,
  demoOrders,
  demoProducts,
  variantSku,
} from "@/lib/demo-data";

export const metadata: Metadata = {
  title: "Admin Dashboard (DEMO)",
  robots: { index: false, follow: false },
};

export default function AdminDemoPage() {
  const snapshot = computeDemoAdminSnapshot();
  const inventory = demoProducts.flatMap((p) =>
    Object.entries(p.stock).flatMap(([colour, sizes]) =>
      Object.entries(sizes).map(([size, stock]) => ({
        productId: p.id,
        slug: p.slug,
        name: p.name,
        category: p.category,
        sku: variantSku(p, colour, size),
        colour,
        size,
        stock,
        price: p.price,
      })),
    ),
  );

  return (
    <SiteFrame>
      <AdminDemoView
        snapshot={snapshot}
        inventory={inventory}
        orders={demoOrders}
        customers={demoCustomers}
        coupons={demoCoupons}
      />
    </SiteFrame>
  );
}
