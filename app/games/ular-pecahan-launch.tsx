"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type SourceQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};
type FractionQuestion = { q: string; ans: string; options: string[] };

function isFractionToken(value: string): boolean {
  const token = value.trim();
  if (/^\d+$/.test(token)) return true;
  const simple = token.match(/^(\d+)\/(\d+)$/);
  if (simple) return Number(simple[2]) > 0;
  const mixed = token.match(/^(\d+)\s+(\d+)\/(\d+)$/);
  return Boolean(mixed && Number(mixed[3]) > 0);
}

function isSourceQuestion(value: unknown): value is SourceQuestion {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<SourceQuestion>;
  return typeof item.question === "string" &&
    /(?:\d+\s+\d+\/\d+|\d+\/\d+)/.test(item.question) &&
    Array.isArray(item.options) && item.options.length === 4 &&
    item.options.every(option => typeof option === "string" && isFractionToken(option)) &&
    new Set(item.options).size === 4 &&
    Number.isInteger(item.answerIndex) && item.answerIndex! >= 0 && item.answerIndex! < 4 &&
    typeof item.explanation === "string" &&
    isFractionToken(item.options[item.answerIndex!]);
}

export default function UlarPecahanLaunch() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [questions, setQuestions] = useState<FractionQuestion[]>([]);
  const [packageTitle, setPackageTitle] = useState("");
  const [starting, setStarting] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const loadQuestionPack = async () => {
      try {
        const { data, error } = await createClient().functions.invoke("game-question-pack", {
          body: { action: "question-pack", slug: "ular-pecahan-fraction-io", runId: crypto.randomUUID() },
        });
        if (error || !data || data.error) {
          throw new Error(data?.error || error?.message || "Paket soal belum dapat dimuat.");
        }
        if (!active) return;
        const source: SourceQuestion[] = Array.isArray(data.questions) ? (data.questions as unknown[]).filter(isSourceQuestion) : [];
        const fractionPack: FractionQuestion[] = source.map((item: SourceQuestion) => ({
          q: item.question.slice(0, 8000),
          ans: item.options[item.answerIndex],
          // The game creates its own correct tiles; pass only the three distractors.
          options: item.options.filter((_: string, index: number) => index !== item.answerIndex).slice(0, 3),
        })).filter((item: FractionQuestion) => item.options.length === 3 && item.options.every(isFractionToken));
        if (data.mode === "tka" && fractionPack.length >= 2) {
          setQuestions(fractionPack);
          setPackageTitle(typeof data.packageTitle === "string" ? data.packageTitle.slice(0, 40) : "");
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
  }, []);

  const sendQuestionPack = () => {
    iframeRef.current?.contentWindow?.postMessage(
      { type: "grisan-universe:game-question-pack", slug: "ular-pecahan-fraction-io", packageTitle, questions },
      window.location.origin
    );
  };

  return (
    <main style={{ minHeight: "100vh", background: "#10172b", color: "#fff", display: "flex", flexDirection: "column" }}>
      <header style={{ minHeight: 52, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#182441", gap: 12 }}>
        <Link href="/games" style={{ color: "#fff", fontWeight: 800, textDecoration: "none" }}>← HUB GAME</Link>
        <strong style={{ color: "#bef264", letterSpacing: 1, textAlign: "right" }}>ULAR PECAHAN • FRACTION.IO</strong>
      </header>
      {starting ? (
        <section role="status" style={{ padding: 24 }}>Menyiapkan bank soal pecahan…</section>
      ) : (
        <iframe
          ref={iframeRef}
          title="Ular Pecahan — Fraction.io"
          src="/games/ular-pecahan-fraction-io.html"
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
