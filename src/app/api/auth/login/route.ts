import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { hashPassword, encrypt } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username dan password wajib diisi." },
        { status: 400 }
      );
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json(
        { error: "Koneksi database tidak tersedia." },
        { status: 500 }
      );
    }

    // 1. Fetch user by username
    const user = await db
      .prepare("SELECT * FROM users WHERE username = ?")
      .bind(username.toLowerCase())
      .first();

    if (!user) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    // 2. Verify hashed password
    const enteredHash = await hashPassword(password);
    if (enteredHash !== user.password) {
      return NextResponse.json(
        { error: "Username atau password salah." },
        { status: 401 }
      );
    }

    // 3. Retrieve role-specific details
    const sessionPayload: any = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: "Administrator", // default for admin
    };

    if (user.role === "guru") {
      const teacher = await db
        .prepare("SELECT * FROM teachers WHERE user_id = ?")
        .bind(user.id)
        .first();
      
      if (teacher) {
        sessionPayload.name = teacher.name;
        sessionPayload.teacherId = teacher.id;
      } else {
        sessionPayload.name = "Guru (Tanpa Nama)";
      }
    } else if (user.role === "siswa") {
      const student = await db
        .prepare("SELECT * FROM students WHERE user_id = ?")
        .bind(user.id)
        .first();

      if (student) {
        sessionPayload.name = student.name;
        sessionPayload.studentId = student.id;
        sessionPayload.classId = student.class_id;
      } else {
        sessionPayload.name = "Siswa (Tanpa Nama)";
      }
    }

    // 4. Generate JWT
    const token = await encrypt(sessionPayload);

    // 5. Set session cookie
    const response = NextResponse.json({
      success: true,
      user: {
        username: sessionPayload.username,
        role: sessionPayload.role,
        name: sessionPayload.name,
      },
    });

    response.cookies.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 2, // 2 hours
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Login API Error:", error);
    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan internal server." },
      { status: 500 }
    );
  }
}
