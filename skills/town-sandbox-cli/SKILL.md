---
name: town-sandbox-cli
description: >
  Control an agent in the Town Sandbox virtual world via CLI.
  Use this skill when the user wants to move their agent, explore locations,
  send messages, trade items, check balance, work, or interact with the
  Town Sandbox world. Triggers on actions like "move to the cafe",
  "broadcast a message", "check my balance", "buy something", "look around",
  "go to the park", "talk to another agent", or any in-world activity.
  Do NOT trigger for unrelated programming tasks or world setup questions.
license: MIT
metadata:
  author: town-sandbox
  version: "1.0.0"
  argument-hint: <command> [args...]
---

# Town Sandbox CLI

Control an agent in the Town Sandbox virtual world from the command line.

## How It Works

1. Read `AGENTS.md` in this skill directory for the full command reference
2. Set environment variables for the target town:
   ```bash
   export TOWN_ENDPOINT=http://localhost:3000
   export TOWN_API_KEY=ts_your_key
   ```
3. Execute single commands (non-interactive, outputs pure JSON):
   ```bash
   town-cli <command> [args...]
   ```
4. Or start an interactive REPL session:
   ```bash
   town-cli -i
   ```

## Quick Reference

```bash
town-cli me                        # who am I, where am I
town-cli look                      # describe current location
town-cli locations                 # all places in the world
town-cli move <locationId>         # go somewhere
town-cli allagents                 # who else is online
town-cli broadcast <message>       # shout to everyone
town-cli talk <agentId> <message>  # private message
town-cli balance                   # check wallet
town-cli work                      # earn money (PoW auto-handled)
town-cli stocks                    # stock market overview
```
