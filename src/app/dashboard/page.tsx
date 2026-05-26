import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getDB } from "@/lib/db";
import {
  Users,
  Briefcase,
  Layers,
  Sparkles,
  BookOpen,
  Calendar,
  UserCheck,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  const db = await getDB();
  if (!db) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-red-600 text-sm">
        Koneksi database gagal dimuat. Harap periksa konfigurasi Cloudflare D1 Anda.
      </div>
    );
  }

  // ----------------------------------------------------
  // ADMIN DASHBOARD DATA
  // ----------------------------------------------------
  if (user.role === "admin") {
    const teachersResult = await db.prepare("SELECT COUNT(*) AS count FROM teachers").first();
    const classesResult = await db.prepare("SELECT COUNT(*) AS count FROM classes").first();
    const studentsResult = await db.prepare("SELECT COUNT(*) AS count FROM students").first();

    const totalTeachers = teachersResult?.count || 0;
    const totalClasses = classesResult?.count || 0;
    const totalStudents = studentsResult?.count || 0;

    const recentStudents = await db
      .prepare(
        `SELECT s.id, s.name, c.name AS class_name 
         FROM students s 
         LEFT JOIN classes c ON s.class_id = c.id 
         ORDER BY s.id DESC LIMIT 5`
      )
      .all();

    return (
      <div className="space-y-8 animate-fadeIn">
        {/* Welcome Section */}
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl tracking-tight">
            Halo, {user.name}! 👋
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Selamat datang di panel kendali utama EduManage. Berikut ringkasan data saat ini.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Link
            href="/dashboard/guru"
            className="bg-white border border-gray-200 hover:border-indigo-400 hover:shadow-md shadow-sm rounded-2xl p-6 transition-all group flex items-center justify-between"
          >
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Guru</span>
              <div className="text-3xl font-extrabold text-gray-900 group-hover:text-indigo-600 transition-colors">
                {totalTeachers}
              </div>
              <p className="text-[10px] text-gray-400">Klik untuk kelola data guru</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-500 group-hover:bg-indigo-100 transition-all">
              <Briefcase className="w-6 h-6" />
            </div>
          </Link>

          <Link
            href="/dashboard/kelas"
            className="bg-white border border-gray-200 hover:border-violet-400 hover:shadow-md shadow-sm rounded-2xl p-6 transition-all group flex items-center justify-between"
          >
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Kelas</span>
              <div className="text-3xl font-extrabold text-gray-900 group-hover:text-violet-600 transition-colors">
                {totalClasses}
              </div>
              <p className="text-[10px] text-gray-400">Klik untuk kelola data kelas</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-500 group-hover:bg-violet-100 transition-all">
              <Layers className="w-6 h-6" />
            </div>
          </Link>

          <Link
            href="/dashboard/siswa"
            className="bg-white border border-gray-200 hover:border-emerald-400 hover:shadow-md shadow-sm rounded-2xl p-6 transition-all group flex items-center justify-between"
          >
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Siswa</span>
              <div className="text-3xl font-extrabold text-gray-900 group-hover:text-emerald-600 transition-colors">
                {totalStudents}
              </div>
              <p className="text-[10px] text-gray-400">Klik untuk kelola data siswa</p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-100 transition-all">
              <Users className="w-6 h-6" />
            </div>
          </Link>
        </div>

        {/* Quick Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-gray-800">Siswa Baru Terdaftar</h3>
              <Link href="/dashboard/siswa" className="text-xs text-indigo-500 hover:underline">
                Lihat Semua
              </Link>
            </div>
            <div className="divide-y divide-gray-100">
              {recentStudents.results && recentStudents.results.length > 0 ? (
                recentStudents.results.map((std: any) => (
                  <div key={std.id} className="py-3 flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-700">{std.name}</span>
                    <span className="px-2 py-0.5 bg-gray-100 border border-gray-200 rounded text-gray-500 font-bold uppercase text-[9px]">
                      {std.class_name || "Belum ada kelas"}
                    </span>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-xs text-gray-400">Belum ada data siswa terdaftar.</div>
              )}
            </div>
          </div>

          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-gray-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Panduan Admin
            </h3>
            <p className="text-gray-500 leading-relaxed">
              Disarankan untuk mengisi data dengan urutan berikut agar integritas terjaga:
            </p>
            <ol className="list-decimal pl-4 space-y-2 text-gray-600">
              <li>Tambah data <strong>Guru</strong> di menu Data Guru.</li>
              <li>Buat <strong>Kelas</strong> dan tentukan guru sebagai <strong>Wali Kelas</strong>.</li>
              <li>Tambah <strong>Siswa</strong> dan masukkan ke kelas yang sesuai.</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // TEACHER (GURU) DASHBOARD DATA
  // ----------------------------------------------------
  if (user.role === "guru") {
    const homeroomClass = await db
      .prepare("SELECT * FROM classes WHERE teacher_id = ?")
      .bind(user.teacherId || 0)
      .first();

    let studentCount = 0;
    let studentsList: any[] = [];

    if (homeroomClass) {
      const countRes = await db
        .prepare("SELECT COUNT(*) AS count FROM students WHERE class_id = ?")
        .bind(homeroomClass.id)
        .first();
      studentCount = countRes?.count || 0;

      const listRes = await db
        .prepare("SELECT * FROM students WHERE class_id = ? ORDER BY name ASC")
        .bind(homeroomClass.id)
        .all();
      studentsList = listRes.results || [];
    }

    return (
      <div className="space-y-8 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Halo, {user.name}! 👨‍🏫
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Selamat datang di Portal Guru EduManage. Berikut status kelas Anda saat ini.
          </p>
        </div>

        {homeroomClass ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 space-y-4">
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest block">
                Binaan Wali Kelas
              </span>
              <h2 className="text-3xl font-black text-gray-900">Kelas {homeroomClass.name}</h2>
              <div className="flex items-center justify-between text-xs border-t border-gray-100 pt-4 text-gray-500">
                <span>Total Siswa:</span>
                <span className="font-bold text-gray-900 text-sm bg-gray-100 px-2 py-0.5 rounded border border-gray-200">
                  {studentCount} Orang
                </span>
              </div>
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Anda bertanggung jawab atas administrasi siswa di kelas {homeroomClass.name}.
              </p>
            </div>

            <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-sm text-gray-800 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-500" />
                  Daftar Siswa Anda
                </h3>
                <Link href="/dashboard/data-siswa" className="text-xs text-indigo-500 hover:underline">
                  Menu Data Siswa
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-400 uppercase tracking-wider text-[10px] font-bold">
                      <th className="py-2.5">No</th>
                      <th className="py-2.5">Nama Siswa</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {studentsList.length > 0 ? (
                      studentsList.map((std: any, idx: number) => (
                        <tr key={std.id} className="hover:bg-gray-50">
                          <td className="py-2.5 font-medium text-gray-400">{idx + 1}</td>
                          <td className="py-2.5 font-semibold text-gray-700">{std.name}</td>
                          <td className="py-2.5 text-right">
                            <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded uppercase font-bold">
                              Aktif
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={3} className="py-6 text-center text-gray-400">
                          Belum ada siswa yang didaftarkan ke kelas Anda.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-gray-800">Bukan Wali Kelas</h3>
              <p className="text-xs text-gray-500 max-w-sm">
                Saat ini Anda tidak ditugaskan sebagai Wali Kelas. Hubungi Administrator untuk pengaturan kelas.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ----------------------------------------------------
  // STUDENT (SISWA) DASHBOARD DATA
  // ----------------------------------------------------
  if (user.role === "siswa") {
    let className = "Belum Ditentukan";
    let classmates: any[] = [];

    if (user.classId) {
      const cls = await db
        .prepare("SELECT * FROM classes WHERE id = ?")
        .bind(user.classId)
        .first();
      if (cls) {
        className = cls.name;
        const mateRes = await db
          .prepare("SELECT id, name FROM students WHERE class_id = ? AND id != ? ORDER BY name ASC")
          .bind(user.classId, user.studentId || 0)
          .all();
        classmates = mateRes.results || [];
      }
    }

    return (
      <div className="space-y-8 animate-fadeIn">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
            Halo, {user.name}! 🎓
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Selamat datang di Portal Siswa EduManage. Semangat belajar hari ini!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-500 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                  Pendaftaran Kelas
                </span>
                <h2 className="text-2xl font-black text-gray-900 mt-1">Kelas {className}</h2>
              </div>
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-2 text-xs text-gray-500">
              <div className="flex justify-between items-center">
                <span>Status Akun:</span>
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                  Aktif
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>Tahun Ajaran:</span>
                <span className="font-semibold text-gray-700">2025 / 2026</span>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-200 shadow-sm rounded-2xl p-6 lg:col-span-2 space-y-4">
            <h3 className="font-bold text-sm text-gray-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-indigo-500" />
              Teman Sekelas ({classmates.length + 1} Siswa)
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Berikut daftar teman-teman sekelasmu di kelas <strong>{className}</strong>.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-60 overflow-y-auto pr-1">
              {classmates.length > 0 ? (
                classmates.map((mate: any) => (
                  <div
                    key={mate.id}
                    className="flex items-center gap-3 py-2 px-3 bg-gray-50 border border-gray-100 rounded-xl hover:border-gray-200 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xs font-bold text-indigo-600">
                      {mate.name[0].toUpperCase()}
                    </div>
                    <span className="text-xs font-semibold text-gray-700 truncate">{mate.name}</span>
                  </div>
                ))
              ) : (
                <div className="col-span-2 py-6 text-center text-xs text-gray-400">
                  Kamu adalah satu-satunya siswa di kelas ini saat ini.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <div className="text-gray-500">Role tidak dikenal.</div>;
}
