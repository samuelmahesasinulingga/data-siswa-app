import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans selection:bg-indigo-500 selection:text-white">
      {/* Dynamic Sidebar — tetap gelap */}
      <Sidebar
        user={{
          username: user.username,
          role: user.role,
          name: user.name || "User",
        }}
      />

      {/* Main Container — tema terang */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50">
        {/* Header (Desktop) */}
        <header className="hidden lg:flex items-center justify-between px-8 py-5 border-b border-gray-200 bg-white sticky top-0 z-30 shadow-sm">
          <div className="flex flex-col">
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Sistem Informasi Sekolah
            </h2>
            <span className="text-[10px] text-gray-400 mt-0.5">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
              Serverless Online
            </span>
          </div>
        </header>

        {/* Children content area */}
        <div className="flex-1 p-6 lg:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
