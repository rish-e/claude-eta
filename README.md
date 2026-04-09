# claude-eta

Lightweight ETA estimator for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Shows a time estimate before each task so you know whether to wait or grab coffee.

```
[ETA] ~3-5 min — multi-file refactor
```

## Modes

### Heuristic (default)

Keyword-based estimation. No API key, no external calls, no token cost. Runs locally in ~10ms.

| Prompt pattern | Estimate |
|---|---|
| Fix typo, rename, simple edits | ~30s |
| Add/write tests, refactor, extract | ~3-5 min |
| Build, create, implement new features | ~5-10 min |
| Redesign, rewrite, overhaul | ~10-15 min |
| Long prompts (50+ words) | ~5-10 min |
| Medium prompts (20-50 words) | ~2-4 min |
| Everything else | ~1-2 min |

### API

Uses Claude Haiku to analyze your prompt and return a smarter, context-aware estimate. Requires an Anthropic API key. Costs ~100 tokens per prompt (~$0.0001).

```
[ETA] ~4 min — needs test setup and multi-file changes
```

Falls back to heuristic mode automatically if the API call fails or no key is set.

## Install

**Requirements:** Node.js 18+ (you already have this if you use Claude Code)

### 1. Clone

```bash
git clone https://github.com/rish-e/claude-eta.git ~/.claude-eta
```

### 2. Add the hook

Add this to your `~/.claude/settings.json` under `hooks.UserPromptSubmit`:

```json
{
  "hooks": {
    "UserPromptSubmit": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node ~/.claude-eta/bin/eta.mjs",
            "timeout": 3
          }
        ]
      }
    ]
  }
}
```

If you already have `UserPromptSubmit` hooks, add the eta entry to your existing `hooks` array:

```json
{
  "type": "command",
  "command": "node ~/.claude-eta/bin/eta.mjs",
  "timeout": 3
}
```

### 3. Choose your mode

**Heuristic (default)** — no extra setup needed.

**API mode** — set these environment variables (in your `.zshrc`, `.bashrc`, or hook config):

```bash
export CLAUDE_ETA_MODE=api
export ANTHROPIC_API_KEY=sk-ant-...
```

Or inline in the hook command:

```json
{
  "type": "command",
  "command": "CLAUDE_ETA_MODE=api ANTHROPIC_API_KEY=sk-ant-... node ~/.claude-eta/bin/eta.mjs",
  "timeout": 5
}
```

> **Note:** API mode needs a slightly higher timeout (5s) to allow for the Haiku call.

### 4. Restart Claude Code

The ETA will appear as a system note on every prompt.

## Uninstall

1. Remove the hook entry from `~/.claude/settings.json`
2. Delete the clone: `rm -rf ~/.claude-eta`

## License

MIT
