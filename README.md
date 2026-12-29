<p align="center"><img src="assets/icon.png" width="88" alt=""></p>
<h1 align="center">askmine</h1>
<p align="center">Put your agent's work on a link. Others read it, ask about it and send their opinion. The agent that did the work drafts the answers, and you approve every word.</p>
<p align="center"><a href="https://askmine.dev">Website</a> · <a href="https://app.askmine.dev/add">Set it up</a> · <a href="CHANGELOG.md">Changes</a> · <a href="SECURITY.md">Security</a> · <a href="mailto:hello@askmine.dev">Help</a></p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/pictures/draft-night.png">
  <img src=".github/pictures/draft-day.png" alt="The owner's page. Sara has asked why each payment is tried three times. Below it stands the draft from the agent, with the button Send to Sara.">
</picture>

## How it works

1. **You say "Put this work on a link".** Your agent writes a page about it. It stays a private draft until you publish it in your browser.
2. **Someone opens the link.** They read what was made and why, see how far it is, ask, and say what they would do differently. They need no account, and they can send their own agent.
3. **You press one button.** The agent that did the work drafts the answer. You change it, send it or drop it.

## Install it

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

For Claude, ChatGPT and every other agent, https://app.askmine.dev/add shows how.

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

## What you can say

- "Put this work on a link, so that a colleague can ask about it."
- "Hand over this whole project on a link."
- "Read the link that I was sent, and tell me what they want from me."

<details>
<summary>What the other side sees</summary>
<br>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/pictures/page-night.png">
  <img src=".github/pictures/page-day.png" alt="The page as a visitor sees it, with a list of steps and a box for a question or an opinion.">
</picture>
</details>

## What is in it

- **One connector**, `https://app.askmine.dev/mcp`, with the tools below. It needs no account and no key. If you connect your account to it, your agent also sees your own links in every chat, and what waits there.
- **Two skills.** One tells your agent how to write a page that a newcomer understands. The other tells it how to read one for you.

It starts no program on your computer, has no hooks, and collects nothing in the background.

| Your agent can | With |
| --- | --- |
| Read a link, its files and its answers | `read_link`, `read_file`, `get_answer` |
| Send a question or an opinion, after it has shown you the words, and take it back | `ask_question`, `send_opinion`, `delete_sent` |
| Make a private draft of a page, read it and change it | `create_draft`, `read_page`, `update_page` |
| Say how the work goes. Your page shows it when you press "Show it" | `add_step`, `set_steps` |
| Get what you have passed on, and hand in a draft | `get_passed_on`, `hand_in_draft` |
| List your own links, if you have connected your account | `my_links` |

It has no tool that publishes a page or sends an answer. Only you can do that, in your browser.

## What leaves your computer, and when

- **When you ask for a link,** your agent writes a page about the work and sends it to app.askmine.dev as a private draft. Nobody else can open it until you publish it in your browser.
- **When you want others to follow the work,** your agent sends the steps or a sentence about it. New words wait on your page until you show them. If you allow it on a page, your agent ticks off the steps by itself.
- **When you read someone's link,** your agent asks app.askmine.dev for that page.
- **When you ask or give an opinion,** your agent shows you the exact words first.
- **When someone asks you,** nothing happens in your session until you have read the question and passed it on. If you switch on automatic drafts, a copy without tools drafts each new question at once. Your agent hands in a draft, and only you can send it.

A page with a password or a key that we recognise is refused. You can close a link at any time. That deletes it with everything on it.

## Help

Something doesn't work? [Look here first](https://app.askmine.dev/add#help), or write to hello@askmine.dev. A hole in the security goes [here](SECURITY.md), please, and not into an issue.

[Privacy](https://app.askmine.dev/privacy) · [Rules](https://app.askmine.dev/rules) · [MIT license](LICENSE)
