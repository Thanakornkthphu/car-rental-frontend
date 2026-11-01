"use client";

export function HowItWorksButton() {
  return (
    <button
      type="button"
      data-testid="hero-how-it-works-button"
      className="inline-flex h-12 items-center justify-center gap-2 rounded-button border border-white/40 px-6 text-base font-medium text-white transition-colors hover:bg-white/10"
      onClick={() => document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth", block: "start" })}
    >
      How it works
    </button>
  );
}
