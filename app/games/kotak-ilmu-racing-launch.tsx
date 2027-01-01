"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Question = {
  sourceQuestionId?: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

type Props = { slug: "kotak-ilmu-racing-v1" | "kotak-ilmu-racing-v2"; title: string; gameSrc: string };

function isQuestion(value: unknown): value is Question {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<Question>;
  return typeof item.question === "string" && item.question.length > 0 &&
    Array.isArray(item.options) && item.options.length === 4 &&
    item.options.every(option => typeof option === "string" && option.length > 0) &&
    new Set(item.options).size === 4 &&
    Number.isInteger(item.answerIndex) && item.answerIndex! >= 0 && item.answerIndex! < 4 &&
    typeof item.explanation === "string";
}

export default function KotakIlmuRacingLaunch({ slug, title, gameSrc }: Props) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [packageTitle, setPackageTitle] = useState("");
  const [starting, setStarting] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const loadQuestionPack = async () => {
      try {
        const { data, error } = await createClient().functions.invoke("game-question-pack", {
          body: { action: "question-pack", slug, runId: crypto.randomUUID() },
        });
        if (error || !data || data.error) {
          throw new Error(data?.error || error?.message || "Paket soal belum dapat dimuat.");
        }
        if (!active) return;
        const pack = Array.isArray(data.questions) ? data.questions.filter(isQuestion) : [];
        if (data.mode === "tka" && pack.length >= 2) {
          setQuestions(pack);
          setPackageTitle(typeof data.packageTitle === "string" ? data.packageTitle.slice(0, 120) : "");
        } else {
          setQuestions([]);
          setPackageTitle("");
          if (typeof data.notice === "string" && data.notice) setNotice(data.notice);
        }
      } catch {
        if (active) {
          setQuestions([]);
          setPackageTitle("");
          setNotice("Paket soal belum dapat dimuat. Game tetap memakai bank bawaan.");
        }
      } finally {
        if (active) setStarting(false);
      }
    };
    void loadQuestionPack();
    return () => { active = false; };
  }, [slug]);

  const sendQuestionPack = () => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "grisan-universe:game-question-pack", slug, packageTitle, questions },
      window.location.origin
    );
  };

  return (
    <main style={{ minHeight: "100vh", background: "#10172b", color: "#fff", display: "flex", flexDirection: "column" }}>
      <header style={{ minHeight: 52, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#182441", gap: 12 }}>
        <Link href="/games" style={{ color: "#fff", fontWeight: 800, textDecoration: "none" }}>← HUB GAME</Link>
        <strong style={{ color: "#fcd34d", letterSpacing: 1, textAlign: "right" }}>{title}</strong>
      </header>
      {starting ? (
        <section role="status" style={{ padding: 24 }}>Menyiapkan bank soal permainan…</section>
      ) : (
        <iframe
          ref={iframeRef}
          title={title}
          src={gameSrc}
          onLoad={sendQuestionPack}
          style={{ border: 0, width: "100%", height: "calc(100vh - 52px)", background: "#10172b" }}
          allow="autoplay; fullscreen"
        />
      )}
      {notice ? (
        <aside role="status" style={{ position: "fixed", zIndex: 20, left: 12, right: 12, bottom: 12, maxWidth: 520, margin: "0 auto", padding: 14, borderRadius: 16, background: "#7c2d12", boxShadow: "0 8px 30px #0008" }}>
          <strong>{notice}</strong>
        </aside>
      ) : null}
    </main>
  );
}
