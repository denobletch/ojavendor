
import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import "./customer-dashboard.css";

export default async function CustomerDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getSession();

  if (!user) {
    redirect("/auth");
  }

  if (user.role !== "customer") {
    redirect(user.role === "vendor" ? "/dashboard/vendor" : "/auth");
  }

  return <>{children}</>;
}
