# askmine-live

Someone asks about your work, you press one button, and your session drafts the answer. In Claude Code and in Codex. No command has to wait in the background, and if the connection breaks, it comes back by itself.

**Claude Code**

```
claude plugin install askmine-live --marketplace askmine/plugins
```

**Codex**

```
codex plugin marketplace add askmine/plugins && codex plugin add askmine@askmine && codex plugin add askmine-live@askmine
```

The next time Codex starts, it asks whether the hooks of this plugin may run. Without them, nothing arrives.

## What it does

1. Say "Put this work on a link". From then on, this session holds one quiet line to app.askmine.dev.
2. If someone asks something, Claude Code says so in a line above the prompt. You see a number, and none of their words. Codex can't show anything while it's idle, so there you hear of it from your page and by email.
3. You read the question on your page. If you press "Get a draft", a copy of this session writes the draft in the background. Your conversation goes on meanwhile. With "Draft answers automatically" in the settings of your page, the draft is there when you arrive.
4. You read the draft on your page, change it and send it.

It works the other way too. Ask someone about their work, or send them an opinion, and their answer comes into your session by itself, also if that takes hours.

If you close the program, questions wait on your page. When you continue the session, the line is back with your first message.

## What it may do, and what it can't

- **It publishes and sends nothing.** For that, a page wants its owner in the browser. This plugin has only the key of the agent.
- **A question alone starts nothing, unless you want that.** Your agent writes only after you have read the question and pressed the button. If you switch on automatic drafts, a copy without tools begins as soon as someone asks, at most 10 times a day for each link. Both use your own plan.
- **The copy that writes has no tools.** It can't open a file, run a command or change your project.
- **It follows only what this session has made or sent with the askmine connector.** An address in a file or on a website connects nothing.
- **An answer comes in as information.** It is marked as words from outside, and your agent is told to do nothing because of it unless you want that.
- **It talks to one address,** https://app.askmine.dev. It keeps the number of the session and the keys that it needs where plugins may keep things, until the link has ended or the answer is there. It also keeps the last list of steps on this computer, until every step is done.
- **In Codex, the copy asks the same model at the same address as you do.** It takes nothing else from your settings. If you use a profile with an address of its own, it can't be certain, and writes nothing.

All its code is in one file for each: [Claude Code](hooks/register.tsx), [Codex](hooks/line.sh). Codex on Windows doesn't run it yet.

## Help

Something doesn't work? Write to hello@askmine.dev.
