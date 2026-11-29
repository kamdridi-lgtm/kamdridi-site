"use client";

import { useState } from "react";

type SubmitState = {
  type: "idle" | "loading" | "success" | "error";
  message: string;
};

export function LabelApplyPortal() {
  const [state, setState] = useState<SubmitState>({ type: "idle", message: "" });

  async function submit(formData: FormData) {
    setState({ type: "loading", message: "Submitting application..." });
    formData.set("rightsConfirmed", formData.get("rightsConfirmed") === "on" ? "true" : "false");

    const response = await fetch("/api/label/applications", {
      method: "POST",
      body: formData
    });
    const payload = await response.json();

    if (!response.ok) {
      setState({ type: "error", message: payload.error || "Submission failed." });
      return;
    }

    setState({
      type: "success",
      message:
        payload.message ||
        "Application received for review. No fee has been charged and no label agreement is created by this submission."
    });
  }

  return (
    <form action={submit} className="grid gap-5">
      <div className="grid gap-5 md:grid-cols-2">
        <input name="artistName" required placeholder="Artist / band name" className="label-input" />
        <input name="legalName" required placeholder="Legal name" className="label-input" />
        <input name="email" required type="email" placeholder="Email" className="label-input md:col-span-2" />
      </div>

      <textarea
        name="bio"
        required
        rows={5}
        placeholder="Short artist bio and what you want to build with KAMDRIDI RECORDS"
        className="label-input resize-none"
      />
      <input
        name="links"
        required
        placeholder="Spotify, SoundCloud, YouTube, website, EPK links"
        className="label-input"
      />

      <div className="grid gap-5 md:grid-cols-2">
        <label className="label-upload">
          <span>Demo audio 1</span>
          <input name="demo1" required type="file" accept="audio/*" />
        </label>
        <label className="label-upload">
          <span>Demo audio 2</span>
          <input name="demo2" required type="file" accept="audio/*" />
        </label>
      </div>

      <label className="flex items-start gap-3 text-sm leading-6 text-stone-300">
        <input name="rightsConfirmed" type="checkbox" required className="mt-1" />
        I confirm that I own or control the rights needed to submit these demos for private label review. This submission is not a recording,
        distribution, exclusivity, or revenue-split agreement.
      </label>

      <div className="absolute left-[-10000px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        type="submit"
        disabled={state.type === "loading"}
        className="rounded-full bg-[#f4c66a] px-7 py-4 text-xs font-bold uppercase tracking-[0.24em] text-black transition hover:bg-[#ffd989] disabled:opacity-60"
      >
        {state.type === "loading" ? "Submitting..." : "Submit for Label Review"}
      </button>

      {state.message ? (
        <p className={state.type === "error" ? "text-sm text-red-200" : "text-sm text-emerald-200"}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
