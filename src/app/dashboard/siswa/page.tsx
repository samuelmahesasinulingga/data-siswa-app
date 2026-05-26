"use client";

import React, { useState, useEffect } from "react";
import { Plus, Search, Edit2, Trash2, X, RefreshCw, Users } from "lucide-react";

export default function SiswaAdminPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    class_id: 0,
    username: "",
    password: "",
  });
  const [saving, setSaving] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const resStudents = await fetch("/api/siswa");
      if (!resStudents.ok) throw new Error("Gagal mengambil data siswa.");
      const studentsData = await resStudents.json();
      setStudents(studentsData);

      const resClasses = await fetch("/api/kelas");
      if (!resClasses.ok) throw new Error("Gagal mengambil data kelas.");
      const classesData = await resClasses.json();
      setClasses(classesData);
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

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.class_name && s.class_name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleAddClick = () => {
    setEditingStudent(null);
    setFormData({ name: "", class_id: 0, username: "", password: "" });
    setError("");
    setIsModalOpen(true);
  };

  const handleEditClick = (student: any) => {
    setEditingStudent(student);
    setFormData({
      name: student.name,
      class_id: student.class_id || 0,
      username: student.username || "",
      password: "",
    });
    setError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const isEdit = !!editingStudent;
      const method = isEdit ? "PUT" : "POST";
      const payload = isEdit
        ? { id: editingStudent.id, user_id: editingStudent.user_id, ...formData }
        : formData;

      const res = await fetch("/api/siswa", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Gagal menyimpan data.");
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, userId: number) => {
    if (confirm("Apakah Anda yakin ingin menghapus siswa ini? Akun login terkait juga akan terhapus.")) {
      try {
        const res = await fetch(`/api/siswa?id=${id}&userId=${userId}`, { method: "DELETE" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Gagal menghapus data.");
        fetchData();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
            <Users className="w-6 h-6 text-indigo-500" />
            Data Siswa Sekolah
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Kelola data registrasi nama siswa, pembagian kelas, dan akun login sistem siswa.
          </p>
        </div>
        <button
          onClick={handleAddClick}
          className="flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-500/20 cursor-pointer active:scale-95 transition-all w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Siswa</span>
        </button>
      </div>

      {/* Control Bar */}
      <div className="flex items-center gap-3 bg-white border border-gray-200 shadow-sm rounded-2xl p-4">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Cari siswa berdasarkan Nama atau Kelas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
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

      {/* Table */}
      <div className="bg-white border border-gray-200 shadow-sm rounded-2xl overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center space-y-4">
            <svg className="animate-spin h-8 w-8 text-indigo-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span className="text-xs text-gray-400">Memuat data siswa...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                  <th className="py-4 px-6 w-16">No</th>
                  <th className="py-4 px-6">Nama Siswa</th>
                  <th className="py-4 px-6">Pendaftaran Kelas</th>
                  <th className="py-4 px-6">Username Login</th>
                  <th className="py-4 px-6 text-right w-36">Aksi</th>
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
                      <td className="py-4 px-6">
                        {student.class_name ? (
                          <span className="bg-indigo-50 text-indigo-600 border border-indigo-200 px-2 py-0.5 rounded text-[10px] font-bold">
                            Kelas {student.class_name}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">Belum terdaftar kelas</span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-[10px] font-semibold bg-gray-100 border border-gray-200 text-gray-500 px-2 py-0.5 rounded">
                          @{student.username || "belum ada"}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => handleEditClick(student)}
                            className="p-1.5 bg-gray-100 border border-gray-200 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg text-gray-400 transition-all cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(student.id, student.user_id)}
                            className="p-1.5 bg-gray-100 border border-gray-200 hover:border-red-300 hover:text-red-600 hover:bg-red-50 rounded-lg text-gray-400 transition-all cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-400">
                      Tidak ada data siswa terdaftar.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CRUD Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
          <div className="bg-white border border-gray-200 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden relative animate-scaleUp">
            <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-indigo-500 to-violet-500" />

            <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-sm text-gray-800">
                {editingStudent ? "Edit Data Siswa" : "Tambah Data Siswa"}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {error && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-600 text-[11px] font-semibold rounded-xl leading-relaxed">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                  Nama Lengkap Siswa
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ahmad Rian"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                  Kelas Siswa
                </label>
                <select
                  value={formData.class_id}
                  onChange={(e) => setFormData({ ...formData, class_id: parseInt(e.target.value) })}
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                >
                  <option value={0}>-- Belum Ditentukan / Tanpa Kelas --</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      Kelas {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-gray-100">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                  Username Login
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: rian123"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                    Password Akun
                  </label>
                  {editingStudent && (
                    <span className="text-[9px] text-gray-400">* Kosongkan jika tidak diubah</span>
                  )}
                </div>
                <input
                  type="password"
                  required={!editingStudent}
                  placeholder={editingStudent ? "Masukkan password baru jika ingin diubah..." : "Masukkan password akun..."}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white rounded-xl shadow cursor-pointer active:scale-95 disabled:opacity-50 transition-all flex items-center gap-1.5"
                >
                  {saving ? (
                    <>
                      <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
