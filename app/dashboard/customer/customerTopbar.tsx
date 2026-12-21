
import Link from "next/link";
import { Search, CircleHelp, Bell } from "lucide-react";

export default function CustomerTopbar() {
  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        left: "250px",
        height: "70px",
        background: "#ffffff",
        borderBottom: "1px solid #e7e9e4",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 36px",
        boxSizing: "border-box",
        zIndex: 10,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          color: "#777",
          fontSize: "13px",
        }}
      >
        <Search size={18} strokeWidth={1.8} />
        <span>Search OjaVendor</span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "24px",
          fontSize: "13px",
        }}
      >
        <Link
          href="/dashboard/customer/enquiries"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: "#52635c",
            textDecoration: "none",
          }}
        >
          <CircleHelp size={18} strokeWidth={1.8} />
          <span>Help &amp; support</span>
        </Link>

        <Link
          href="/dashboard/customer/enquiries"
          aria-label="View enquiry notifications"
          title="Enquiry notifications"
          style={{
            width: "38px",
            height: "38px",
            borderRadius: "50%",
            background: "#f5f7f4",
            color: "#17352d",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textDecoration: "none",
          }}
        >
          <Bell size={19} strokeWidth={1.8} />
        </Link>
      </div>
    </header>
  );
}
