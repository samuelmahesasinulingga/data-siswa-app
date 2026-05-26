import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { hashPassword, getSessionUser } from "@/lib/auth";

// Helper to check admin access
async function isAdmin() {
  const user = await getSessionUser();
  return user && user.role === "admin";
}

// GET all teachers
export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { results } = await db
      .prepare(
        `SELECT t.id, t.name, t.nip, u.username, u.id AS user_id 
         FROM teachers t 
         LEFT JOIN users u ON t.user_id = u.id 
         ORDER BY t.id DESC`
      )
      .all();

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST create teacher
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 550 });
    }

    const { name, nip, username, password } = await request.json();

    if (!name || !nip || !username || !password) {
      return NextResponse.json(
        { error: "Semua field (Nama, NIP, Username, Password) wajib diisi." },
        { status: 400 }
      );
    }

    // Check if username already exists in users
    const existingUser = await db
      .prepare("SELECT id FROM users WHERE username = ?")
      .bind(username.toLowerCase())
      .first();

    if (existingUser) {
      return NextResponse.json(
        { error: "Username sudah digunakan oleh akun lain." },
        { status: 400 }
      );
    }

    // Check if NIP already exists in teachers
    const existingTeacher = await db
      .prepare("SELECT id FROM teachers WHERE nip = ?")
      .bind(nip)
      .first();

    if (existingTeacher) {
      return NextResponse.json(
        { error: "Guru dengan NIP tersebut sudah terdaftar." },
        { status: 400 }
      );
    }

    // 1. Hash password and insert user
    const hashedPass = await hashPassword(password);
    const userInsert = await db
      .prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'guru') RETURNING id")
      .bind(username.toLowerCase(), hashedPass)
      .first();

    if (!userInsert || !userInsert.id) {
      return NextResponse.json(
        { error: "Gagal membuat akun user untuk guru." },
        { status: 500 }
      );
    }

    // 2. Insert teacher referencing user_id
    await db
      .prepare("INSERT INTO teachers (user_id, name, nip) VALUES (?, ?, ?)")
      .bind(userInsert.id, name, nip)
      .run();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT update teacher
export async function PUT(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { id, user_id, name, nip, username, password } = await request.json();

    if (!id || !name || !nip || !username) {
      return NextResponse.json(
        { error: "Nama, NIP, dan Username wajib diisi." },
        { status: 400 }
      );
    }

    // Check if NIP exists in other teachers
    const existingNip = await db
      .prepare("SELECT id FROM teachers WHERE nip = ? AND id != ?")
      .bind(nip, id)
      .first();
    if (existingNip) {
      return NextResponse.json(
        { error: "NIP sudah terdaftar pada guru lain." },
        { status: 400 }
      );
    }

    // Check if username exists in other users
    const existingUser = await db
      .prepare("SELECT id FROM users WHERE username = ? AND id != ?")
      .bind(username.toLowerCase(), user_id)
      .first();
    if (existingUser) {
      return NextResponse.json(
        { error: "Username sudah digunakan oleh akun lain." },
        { status: 400 }
      );
    }

    // 1. Update teacher
    await db
      .prepare("UPDATE teachers SET name = ?, nip = ? WHERE id = ?")
      .bind(name, nip, id)
      .run();

    // 2. Update user username and optionally password
    if (password && password.trim() !== "") {
      const hashedPass = await hashPassword(password);
      await db
        .prepare("UPDATE users SET username = ?, password = ? WHERE id = ?")
        .bind(username.toLowerCase(), hashedPass, user_id)
        .run();
    } else {
      await db
        .prepare("UPDATE users SET username = ? WHERE id = ?")
        .bind(username.toLowerCase(), user_id)
        .run();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE teacher
export async function DELETE(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { url } = request;
    const { searchParams } = new URL(url);
    const id = searchParams.get("id");
    const userId = searchParams.get("userId");

    if (!id) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    // 1. Delete teacher
    await db.prepare("DELETE FROM teachers WHERE id = ?").bind(id).run();

    // 2. Delete user (since teachers has user_id, deleting users will fully cleanup user record)
    if (userId) {
      await db.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
