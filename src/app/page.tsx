"use client";

import { Orbitron } from "next/font/google";

const calcFont = Orbitron({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});


import { useEffect, useMemo, useState } from "react";

type KeyDef = {
  label: string;
  value: string;
  variant?: "primary" | "danger" | "ghost";
  colSpan?: 1 | 2;
  rowSpan?: 1 | 2;
};



const KEYS: KeyDef[] = [
  { label: "AC", value: "AC", variant: "danger" },
  { label: "DEL", value: "DEL", variant: "ghost" },
  { label: "÷", value: "/", variant: "ghost" },
  { label: "×", value: "*", variant: "ghost" },

  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "−", value: "-", variant: "ghost" },

  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "+", value: "+", variant: "ghost" },

  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "=", value: "=", variant: "primary", rowSpan: 2 },

  { label: "0", value: "0", colSpan: 2 },
  { label: ".", value: "." },
];


function isOperator(v: string) {
  return v === "+" || v === "-" || v === "*" || v === "/";
}

function sanitizeExpression(expr: string) {
  return expr.replace(/[^\d+\-*/().\s]/g, "");
}

function formatDisplay(expr: string) {
  return expr.replaceAll("*", "×").replaceAll("/", "÷").replaceAll("-", "−");
}

export default function Page() {
  const [expression, setExpression] = useState<string>("0");
  const [result, setResult] = useState<string>("");

  const displayExpression = useMemo(
    () => formatDisplay(expression),
    [expression]
  );

  function resetAll() {
    setExpression("0");
    setResult("");
  }

  function delOne() {
    setResult("");
    setExpression((prev) => {
      if (prev.length <= 1) return "0";
      const next = prev.slice(0, -1);
      return next === "" ? "0" : next;
    });
  }

  function appendValue(v: string) {
    setResult("");

    setExpression((prev) => {
      const current = prev === "0" ? "" : prev;

      if (v === ".") {
        const lastToken = current.split(/[\+\-\*\/]/).pop() ?? "";
        if (lastToken.includes(".")) return prev;
        if (lastToken === "") return current + "0.";
      }

      if (isOperator(v)) {
        if (current === "") return "0";
        const lastChar = current.slice(-1);
        if (isOperator(lastChar)) {
          return current.slice(0, -1) + v;
        }
      }

      return (current + v) || "0";
    });
  }

  function calculate() {
    setExpression((prev) => {
      const expr = sanitizeExpression(prev);
      const trimmed = expr.trim();

      if (trimmed === "" || trimmed === "0") {
        setResult("");
        return "0";
      }

      if (isOperator(trimmed.slice(-1))) {
        setResult("Expressão incompleta");
        return prev;
      }

      try {
        // eslint-disable-next-line no-eval
        const value = eval(trimmed) as number;

        if (!Number.isFinite(value)) {
          setResult("Erro");
          return prev;
        }

        const formatted = Math.round(value * 1e12) / 1e12;
        setResult(String(formatted));
        return String(formatted);
      } catch {
        setResult("Erro");
        return prev;
      }
    });
  }

  function handleKey(value: string) {
    if (value === "AC") return resetAll();
    if (value === "DEL") return delOne();
    if (value === "=") return calculate();
    return appendValue(value);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const k = e.key;

      if (k === "Escape") return resetAll();
      if (k === "Backspace") return delOne();
      if (k === "Enter" || k === "=") return calculate();

      if (k === "+" || k === "-" || k === "*" || k === "/") {
        e.preventDefault();
        return appendValue(k);
      }

      if (k === "." || (k >= "0" && k <= "9")) {
        return appendValue(k);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const hint = "Teclas: 0–9, + − × ÷, Enter (=), Backspace (DEL), Esc (AC)";

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-zinc-900">Calculadora</h1>
          <p className="mt-1 text-sm text-zinc-600">{hint}</p>
        </header>

        <section className="rounded-3xl border border-zinc-200 #efefef p-5 shadow-sm">
            <div className="rounded-2xl bg-zinc-950 px-4 py-5 text-right text-white shadow-inner ring-1 ring-white/10">
              <div className="min-h-[22px] truncate text-xs tracking-widest text-zinc-300">
                {displayExpression}
              </div>

              <div className="mt-2 min-h-[52px] truncate text-4xl font-semibold tracking-wider tabular-nums">
                {result ? result : displayExpression}
              </div>
            </div>


          <div className="mt-5 grid grid-cols-4 gap-3">
            {KEYS.map((k) => (
              <button
                key={k.label}
                type="button"
                onClick={() => handleKey(k.value)}
                  className={[
                    "rounded-2xl px-4 py-4 text-base font-semibold",
                    "transition duration-150 ease-out",
                    "active:scale-[0.97] active:translate-y-[1px]",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-2",
                    "shadow-sm hover:shadow-md",
                    "border border-zinc-200",
                    k.variant === "primary"
                      ? "bg-zinc-900 text-white hover:bg-zinc-800 border-zinc-900"
                      : k.variant === "danger"
                      ? "bg-red-600 text-white hover:bg-red-500 border-red-600"
                      : "bg-white text-zinc-900 hover:bg-zinc-50",
                    k.colSpan === 2 ? "col-span-2" : "",
                    k.rowSpan === 2 ? "row-span-2" : "",


                  ].join(" ")}

                aria-label={`Tecla ${k.label}`}
              >
                {k.label}
              </button>
            ))}
          </div>

        <footer className="mt-5 text-center text-xs text-zinc-500">
          Dica: “DEL” apaga 1 caractere. “AC” limpa tudo.
        </footer>

        </section>
      </div>
    </main>
  );
}
