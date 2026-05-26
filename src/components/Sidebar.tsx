"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  GraduationCap,
  LayoutDashboard,
  Users,
  Briefcase,
  Layers,
  LogOut,
  Menu,
  X,
  User as UserIcon,
} from "lucide-react";

interface SidebarProps {
  user: {
    username: string;
    role: "admin" | "guru" | "siswa";
    name: string;
  };
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (confirm("Apakah Anda yakin ingin keluar?")) {
      setLoggingOut(true);
      try {
        const res = await fetch("/api/auth/logout", { method: "POST" });
        if (res.ok) {
          router.push("/login");
          router.refresh();
        }
      } catch (err) {
        console.error("Gagal logout:", err);
      } finally {
        setLoggingOut(false);
      }
    }
  };

  const links = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["admin", "guru", "siswa"],
    },
    {
      name: "Data Guru",
      href: "/dashboard/guru",
      icon: Briefcase,
      roles: ["admin"],
    },
    {
      name: "Data Kelas",
      href: "/dashboard/kelas",
      icon: Layers,
      roles: ["admin"],
    },
    {
      name: "Data Siswa",
      href: "/dashboard/siswa",
      icon: Users,
      roles: ["admin"],
    },
    {
      name: "Siswa Wali Kelas",
      href: "/dashboard/data-siswa",
      icon: Users,
      roles: ["guru"],
    },
  ];

  const filteredLinks = links.filter((link) => link.roles.includes(user.role));

  const roleLabels = {
    admin: { label: "Administrator", color: "from-amber-600 to-orange-600 shadow-amber-950/40 text-amber-100" },
    guru: { label: "Guru Pengajar", color: "from-blue-600 to-indigo-600 shadow-blue-950/40 text-blue-100" },
    siswa: { label: "Siswa", color: "from-emerald-600 to-teal-600 shadow-emerald-950/40 text-emerald-100" },
  };

  const labelConfig = roleLabels[user.role] || roleLabels.siswa;

  return (
    <>
      {/* Mobile Toggle Bar */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-zinc-950 border-b border-zinc-900 sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-6 h-6 text-indigo-400" />
          <span className="font-bold text-white text-lg tracking-tight">EduManage</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-900 transition-colors"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Backdrop Overlay on Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 w-64 bg-zinc-950 lg:bg-zinc-950/80 border-r border-zinc-900 p-6 flex flex-col justify-between z-45 transition-transform duration-300 lg:translate-x-0 lg:sticky lg:h-screen lg:top-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-8">
          {/* Logo / Header */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-white text-lg tracking-tight leading-tight">EduManage</span>
              <span className="text-[10px] font-semibold text-zinc-500 tracking-wider uppercase">Sistem Data</span>
            </div>
          </div>

          {/* User Profile Info Card */}
          <div className="bg-zinc-900/40 border border-zinc-900 rounded-2xl p-4 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 mb-3 shadow-inner">
              <UserIcon className="w-6 h-6" />
            </div>
            <span className="font-semibold text-sm text-zinc-200 truncate w-full">{user.name}</span>
            <span className="text-[10px] text-zinc-500 mb-3 block truncate w-full">@{user.username}</span>
            <span
              className={`text-[9px] font-bold py-1 px-2.5 rounded-full uppercase tracking-wider bg-gradient-to-r shadow ${labelConfig.color}`}
            >
              {labelConfig.label}
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <span className="text-[10px] font-bold text-zinc-600 tracking-widest uppercase px-3 block mb-2">
              Menu Utama
            </span>
            {filteredLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all group relative overflow-hidden ${
                    isActive
                      ? "text-white bg-indigo-600/10 border border-indigo-500/20 shadow-md shadow-indigo-500/5"
                      : "text-zinc-400 hover:text-zinc-200 border border-transparent hover:bg-zinc-900/50"
                  }`}
                >
                  {isActive && (
                    <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-indigo-500 rounded-r-md" />
                  )}
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? "text-indigo-400" : "text-zinc-500 group-hover:text-zinc-400"
                    }`}
                  />
                  {link.name}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Logout Section */}
        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center justify-center gap-3 w-full px-4 py-3 bg-zinc-900/30 border border-zinc-900 hover:border-rose-500/30 hover:bg-rose-950/10 hover:text-rose-400 rounded-xl text-sm font-medium text-zinc-400 transition-all cursor-pointer group"
        >
          <LogOut className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          <span>Keluar Aplikasi</span>
        </button>
      </aside>
    </>
  );
}
