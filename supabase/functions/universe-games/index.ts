import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { selectTkaMissionQuestionPack, toPublicTkaMissionQuestion } from "./misi-pulau-tka.mjs";
import { buildAethelgardQuestionBank } from "./aethelgard-tka.mjs";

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

type GameQuestion = {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Metode tidak diizinkan." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const authHeader = req.headers.get("Authorization");
  if (!url || !anon || !service || !authHeader) {
    return reply({ error: "Konfigurasi layanan belum lengkap." }, 500);
  }

  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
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
    return reply({ error: "Akun ini belum dapat memainkan game Universe." }, 403);
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ error: "Data permintaan tidak valid." }, 400);
  }
  const action = typeof body.action === "string" ? body.action : "";

  if (action === "catalog") {
    const { data, error } = await admin
      .from("universe_games")
      .select("slug,title,description,launch_path,icon,sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("title", { ascending: true });
    if (error) return reply({ error: "Katalog game belum dapat dimuat." }, 500);
    return reply({ games: data ?? [] });
  }

  if (action === "misi-pulau-question-pack") {
    const runId = typeof body.runId === "string" ? body.runId.trim() : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(runId)) {
      return reply({ error: "Identitas petualangan tidak valid." }, 400);
    }
    const { data: activeGame, error: activeGameError } = await admin
      .from("universe_games").select("slug").eq("slug", "misi-pulau").eq("is_active", true).maybeSingle();
    if (activeGameError) return reply({ mode: "unavailable", notice: "Status Misi Pulau belum dapat diperiksa. Coba lagi." });
    if (!activeGame) {
      const { data: checkpoint, error: checkpointError } = await admin
        .from("misi_pulau_progress").select("match_id")
        .eq("player_id", userData.user.id).eq("match_id", runId).maybeSingle();
      if (checkpointError) return reply({ mode: "unavailable", notice: "Status petualangan sebelumnya belum dapat diperiksa. Coba lagi." });
      let canResume = Boolean(checkpoint);
      if (!canResume) {
        const { data: room, error: roomError } = await admin.from("racing_rooms")
          .select("id").eq("game_slug", "misi-pulau").eq("active_match_id", runId)
          .in("status", ["starting", "finished"]).maybeSingle();
        if (roomError) return reply({ mode: "unavailable", notice: "Status room Misi Pulau belum dapat diperiksa. Coba lagi." });
        if (room) {
          const { data: membership, error: membershipError } = await admin.from("racing_room_players")
            .select("player_id").eq("room_id", room.id).eq("player_id", userData.user.id).maybeSingle();
          if (membershipError) return reply({ mode: "unavailable", notice: "Keanggotaan room belum dapat diperiksa. Coba lagi." });
          canResume = Boolean(membership);
        }
      }
      if (!canResume) {
        return reply({
          mode: "unavailable",
          notice: "Misi Pulau sedang tidak tersedia untuk petualangan baru. Sesi yang sudah berjalan masih dapat dilanjutkan.",
        });
      }
    }

    const { data: assignment, error: assignmentError } = await admin
      .from("universe_game_question_assignments")
      .select("package_id")
      .eq("game_id", "misi-pulau")
      .maybeSingle();
    if (assignmentError) return reply({ error: "Pengaturan paket Misi Pulau belum dapat dibaca." }, 500);
    if (!assignment) return reply({ mode: "builtin", questions: [] });
    const { data: questionPackage, error: packageError } = await admin
      .from("universe_question_packages")
      .select("id,title")
      .eq("id", assignment.package_id)
      .eq("source_key", "tka-platform")
      .eq("is_active", true)
      .maybeSingle();
    if (packageError || !questionPackage) return reply({ error: "Paket soal Misi Pulau tidak tersedia. Periksa pengaturan paket di halaman admin." }, 409);
    const { data: rows, error: questionError } = await admin
      .from("universe_questions")
      .select("payload")
      .eq("package_id", questionPackage.id)
      .eq("is_active", true)
      .eq("question_type", "multiple_choice")
      .order("sort_order", { ascending: true })
      .range(0, 4999);
    if (questionError) return reply({ error: "Soal pilihan ganda dari paket belum dapat dimuat." }, 500);
    const selected = selectTkaMissionQuestionPack((rows ?? []).map((row) => row.payload), runId, 20);
    if (!selected.length) {
      return reply({
        mode: "builtin",
        questions: [],
        notice: "Paket ini belum memiliki soal pilihan ganda yang cocok. Misi Pulau memakai soal bawaan.",
      });
    }
    return reply({
      mode: "tka",
      packageId: questionPackage.id,
      packageTitle: questionPackage.title,
      questions: selected.map(toPublicTkaMissionQuestion),
    });
  }

  if (action === "aethelgard-question-pack") {
    const { data: assignment, error: assignmentError } = await admin
      .from("universe_game_question_assignments")
      .select("package_id")
      .eq("game_id", "aethelgard-edu-rpg")
      .maybeSingle();
    if (assignmentError) return reply({ error: "Pengaturan paket Aethelgard belum dapat dibaca." }, 500);
    if (!assignment) return reply({ mode: "builtin", questionBank: {} });

    const { data: questionPackage, error: packageError } = await admin
      .from("universe_question_packages")
      .select("id,title,subtest")
      .eq("id", assignment.package_id)
      .eq("source_key", "tka-platform")
      .eq("is_active", true)
      .maybeSingle();
    if (packageError || !questionPackage) {
      return reply({ error: "Paket soal Aethelgard tidak tersedia. Periksa pengaturan paket di halaman admin." }, 409);
    }
    const { data: rows, error: questionError } = await admin
      .from("universe_questions")
      .select("payload")
      .eq("package_id", questionPackage.id)
      .eq("is_active", true)
      .eq("question_type", "multiple_choice")
      .order("sort_order", { ascending: true })
      .range(0, 4999);
    if (questionError) return reply({ error: "Soal pilihan ganda Aethelgard belum dapat dimuat." }, 500);

    const questionBank = buildAethelgardQuestionBank(
      (rows ?? []).map((row) => row.payload),
      userData.user.id,
      30,
      questionPackage.subtest ?? "",
    );
    const questionCount = Object.values(questionBank as Record<string, { q: string; a: string; o: string[] }[]>).reduce((total, items) => total + items.length, 0);
    if (!questionCount) {
      return reply({
        mode: "builtin",
        questionBank: {},
        notice: "Paket ini belum memiliki soal pilihan ganda yang cocok. Aethelgard memakai soal bawaannya.",
      });
    }
    return reply({
      mode: "tka",
      packageId: questionPackage.id,
      packageTitle: questionPackage.title,
      questionCount,
      questionBank,
    });
  }

  if (action === "start") {
    const slug = typeof body.slug === "string" ? body.slug.trim() : "";
    if (slug === "misi-pulau") return reply({ error: "Misi Pulau dimainkan melalui room bersama di Lounge." }, 409);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
      return reply({ error: "Identitas game tidak valid." }, 400);
    }
    const [{ data: game, error: gameError }, { data: season, error: seasonError }] =
      await Promise.all([
        admin.from("universe_games")
          .select("id,slug,title,description,launch_path,icon,points_per_correct,question_pack")
          .eq("slug", slug).eq("is_active", true).maybeSingle(),
        admin.from("universe_seasons")
          .select("id,name").eq("status", "active").maybeSingle(),
      ]);
    if (gameError || !game) return reply({ error: "Game tidak tersedia." }, 404);
    if (seasonError || !season) return reply({ error: "Season aktif belum tersedia." }, 503);

    const pack = game.question_pack as GameQuestion[];
    if (!Array.isArray(pack) || pack.length < 1 || pack.length > 20 ||
        pack.some((q) => !q || typeof q.prompt !== "string" ||
          !Array.isArray(q.options) || q.options.length < 2 || q.options.length > 6 ||
          !Number.isInteger(q.answerIndex) || q.answerIndex < 0 ||
          q.answerIndex >= q.options.length || typeof q.explanation !== "string")) {
      return reply({ error: "Bank soal game belum valid." }, 503);
    }

    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const { data: session, error: sessionError } = await admin
      .from("universe_game_sessions")
      .insert({
        game_id: game.id,
        game_slug: game.slug,
        game_title: game.title,
        player_id: userData.user.id,
        season_id: season.id,
        question_snapshot: pack,
        points_per_correct: game.points_per_correct,
        total_questions: pack.length,
        expires_at: expiresAt,
      })
      .select("id,expires_at")
      .single();
    if (sessionError || !session) {
      return reply({ error: "Sesi game belum dapat dimulai. Coba lagi." }, 500);
    }

    return reply({
      sessionId: session.id,
      expiresAt: session.expires_at,
      season: season.name,
      game: { slug: game.slug, title: game.title },
      questions: pack.map((q) => ({ prompt: q.prompt, options: q.options })),
    });
  }

  if (action === "check") {
    const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
    const questionIndex = Number(body.questionIndex);
    const selectedIndex = Number(body.selectedIndex);
    if (!/^[0-9a-f-]{36}$/i.test(sessionId) ||
        !Number.isInteger(questionIndex) || !Number.isInteger(selectedIndex)) {
      return reply({ error: "Jawaban tidak valid." }, 400);
    }
    const { data: session, error } = await admin
      .from("universe_game_sessions")
      .select("question_snapshot,status,expires_at")
      .eq("id", sessionId)
      .eq("player_id", userData.user.id)
      .maybeSingle();
    if (error || !session) return reply({ error: "Sesi game tidak ditemukan." }, 404);
    if (session.status !== "active" || Date.parse(session.expires_at) <= Date.now()) {
      return reply({ error: "Sesi game sudah berakhir." }, 409);
    }
    const questions = session.question_snapshot as GameQuestion[];
    const question = questions[questionIndex];
    if (!question || selectedIndex < 0 || selectedIndex >= question.options.length) {
      return reply({ error: "Pilihan jawaban tidak tersedia." }, 400);
    }
    return reply({
      isCorrect: selectedIndex === question.answerIndex,
      correctOption: question.options[question.answerIndex],
      explanation: question.explanation,
    });
  }

  if (action === "complete") {
    const sessionId = typeof body.sessionId === "string" ? body.sessionId : "";
    const answers = body.answers;
    if (!/^[0-9a-f-]{36}$/i.test(sessionId) || !Array.isArray(answers) ||
        answers.length > 20 ||
        answers.some((value) => !Number.isInteger(value))) {
      return reply({ error: "Ringkasan jawaban tidak valid." }, 400);
    }
    const nativeScore = body.score === undefined ? 0 : Number(body.score);
    if (!Number.isInteger(nativeScore) || nativeScore < 0 || nativeScore > 1000000000) {
      return reply({ error: "Ringkasan skor game tidak valid." }, 400);
    }
    const { data: sessionInfo, error: sessionInfoError } = await admin.from("universe_game_sessions")
      .select("game_slug")
      .eq("id", sessionId)
      .eq("player_id", userData.user.id)
      .maybeSingle();
    if (sessionInfoError || !sessionInfo) return reply({ error: "Sesi game tidak ditemukan." }, 404);

    const nativeGameSlugs = [
      "dikejar-macan", "charlie-sirkus-3d",
      "aethelgard-edu-rpg", "aethelgard-edu-rpg-3d", "legenda-pecahan-3d",
      "tarik-tambang-3d", "tarik-tambang-3d-v2", "kotak-ilmu-racing-v1",
      "kotak-ilmu-racing-v2", "monopoli-edukasi-3d", "ular-pecahan-fraction-io",
      "serpentine-3d", "tantangan-ingatan",
    ];
    const metrics = body.metrics as Record<string, unknown> | undefined;
    const hasNativeMetrics = nativeGameSlugs.includes(sessionInfo.game_slug) && metrics !== undefined;
    if (hasNativeMetrics && (
      !metrics || !Number.isInteger(metrics.correctCount) || Number(metrics.correctCount) < 0 || Number(metrics.correctCount) > 20 ||
      !Number.isInteger(metrics.totalQuestions) || Number(metrics.totalQuestions) < 0 || Number(metrics.totalQuestions) > 20 ||
      Number(metrics.correctCount) > Number(metrics.totalQuestions) ||
      typeof metrics.objectiveCompleted !== "boolean" ||
      !Number.isInteger(metrics.elapsedMs) || Number(metrics.elapsedMs) < 1 || Number(metrics.elapsedMs) > 7200000
    )) return reply({ error: "Metrik hasil permainan tidak valid." }, 400);

    const completedAt = new Date().toISOString();
    const { data, error } = hasNativeMetrics
      ? await admin.rpc("complete_native_universe_game_session", {
          p_session_id: sessionId,
          p_player_id: userData.user.id,
          p_correct_count: Number(metrics?.correctCount),
          p_total_questions: Number(metrics?.totalQuestions),
          p_native_score: nativeScore,
          p_elapsed_ms: Number(metrics?.elapsedMs),
          p_objective_completed: Boolean(metrics?.objectiveCompleted),
          p_completed_at: completedAt,
        })
      : await admin.rpc("complete_universe_game_session", {
          p_session_id: sessionId,
          p_player_id: userData.user.id,
          p_answers: answers,
          p_completed_at: completedAt,
        });
    if (error) {
      const message = error.message ?? "";
      if (message.includes("game_session_not_found")) {
        return reply({ error: "Sesi game tidak ditemukan." }, 404);
      }
      if (message.includes("game_session_not_active")) {
        return reply({ error: "Sesi game sudah berakhir." }, 409);
      }
      if (message.includes("invalid_game")) {
        return reply({ error: "Jawaban belum lengkap atau tidak valid." }, 400);
      }
      return reply({ error: "Hasil game belum dapat disimpan." }, 500);
    }
    let nativeScoreSaved = 0;
    if (sessionInfo.game_slug) {
      if (!hasNativeMetrics) {
        const { error: scoreError } = await admin.from("universe_game_sessions")
          .update({ native_score: nativeScore })
          .eq("id", sessionId)
          .eq("player_id", userData.user.id);
        if (scoreError) return reply({ error: "Hasil game tersimpan, tetapi rekap skor belum lengkap. Silakan coba lagi." }, 500);
      }
      nativeScoreSaved = nativeScore;
    }
    return reply({ result: { ...(data ?? {}), nativeScore: nativeScoreSaved } });
  }

  return reply({ error: "Aksi game tidak dikenal." }, 400);
});
