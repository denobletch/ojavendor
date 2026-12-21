
import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import VendorShell from "./vendor-shell";

export default async function VendorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getSession();

  if (!user) {
    redirect("/auth");
  }

  if (user.role !== "vendor") {
    redirect(user.role === "customer" ? "/dashboard/customer" : "/auth");
  }

  return <VendorShell>{children}</VendorShell>;
}
