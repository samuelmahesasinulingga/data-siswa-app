import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { hashPassword, getSessionUser } from "@/lib/auth";

async function isAdmin() {
  const user = await getSessionUser();
  return user && user.role === "admin";
}

// GET all students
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
        `SELECT s.id, s.name, s.class_id, c.name AS class_name, u.username, u.id AS user_id 
         FROM students s 
         LEFT JOIN classes c ON s.class_id = c.id 
         LEFT JOIN users u ON s.user_id = u.id 
         ORDER BY s.id DESC`
      )
      .all();

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 550 });
  }
}

// POST create student
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { name, class_id, username, password } = await request.json();

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: "Nama, Username, dan Password wajib diisi." },
        { status: 400 }
      );
    }

    // Check if username is taken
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

    // 1. Create user
    const hashedPass = await hashPassword(password);
    const userInsert = await db
      .prepare("INSERT INTO users (username, password, role) VALUES (?, ?, 'siswa') RETURNING id")
      .bind(username.toLowerCase(), hashedPass)
      .first();

    if (!userInsert || !userInsert.id) {
      return NextResponse.json(
        { error: "Gagal membuat akun user untuk siswa." },
        { status: 500 }
      );
    }

    // 2. Create student
    const classVal = class_id && class_id > 0 ? class_id : null;
    await db
      .prepare("INSERT INTO students (user_id, name, class_id) VALUES (?, ?, ?)")
      .bind(userInsert.id, name, classVal)
      .run();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 550 });
  }
}

// PUT update student
export async function PUT(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { id, user_id, name, class_id, username, password } = await request.json();

    if (!id || !name || !username) {
      return NextResponse.json(
        { error: "ID, Nama, dan Username wajib diisi." },
        { status: 400 }
      );
    }

    // Check if username is taken by another user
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

    // 1. Update student
    const classVal = class_id && class_id > 0 ? class_id : null;
    await db
      .prepare("UPDATE students SET name = ?, class_id = ? WHERE id = ?")
      .bind(name, classVal, id)
      .run();

    // 2. Update user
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
    return NextResponse.json({ error: error.message }, { status: 550 });
  }
}

// DELETE student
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

    // 1. Delete student
    await db.prepare("DELETE FROM students WHERE id = ?").bind(id).run();

    // 2. Delete user
    if (userId) {
      await db.prepare("DELETE FROM users WHERE id = ?").bind(userId).run();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 550 });
  }
}
