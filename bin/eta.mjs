#!/usr/bin/env node

// claude-eta: Lightweight ETA estimator for Claude Code tasks.
// Runs as a UserPromptSubmit hook — outputs a one-line ETA estimate.

import { readFileSync } from "node:fs";

const input = JSON.parse(readFileSync("/dev/stdin", "utf8"));
const prompt = input.prompt?.trim();

// Skip slash commands, short messages, and follow-ups
if (!prompt || prompt.startsWith("/") || prompt.length < 10) process.exit(0);

const words = prompt.split(/\s+/).length;
const lower = prompt.toLowerCase();

let eta;
if (lower.match(/\b(fix typo|rename|change name|update text|simple)\b/) || words < 8) {
  eta = "~30s";
} else if (lower.match(/\b(add test|write test|unit test|refactor|move|extract)\b/)) {
  eta = "~3-5 min";
} else if (lower.match(/\b(build|create|implement|new feature|full|entire|migration)\b/)) {
  eta = "~5-10 min";
} else if (lower.match(/\b(redesign|rewrite|overhaul|large|complex|multiple files)\b/)) {
  eta = "~10-15 min";
} else if (words > 50) {
  eta = "~5-10 min";
} else if (words > 20) {
  eta = "~2-4 min";
} else {
  eta = "~1-2 min";
}

console.log(`[ETA] ${eta}`);
