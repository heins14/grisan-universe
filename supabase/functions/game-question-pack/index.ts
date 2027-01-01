import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { selectAssignedQuestionPack } from "./question-pack.mjs";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  });
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const supportedGameSlugs = new Set(["tarik-tambang-3d-v2", "monopoli-edukasi-3d", "kotak-ilmu-racing-v1", "kotak-ilmu-racing-v2", "ular-pecahan-fraction-io"]);

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (request.method !== "POST") return reply({ error: "Metode tidak diizinkan." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authorization = request.headers.get("Authorization");
  if (!url || !anon || !service || !authorization) {
    return reply({ error: "Konfigurasi layanan belum lengkap." }, 500);
  }

  const token = authorization.replace(/^Bearer\s+/i, "").trim();
  if (!token) return reply({ error: "Silakan masuk terlebih dahulu." }, 401);

  const auth = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await auth.auth.getUser(token);
  if (userError || !userData.user) {
    return reply({ error: "Sesi login tidak valid. Silakan masuk kembali." }, 401);
  }

  const admin = createClient(url, service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: profile, error: profileError } = await admin
    .from("game_profiles")
    .select("id,role")
    .eq("id", userData.user.id)
    .maybeSingle();
  if (profileError || !profile || !["player", "admin"].includes(profile.role)) {
    return reply({ error: "Akun ini belum dapat memuat bank soal game." }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return reply({ error: "Data permintaan tidak valid." }, 400);
  }
  if (body.action !== "question-pack") return reply({ error: "Aksi tidak dikenal." }, 400);

  const slug = typeof body.slug === "string" ? body.slug : "";
  const runId = typeof body.runId === "string" ? body.runId.trim() : "";
  if (!supportedGameSlugs.has(slug)) return reply({ error: "Game belum mendukung paket soal dinamis." }, 404);
  if (!uuidPattern.test(runId)) return reply({ error: "Identitas sesi soal tidak valid." }, 400);

  const { data: assignment, error: assignmentError } = await admin
    .from("universe_game_question_assignments")
    .select("package_id")
    .eq("game_id", slug)
    .maybeSingle();
  if (assignmentError) return reply({ error: "Pengaturan paket soal belum dapat dibaca." }, 500);
  if (!assignment) return reply({ mode: "builtin", questions: [] });

  const { data: questionPackage, error: packageError } = await admin
    .from("universe_question_packages")
    .select("id,title")
    .eq("id", assignment.package_id)
    .eq("source_key", "tka-platform")
    .eq("is_active", true)
    .maybeSingle();
  if (packageError || !questionPackage) {
    return reply({
      mode: "builtin",
      questions: [],
      notice: "Paket pilihan tidak tersedia. Game memakai bank soal bawaan.",
    });
  }

  const { data: rows, error: questionError } = await admin
    .from("universe_questions")
    .select("payload")
    .eq("package_id", questionPackage.id)
    .eq("is_active", true)
    .eq("question_type", "multiple_choice")
    .order("sort_order", { ascending: true })
    .range(0, 4999);
  if (questionError) return reply({ error: "Bank soal belum dapat dimuat." }, 500);

  const questions = selectAssignedQuestionPack(rows ?? [], runId, 20);
  if (questions.length < 2) {
    return reply({
      mode: "builtin",
      questions: [],
      notice: "Paket ini belum memiliki minimal dua soal pilihan ganda dengan empat opsi. Game memakai bank bawaan.",
    });
  }

  return reply({
    mode: "tka",
    packageId: questionPackage.id,
    packageTitle: questionPackage.title,
    questions,
  });
});
