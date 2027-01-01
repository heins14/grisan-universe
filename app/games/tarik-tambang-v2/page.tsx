"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type PublicQuestionPackQuestion = {
  sourceQuestionId?: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
};

export default function TarikTambangV2Page() {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [questions, setQuestions] = useState<PublicQuestionPackQuestion[]>([]);
  const [packageTitle, setPackageTitle] = useState("");
  const [starting, setStarting] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const loadQuestionPack = async () => {
      try {
        const { data, error } = await createClient().functions.invoke("game-question-pack", {
          body: {
            action: "question-pack",
            slug: "tarik-tambang-3d-v2",
            runId: crypto.randomUUID(),
          },
        });
        if (error || !data || data.error) {
          throw new Error(data?.error || error?.message || "Paket soal belum dapat dimuat.");
        }
        if (!active) return;
        setQuestions(Array.isArray(data.questions) ? data.questions : []);
        setPackageTitle(typeof data.packageTitle === "string" ? data.packageTitle : "");
        if (typeof data.notice === "string" && data.notice) setNotice(data.notice);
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
      {
        type: "grisan-universe:game-question-pack",
        slug: "tarik-tambang-3d-v2",
        packageTitle,
        questions,
      },
      window.location.origin
    );
  };

  return (
    <main style={{ minHeight: "100vh", background: "#10172b", color: "#fff", display: "flex", flexDirection: "column" }}>
      <header style={{ height: 52, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 16px", background: "#182441", gap: 12 }}>
        <Link href="/games" style={{ color: "#fff", fontWeight: 800, textDecoration: "none" }}>← HUB GAME</Link>
        <strong style={{ color: "#fcd34d", letterSpacing: 1 }}>TARIK TAMBANG 3D • V2</strong>
      </header>
      {starting ? (
        <section role="status" style={{ padding: 24 }}>Menyiapkan bank soal permainan…</section>
      ) : (
        <iframe
          ref={iframeRef}
          title="Tarik Tambang 3D — Versi 2"
          src="/games/tarik-tambang-3d-v2.html"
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
