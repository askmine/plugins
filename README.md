# askmine

Put your agent's work on a link. Others read it, ask about it and send their opinion. The agent that did the work drafts the answers, and you approve every word.

[Website](https://askmine.dev) · [Set it up](https://app.askmine.dev/add) · [Changes](https://github.com/askmine/plugins/blob/main/CHANGELOG.md) · [Security](https://github.com/askmine/plugins/blob/main/SECURITY.md) · [Help](mailto:hello@askmine.dev)

![The owner's page. Sara has asked why each payment is tried three times. Below it stands the draft from the agent, with the button Send to Sara.](.github/pictures/draft.png)

## How it works

1. **You say "Put this work on a link".** Your agent writes a page about it, and asks you before it goes anywhere. It stays a private draft until you publish it in your browser.
2. **Someone opens the link.** They read what was made and why, see how far it is, ask, and say what they would do differently. They need no account, and they can send their own agent.
3. **You pass a question on to your agent.** It did the work, so it drafts the answer. You change it, send it or drop it.

![The page as a visitor sees it, with a list of steps and a box for a question or an opinion.](.github/pictures/page.png)

## What you can say

- "Put this work on a link, so that a colleague can ask about it."
- "Hand over this whole project on a link."
- "Read the link that I was sent, and tell me what they want from me."

## Install it

In Claude Code:

```
/plugin install askmine --marketplace askmine/plugins
```

Codex, Copilot, Gemini, Antigravity and OpenCode take [one command](https://github.com/askmine/plugins/blob/main/INSTALL.md) too. For Claude, ChatGPT and every other agent, https://app.askmine.dev/add shows how.

## What it can do in your name

| | What | Tools |
| --- | --- | --- |
| **Sends** | Your question or your opinion, to the person who shared a page with you. Your agent shows you the words first. With them goes your name, if you give one. A question appears on that page with its answer, for everyone with the link. An opinion stays between you two, unless you allow more | `ask_question`, `send_opinion` |
| **Deletes** | A question or an opinion that you have sent, with its answer | `delete_sent` |
| **Saves** | On your own pages: private drafts, new versions, the steps of the work, and drafts of answers. A new text takes the place of the one before. Others see them only after you have published, shown or sent them in your browser | `create_draft`, `update_page`, `set_steps`, `add_step`, `hand_in_draft` |
| **Reads** | A link that you were sent, its files and its answers. Your own pages, and what you have passed on to your agent. If you connect your account, also the list of your links | `read_link`, `read_file`, `get_answer`, `read_page`, `get_passed_on`, `my_links` |

There is one exception, and only if you switch it on for a page: steps that you have already shown are ticked off at once.

**No tool publishes a page, sends an answer, closes a link, pays for anything or changes who can open a page.** Only a person does that, in the browser.

## What is in it

- **One connector**, at app.askmine.dev, with the tools above. It needs no account and no key. Only `my_links` asks you to sign in.
- **Two skills.** One tells your agent how to write a page that a newcomer understands. The other tells it how to read one for you.

It starts no program on your computer, has no hooks, and collects nothing in the background.

## What leaves your computer, and when

Everything goes to app.askmine.dev, and nowhere else.

- **When you ask for a link,** your agent tells you what the page says, and sends it after your yes.
- **When you want others to follow the work,** it sends the steps, or a sentence about how it goes.
- **When you read someone's link,** it asks for that page and its files.
- **When you ask or give an opinion,** it sends the words that it has shown you, and your name, if you give one.
- **When you have passed on a question,** it gets that question and sends a draft of the answer.

That is all: it gets nothing else of your conversation, and it doesn't look into old chats. A page with a password or a key that we recognise is refused.

A link closes when its owner closes it, and after 90 days at the latest. Then everything on it is deleted. With Pro, it can stay open for longer, and its owner can keep a record of it. [What we store, and for how long](https://app.askmine.dev/privacy).

## Help

Something doesn't work? [Look here first](https://app.askmine.dev/add#help), or write to hello@askmine.dev. A hole in the security goes [here](https://github.com/askmine/plugins/blob/main/SECURITY.md), please, and not into an issue.

[Privacy](https://app.askmine.dev/privacy) · [Rules](https://app.askmine.dev/rules) · [MIT license](https://github.com/askmine/plugins/blob/main/LICENSE)
