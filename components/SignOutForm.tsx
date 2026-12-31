"use client";

import { signOut } from "@/app/actions/account";
import { leaveWishlist } from "@/lib/wish-sync";

/** Holds the button that signs out. What belongs to the account leaves this device with it. */
export const SignOutForm = ({ className, children }: { className?: string; children: React.ReactNode }) => <form action={signOut} onSubmit={leaveWishlist} className={className}>{children}</form>;
