"use client";

export function StartOver() {
  async function startOver() {
    await fetch("/api/reset", { method: "POST" });
    window.location.reload();
  }

  return (
    <button type="button" className="button-secondary shrink-0 !py-2 text-sm" onClick={startOver}>
      Start over
    </button>
  );
}
