"use client";

import React, { useState, useEffect } from "react";
import { Search, RefreshCw, Users, ShieldAlert, CheckCircle } from "lucide-react";

export default function GuruDataSiswaPage() {
  const [data, setData] = useState<{
    isWaliKelas: boolean;
    className: string | null;
    students: any[];
  }>({
    isWaliKelas: false,
    className: null,
    students: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/guru/siswa");
      if (!res.ok) {
        throw new Error("Gagal mengambil data siswa binaan.");
      }
      const result = await res.json();
      setData(result);
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan koneksi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(() => {
      fetchData();
    });
  }, []);

  const filteredStudents = data.students.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <Users className="w-6 h-6 text-indigo-500" />
            Siswa Binaan Kelas
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Daftar siswa resmi yang berada di bawah wewenang perwalian kelas Anda.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border border-gray-200 shadow-sm rounded-3xl p-16 flex flex-col items-center justify-center space-y-4">
          <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs text-gray-400">Memverifikasi status Wali Kelas...</span>
        </div>
      ) : error ? (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold rounded-xl leading-relaxed">
          {error}
        </div>
      ) : !data.isWaliKelas ? (
        <div className="bg-white border border-gray-200 shadow-sm rounded-3xl p-12 flex flex-col items-center justify-center text-center space-y-4 max-w-xl mx-auto">
          <div className="w-14 h-14 rounded-full bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h3 className="font-bold text-base text-gray-800">Akses Dibatasi</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Anda terdeteksi sebagai <strong>Bukan Wali Kelas</strong>. Menu Data Siswa binaan ini hanya dapat diakses oleh guru yang saat ini aktif ditugaskan sebagai Wali Kelas untuk kelas tertentu oleh Administrator.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Stats Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-gray-200 shadow-sm p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Kelas Perwalian</span>
                <span className="text-lg font-black text-gray-900 mt-1 block">Kelas {data.className}</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500">
                <CheckCircle className="w-5 h-5" />
              </div>
            </div>
            <div className="bg-white border border-gray-200 shadow-sm p-5 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Total Siswa Binaan</span>
                <span className="text-lg font-black text-gray-900 mt-1 block">{data.students.length} Orang</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500">
                <Users className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Control Bar */}
          <div className="flex items-center gap-3 bg-white border border-gray-200 shadow-sm rounded-2xl p-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                placeholder={`Cari siswa di kelas ${data.className}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-850 placeholder-gray-450 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
              />
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="p-2.5 bg-gray-100 border border-gray-200 rounded-xl hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-colors cursor-pointer active:scale-95"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Table Content */}
          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                    <th className="py-4 px-6 w-16">No</th>
                    <th className="py-4 px-6">Nama Siswa</th>
                    <th className="py-4 px-6 text-right w-36">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredStudents.length > 0 ? (
                    filteredStudents.map((student, idx) => (
                      <tr key={student.id} className="hover:bg-gray-50 group transition-colors">
                        <td className="py-4 px-6 font-medium text-gray-400">{idx + 1}</td>
                        <td className="py-4 px-6 font-bold text-gray-800 group-hover:text-gray-900 transition-colors">
                          {student.name}
                        </td>
                        <td className="py-4 px-6 text-right">
                          <span className="text-[9px] font-bold tracking-wider text-emerald-600 uppercase bg-emerald-50 border border-emerald-250 px-2 py-0.5 rounded-full">
                            Terdaftar
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={3} className="py-12 text-center text-gray-450">
                        Tidak ada siswa terdaftar atau cocok di kelas Anda.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
