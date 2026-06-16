"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  return (
    <Button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="bg-transparent text-slate-600 border border-slate-200 hover:bg-slate-100 hover:text-slate-900 shadow-none"
    >
      Logout
    </Button>
  );
}
