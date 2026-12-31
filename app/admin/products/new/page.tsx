import type { Metadata } from "next";
import { Office, PageHead } from "@/components/office/Office";
import { ProductForm } from "@/components/office/ProductForm";

export const metadata: Metadata = { title: "Add a product" };

export default function NewProductPage() {
  return <Office need="products">{async ({ may }) => <><PageHead title="Add a product" back={{ href: "/admin/products", name: "All products" }} note="Save it first, then add its photos and stock." /><ProductForm id={null} sold={0} start={{ name: "", category: "", fabric: "", brand: "", hsn: "", price: "", mrp: "", ...(may("money") && { cost: "" }), description: "", care: "", occasions: [], colours: [], sizes: [], active: false, isNew: true, isBest: false }} /></>}</Office>;
}
