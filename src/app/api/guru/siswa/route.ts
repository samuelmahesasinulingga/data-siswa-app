import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getSessionUser();

    if (!user || user.role !== "guru") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDB();
    if (!db) {
      return NextResponse.json({ error: "Database not available" }, { status: 500 });
    }

    // 1. Find teacher's class
    const homeroomClass = await db
      .prepare("SELECT * FROM classes WHERE teacher_id = ?")
      .bind(user.teacherId || 0)
      .first();

    if (!homeroomClass) {
      return NextResponse.json({
        isWaliKelas: false,
        className: null,
        students: [],
      });
    }

    // 2. Find students in this class
    const { results } = await db
      .prepare("SELECT id, name FROM students WHERE class_id = ? ORDER BY name ASC")
      .bind(homeroomClass.id)
      .all();

    return NextResponse.json({
      isWaliKelas: true,
      className: homeroomClass.name,
      students: results,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
