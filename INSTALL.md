# Install askmine

One command for each program. For every other agent, https://app.askmine.dev/add shows how.

**Claude Code**

```
claude plugin install askmine --marketplace askmine/plugins
```

**Codex**

```
codex plugin marketplace add askmine/plugins && codex plugin add askmine@askmine
```

**Copilot CLI**

```
copilot plugin marketplace add askmine/plugins && copilot plugin install askmine@askmine
```

**Gemini CLI**

```
gemini extensions install https://github.com/askmine/plugins
```

**Antigravity**

```
agy plugin install https://github.com/askmine/plugins
```

## Or with a line to your session

Then a question that you pass on reaches the session by itself, and a copy of it drafts the answer. These have code of their own, and each has a page that says what it may do.

**Claude Code**

```
claude plugin install askmine-live --marketplace askmine/plugins
```

**Codex**

```
codex plugin marketplace add askmine/plugins && codex plugin add askmine@askmine && codex plugin add askmine-live@askmine
```

**OpenCode**

```
opencode plugin add github:askmine/plugins#opencode
```

The next time Codex starts, it asks whether the hooks of this plugin may run. Without them, nothing arrives.
