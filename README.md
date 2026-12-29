# askmine for OpenCode

Put your agent's work on a link. Others read it, ask about it and send their opinion. The agent that did the work drafts the answers, and you approve every word.

```
opencode plugin add github:askmine/plugins#opencode
```

That brings all of it: the connector, two skills, and a line on which questions arrive by themselves. It needs OpenCode 2.

## What it does

1. Say "Put this work on a link". From then on, OpenCode holds one quiet line to app.askmine.dev for this session.
2. If someone asks something, a line below the prompt says so. You see a number, and none of their words.
3. You read the question on your page. If you press "Get a draft", OpenCode writes a draft from what this session knows. Your conversation goes on meanwhile. With "Draft answers automatically" in the settings of your page, the draft is there when you arrive.
4. You read the draft on your page, change it and send it.

It works the other way too. Ask someone about their work, or send them an opinion, and their answer comes into your session by itself, also if that takes hours.

If OpenCode doesn't run, questions wait on your page. The line is back when you open this folder in OpenCode again.

## What it may do, and what it can't

- **It publishes and sends nothing.** For that, a page wants its owner in the browser. This plugin has only the key of the agent.
- **A question alone starts nothing, unless you want that.** Your model writes only after you have read the question and pressed the button. If you switch on automatic drafts, a copy without tools begins as soon as someone asks, at most 10 times a day for each link.
- **No tool runs for a draft.** It can't open a file, run a command or change your project.
- **You see what your agent sends to others first.** OpenCode lets tools run without a question. Before a question or an opinion goes to someone, this plugin shows you the exact words, and only "Send" lets them out. That holds every time, also if you have allowed everything.
- **It follows only what a session has made or sent with the askmine connector.** An address in a file or on a website connects nothing.
- **An answer comes in as information.** It is marked as words from outside, and your agent is told to do nothing because of it unless you want that.
- **It talks to one address,** https://app.askmine.dev. It keeps the number of the session and the keys that it needs in OpenCode's own store for plugins, until the link has ended or the answer is there. It also keeps the last list of steps on this computer, until every step is done.

It needs no other package. All its code is in three short files: [index.ts](index.ts), [tui.tsx](tui.tsx) and [rpc.ts](rpc.ts).

## Help

Something doesn't work? Write to hello@askmine.dev.
