import { NextResponse } from "next/server";
import { getSupabase } from "@/lib/supabase/server";
export async function GET() {
 const db = getSupabase();
 if (!db) return NextResponse.json({mode:"demo", progress:null});
 const { data, error } = await db.from("learning_progress").select("*").limit(1).maybeSingle();
 if (error) return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({mode:"supabase",progress:data});
}
export async function POST(req: Request) {
 const body = await req.json();
 const stars = Math.max(0, Math.min(99999, Number(body.stars)||0));
 const completed = Array.isArray(body.completed) ? body.completed.filter((x: unknown)=>typeof x==="string") : [];
 const db = getSupabase();
 if (!db) return NextResponse.json({mode:"demo",saved:true,stars,completed});
 if (typeof body.student_id !== "string") return NextResponse.json({error:"student_id dari sesi autentikasi diperlukan untuk menyimpan progres per akun."},{status:400});
 const { data, error } = await db.from("learning_progress").upsert(
  { student_id: body.student_id, stars, completed_lessons: completed, updated_at: new Date().toISOString() },
  { onConflict:"student_id" }).select().single();
 if (error) return NextResponse.json({error:error.message},{status:500});
 return NextResponse.json({mode:"supabase",progress:data});
}
