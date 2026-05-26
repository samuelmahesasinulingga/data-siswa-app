import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

async function isAdmin() {
  const user = await getSessionUser();
  return user && user.role === "admin";
}

// GET all classes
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
        `SELECT c.id, c.name, c.teacher_id, t.name AS teacher_name, t.nip AS teacher_nip 
         FROM classes c 
         LEFT JOIN teachers t ON c.teacher_id = t.id 
         ORDER BY c.id DESC`
      )
      .all();

    return NextResponse.json(results);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// POST create class
export async function POST(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { name, teacher_id } = await request.json();

    if (!name) {
      return NextResponse.json(
        { error: "Nama kelas wajib diisi." },
        { status: 400 }
      );
    }

    // Check if class name already exists
    const existingClass = await db
      .prepare("SELECT id FROM classes WHERE name = ?")
      .bind(name.trim())
      .first();

    if (existingClass) {
      return NextResponse.json(
        { error: "Nama kelas sudah terdaftar." },
        { status: 400 }
      );
    }

    // If teacher_id is provided, check if it's already assigned to another class
    if (teacher_id) {
      const alreadyAssigned = await db
        .prepare("SELECT name FROM classes WHERE teacher_id = ?")
        .bind(teacher_id)
        .first();
      
      if (alreadyAssigned) {
        return NextResponse.json(
          { error: `Guru tersebut sudah menjadi wali kelas untuk kelas ${alreadyAssigned.name}.` },
          { status: 400 }
        );
      }
    }

    // Insert class
    const waliId = teacher_id && teacher_id > 0 ? teacher_id : null;
    await db
      .prepare("INSERT INTO classes (name, teacher_id) VALUES (?, ?)")
      .bind(name.trim(), waliId)
      .run();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// PUT update class
export async function PUT(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    const { id, name, teacher_id } = await request.json();

    if (!id || !name) {
      return NextResponse.json(
        { error: "ID kelas dan Nama kelas wajib diisi." },
        { status: 400 }
      );
    }

    // Check if name is taken by another class
    const existingClass = await db
      .prepare("SELECT id FROM classes WHERE name = ? AND id != ?")
      .bind(name.trim(), id)
      .first();

    if (existingClass) {
      return NextResponse.json(
        { error: "Nama kelas sudah digunakan oleh kelas lain." },
        { status: 400 }
      );
    }

    // Check if teacher is assigned to another class
    if (teacher_id && teacher_id > 0) {
      const alreadyAssigned = await db
        .prepare("SELECT name FROM classes WHERE teacher_id = ? AND id != ?")
        .bind(teacher_id, id)
        .first();

      if (alreadyAssigned) {
        return NextResponse.json(
          { error: `Guru tersebut sudah menjadi wali kelas untuk kelas ${alreadyAssigned.name}.` },
          { status: 400 }
        );
      }
    }

    const waliId = teacher_id && teacher_id > 0 ? teacher_id : null;
    await db
      .prepare("UPDATE classes SET name = ?, teacher_id = ? WHERE id = ?")
      .bind(name.trim(), waliId, id)
      .run();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE class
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

    if (!id) {
      return NextResponse.json({ error: "ID tidak valid." }, { status: 400 });
    }

    // Delete class
    await db.prepare("DELETE FROM classes WHERE id = ?").bind(id).run();

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
