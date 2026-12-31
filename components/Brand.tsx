import Image from "next/image";
import logo from "@/brand/logo/svg/touch2buy-logo.svg";
import { store } from "@/lib/config";

/** The shop's logo. It is a drawing: if the name in lib/config.ts changes, it needs a new one. */
export const Brand = () => <Image src={logo} alt={store.name} loading="eager" unoptimized />;
