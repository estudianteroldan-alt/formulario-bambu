import { Suspense } from "react";
import { connection } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import AdminDashboardClient from "@/components/AdminDashboardClient";

async function AdminEntry() {
  await connection();
  const authenticated = await isAdminAuthenticated();
  return <AdminDashboardClient initialAuthenticated={authenticated} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f5f8f5] text-sm text-slate-500">
          Cargando panel de administrador...
        </div>
      }
    >
      <AdminEntry />
    </Suspense>
  );
}
