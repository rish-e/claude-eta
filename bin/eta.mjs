#!/usr/bin/env node

// claude-eta: Lightweight ETA estimator for Claude Code tasks.
// Runs as a UserPromptSubmit hook — outputs a one-line ETA estimate.
//
// Modes:
//   CLAUDE_ETA_MODE=heuristic  (default) — keyword-based, no API key, instant
//   CLAUDE_ETA_MODE=api        — uses Claude Haiku for smarter estimates, needs ANTHROPIC_API_KEY

import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync("/dev/stdin", "utf8"));
const prompt = input.prompt?.trim();

// Skip slash commands, short messages, and follow-ups
if (!prompt || prompt.startsWith("/") || prompt.length < 10) process.exit(0);

const mode = (process.env.CLAUDE_ETA_MODE || "heuristic").toLowerCase();

if (mode === "api") {
  await apiEstimate(prompt);
} else {
  heuristicEstimate(prompt);
}

function heuristicEstimate(prompt) {
  const words = prompt.split(/\s+/).length;
  const lower = prompt.toLowerCase();

  let eta;
  // Keyword matches first (most specific → least specific)
  if (lower.match(/\b(redesign|rewrite|overhaul|large|complex|multiple files)\b/)) {
    eta = "~10-15 min";
  } else if (lower.match(/\b(build|create|implement|new feature|full|entire|migration)\b/)) {
    eta = "~5-10 min";
  } else if (lower.match(/\b(add test|write test|unit test|refactor|move|extract)\b/)) {
    eta = "~3-5 min";
  } else if (lower.match(/\b(fix typo|rename|change name|update text|simple)\b/)) {
    eta = "~30s";
  // Fall back to word count
  } else if (words > 50) {
    eta = "~5-10 min";
  } else if (words > 20) {
    eta = "~2-4 min";
  } else if (words < 8) {
    eta = "~30s";
  } else {
    eta = "~1-2 min";
  }

  console.log(`[ETA] ${eta}`);
}

async function apiEstimate(prompt) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    // Fallback to heuristic if no key
    heuristicEstimate(prompt);
    return;
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 30,
        system: `You estimate how long an AI coding assistant (Claude Code) will take to complete a task.
Reply with ONLY a single time estimate and one short reason. Format: "~TIME — REASON"
Examples: "~30s — simple file read", "~2-3 min — multi-file edit", "~10-15 min — large refactor with tests"
Never exceed 15 words total.`,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await res.json();
    const eta = data.content?.[0]?.text?.trim();
    if (eta) {
      console.log(`[ETA] ${eta}`);
    } else {
      heuristicEstimate(prompt);
    }
  } catch {
    // API failed — fall back silently
    heuristicEstimate(prompt);
  }
}
