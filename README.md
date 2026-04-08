# claude-eta

Lightweight ETA estimator for [Claude Code](https://docs.anthropic.com/en/docs/claude-code). Shows a time estimate before each task so you know whether to wait or grab coffee.

```
[ETA] ~3-5 min
```

## How it works

A single `UserPromptSubmit` hook analyzes your prompt with keyword heuristics and outputs an ETA. No API keys, no external calls, no token cost — runs entirely locally in ~10ms.

| Prompt pattern | Estimate |
|---|---|
| Fix typo, rename, simple edits | ~30s |
| Add/write tests, refactor, extract | ~3-5 min |
| Build, create, implement new features | ~5-10 min |
| Redesign, rewrite, overhaul | ~10-15 min |
| Long prompts (50+ words) | ~5-10 min |
| Medium prompts (20-50 words) | ~2-4 min |
| Everything else | ~1-2 min |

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

If you already have `UserPromptSubmit` hooks, add the eta hook entry to your existing `hooks` array:

```json
{
  "type": "command",
  "command": "node ~/.claude-eta/bin/eta.mjs",
  "timeout": 3
}
```

### 3. Restart Claude Code

The ETA will appear as a system note on every prompt.

## Accuracy

Estimates are heuristic-based — they won't be perfect, but they're good enough to tell you "wait at your desk" vs "go do something else." The goal is directional, not precise.

## Uninstall

1. Remove the hook entry from `~/.claude/settings.json`
2. Delete the clone: `rm -rf ~/.claude-eta`

## License

MIT
