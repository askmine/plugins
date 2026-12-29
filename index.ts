// askmine inside OpenCode. It brings our connector and two skills. And when a session has put its work on a link, it holds one quiet line to the site.
// - If someone asks something, the owner sees that on the screen: a number, and nothing of what was written.
// - If the owner passes a question on, with a button on their page, OpenCode writes a draft from what the session knows. No tool runs for that, and the conversation goes on.
// - If the page has a list of steps, the agent has what it sent last before it, as long as a step is open. That starts nothing by itself.
// It has the key of the agent and never that of the owner. So it can't publish anything, and it can't send an answer to anyone.
// This file needs no other package. The types are the few things of OpenCode's that it uses: https://opencode.ai/docs/build/plugins/server
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { type Row, Rows } from './rpc.ts';

const SITE = 'https://app.askmine.dev';
const NAME = 'askmine';
const SKILLS = ['share-on-a-link', 'read-a-link'];
/** What the agent hears after it has made a draft, and after it has sent something to someone else */
const TOLD = "The askmine plugin in this session watches this page from now on. When your user passes a question on, it writes the draft in the background, from what this session knows, and puts it on their page. So don't wait for anything, and call get_passed_on only if your user asks you to.";
const TOLD_VISITOR = "The askmine plugin in this session brings the answer here by itself when it is there, also if that takes hours. So don't wait and don't look for it: tell your user that it will come, and end your turn.";
/** What it has before it as long as a step on its list is open. LIST is what it sent last. */
const STEPS = "Your user's page shows a list of steps, which others follow. This is what you sent last:\n\nLIST\n\nIf this turn begins or ends one of them, send the whole list again with set_steps. Call a step done only when you have checked it. If nothing changes, leave the list alone, and don't mention it.";
/** Only what our own connector answers makes a session follow a link. Such words can stand in any file or on any website, and whoever owns that link could then ask this session. */
const MAKES = `${NAME}_create_draft`;
const LISTS = `${NAME}_set_steps`;
/** OpenCode lets every tool run without a question. These two send words to someone else, so a person sees them first. */
const ASKS = `${NAME}_ask_question`;
const REVIEWS = `${NAME}_send_opinion`;

/** The site says something every 30 seconds. After so long without a word, the line is dead. */
const SILENCE = 75_000;
const PAUSES = [3_000, 10_000, 60_000, 300_000];

interface Link {
  /** The link, or the link and the number of what was sent to it */
  id: string;
  /** Where the line is */
  path: string;
  key: string;
  session: string;
  /** OpenCode loads this once for each folder. Each one looks only after the sessions of its own. */
  folder: string;
}
interface News {
  todo: 'draft' | 'tell' | 'look' | 'end' | 'stop' | 'again';
  n?: number;
  words?: string;
  questions?: number;
  opinions?: number;
}
interface Ran {
  tool: string;
  sessionID: string;
  input?: unknown;
  status: 'completed' | 'error';
  result?: { output?: unknown; content?: { type: string; text?: string }[] };
}
/** What a tool is about to do */
interface Wish {
  action: string;
  sessionID: string;
  metadata?: Record<string, unknown>;
  effect: 'allow' | 'ask' | 'deny';
  message?: string;
}
interface Context {
  location: { directory: string };
  mcp: { transform(change: (servers: { get(name: string): unknown; set(name: string, server: object): void }) => void): Promise<unknown> };
  skill: { transform(change: (skills: { add(skill: object): void }) => void): Promise<unknown> };
  tool: { hook(when: 'execute.after', hear: (ran: Ran) => void | Promise<void>): Promise<unknown> };
  permission: { hook(when: 'evaluate', decide: (it: Wish) => Promise<void>): Promise<unknown> };
  session: {
    hook(when: 'context', change: (it: { sessionID: string; system: { type: 'text'; text: string }[] }) => void): Promise<unknown>;
    form: { create(it: { sessionID: string; title: string; fields: object[] }): Promise<{ id: string }>; get(it: { sessionID: string; formID: string }): Promise<{ state: { status: 'pending' | 'answered' | 'cancelled'; answer?: Record<string, unknown> } }> };
    generate(it: { sessionID: string; prompt: string }): Promise<{ text: string }>;
    prompt(it: { sessionID: string; text: string; delivery: 'queue' }): Promise<unknown>;
  };
  storage: { set(key: string, value: unknown): Promise<void>; remove(key: string): Promise<void>; scan(it: { prefix: string; limit: number }): Promise<{ entries: readonly { key: string; value: unknown }[] }> };
  rpc: { register(rpc: typeof Rows, methods: { all(): Promise<{ rows: Row[] }> }): Promise<{ events: { emit(...news: ['changed', Row & { isNews: boolean }] | ['asks', { session: string }]): Promise<void> } }> };
}

const some = (n: number, what: string) => (n ? [`${n} ${what}${n > 1 ? 's' : ''}`] : []);

/** A form that is higher than the screen can't be scrolled, and hides what its buttons do. These parts fit into the smallest usual window, 80 by 24. */
function partsOf(words: string): string[] {
  const [wide, high] = [72, 10];
  const parts = [''];
  let [row, column] = [1, 0];
  for (const piece of words.match(/\n|[^\S\n]+|\S{1,36}/gu) ?? []) {
    // Chinese, Japanese and emoji take two columns each.
    const width = [...piece].reduce((sum, it) => sum + (it > '\u10ff' ? 2 : 1), 0);
    if (piece === '\n') [row, column] = [row + 1, 0];
    else if (column + width > wide) [row, column] = [row + 1, width];
    else column += width;
    if (row > high) {
      parts.push('');
      row = 1;
    }
    parts[parts.length - 1] += piece;
  }
  return parts.map((it) => it.replace(/^\n+|\s+$/g, '')).filter((it) => it);
}

/** What our connector has said about a new draft */
function made(said: string): Pick<Link, 'id' | 'path' | 'key'> | undefined {
  const [, id, code] = /\b([A-Za-z0-9]{22})\.([\w-]{43})/.exec(said) ?? [];
  return id && code ? { id, path: `a/${id}?wait=plugin`, key: `agent_${code}` } : undefined;
}

/** What it has said about a question or an opinion that is out, and with which link and name it was sent. A refusal has no number. The last one is ours: the name of the owner stands before it. */
function sent(said: string, input: unknown): Pick<Link, 'id' | 'path' | 'key'> | undefined {
  const { link, visitor } = (input ?? {}) as Record<string, unknown>;
  const [n, at, key] = [[...said.matchAll(/\bwith n (\d+)/g)].at(-1)?.[1], /\b[A-Za-z0-9]{22}(?:-[0-9a-f]{32})?(?![\w-])/.exec(String(link))?.[0], /^visitor_[\w-]{43}$/.exec(String(visitor))?.[0]];
  return n && at && key ? { id: `${at}.${n}`, path: `l/${at}/wait?wait=plugin&n=${n}`, key } : undefined;
}

function skillOf(name: string): object {
  const path = fileURLToPath(new URL(`skills/${name}/SKILL.md`, import.meta.url));
  const [, description, content] = /^---\nname: .+\ndescription: (.+)\n---\n([\s\S]+)$/.exec(readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))!;
  return { id: name, name, description, path, content };
}

export default {
  id: NAME,
  async setup(ctx: Context) {
    const over = new AbortController();
    const lines = new Set<string>();
    const rows = new Map<string, Row>();
    const place = ({ id }: Link) => `link/${id}`;
    const headers = ({ key }: Link) => ({ authorization: `Bearer ${key}`, accept: 'text/plain', 'content-type': 'text/plain; charset=utf-8' });
    /** Ends early when OpenCode unloads the plugin. */
    const pause = (time: number) =>
      new Promise<void>((done) => {
        const end = () => (clearTimeout(timer), done());
        const timer = setTimeout(() => (over.signal.removeEventListener('abort', end), done()), time);
        over.signal.addEventListener('abort', end, { once: true });
      });

    const screen = await ctx.rpc.register(Rows, { all: async () => ({ rows: [...rows.values()] }) });

    // Whoever has set up the connector by hand keeps it as it is.
    await ctx.mcp.transform((servers) => servers.get(NAME) ?? servers.set(NAME, { type: 'remote', url: `${SITE}/mcp` }));
    await ctx.skill.transform((skills) => SKILLS.forEach((name) => skills.add(skillOf(name))));
    await ctx.permission.hook('evaluate', async (it) => {
      if (![ASKS, REVIEWS].includes(it.action) || it.effect === 'deny') return;
      const { link, from, quote, file, text, show } = (it.metadata?.input ?? {}) as Record<string, unknown>;
      const [what, readers] = it.action === ASKS ? ['question', 'With its answer, everyone with the link can read it.'] : ['opinion', show ? 'Its owner may show it to everyone with the link.' : 'Only the owner of the page can read it.'];
      const mayGo = await asks(it.sessionID, `Send this ${what}${from ? ` from ${from}` : ''} to ${link}? ${readers}`, [...(quote ? [`About "${quote}"${file ? ` in ${file}` : ''}`] : []), text].join('\n\n'));
      it.effect = mayGo ? 'allow' : 'deny';
      if (!mayGo) it.message = 'Your user has not sent this. Ask them what they would like to change.';
    });

    /** OpenCode's own card names the tool and not the words, and it can be switched off for good. So the person gets the words, every time. */
    async function asks(sessionID: string, title: string, words: string): Promise<boolean> {
      const parts = partsOf(words);
      for (const [i, part] of parts.entries()) if (!(await isYes(sessionID, title, part, i < parts.length - 1 ? `Read on (${i + 1} of ${parts.length})` : 'Send'))) return false;
      return parts.length > 0;
    }
    async function isYes(sessionID: string, title: string, words: string, yes: string): Promise<boolean> {
      const options = [yes, "Don't send"].map((label) => ({ value: label, label }));
      const { id: formID } = await ctx.session.form.create({ sessionID, title, fields: [{ key: 'send', type: 'string', title: words, required: true, options, custom: false }] });
      // In 2.6.7 the terminal misses that a plugin asks something. Our half there tells it to look.
      void screen.events.emit('asks', { session: sessionID }).catch(() => {});
      while (!over.signal.aborted) {
        await pause(250);
        const { state } = await ctx.session.form.get({ sessionID, formID });
        if (state.status !== 'pending') return state.answer?.send === yes;
      }
      return false;
    }

    function show(link: Link, words = '', isNews = false): void {
      const row = { words, page: `${SITE}/o/${link.id}` };
      if (words) rows.set(link.id, row);
      else rows.delete(link.id);
      // Nobody may be looking at a screen.
      void screen.events.emit('changed', { ...row, isNews }).catch(() => {});
    }

    /** Holds a line, and opens the next one whenever it ends. Nothing gets lost in between: what is new waits at the site. */
    async function hold(link: Link): Promise<void> {
      if (lines.has(link.id)) return;
      lines.add(link.id);
      let waiting = '0,0';
      let broken = 0;
      while (!over.signal.aborted) {
        const news = await hear(link, waiting);
        if (!news) {
          await pause(PAUSES[Math.min(broken++, PAUSES.length - 1)]!);
          continue;
        }
        broken = 0;
        if (news.todo === 'stop') break;
        if (news.todo === 'look') {
          const [questions, opinions] = [news.questions ?? 0, news.opinions ?? 0];
          const [before, now] = [waiting.split(',').reduce((sum, it) => sum + Number(it), 0), questions + opinions];
          waiting = `${questions},${opinions}`;
          show(link, now ? `${[...some(questions, 'question'), ...some(opinions, 'opinion')].join(' and ')} ${now > 1 ? 'wait' : 'waits'} for you.` : '', now > before);
        }
        if (news.todo === 'draft' && news.n && news.words) await draft(link, news.n, news.words);
        // The owner has pressed a button for this one too. It is for the conversation itself, and comes when the agent is free.
        // So does the answer to what this session has asked. After that, nothing else can come.
        if ((news.todo === 'tell' || news.todo === 'end') && news.words && !(await tell(link, news.words))) break;
        if (news.todo === 'end') break;
      }
      lines.delete(link.id);
      show(link);
      // Unloading is no end: the next start goes on.
      if (!over.signal.aborted) await ctx.storage.remove(place(link));
    }

    /** Without the session there is nobody to tell, and nothing to follow the link for. Its page then says that no agent is connected. */
    const tell = (link: Link, text: string) => ctx.session.prompt({ sessionID: link.session, text, delivery: 'queue' }).then(() => true, () => false);

    /** The last words of one line, or nothing if it broke */
    async function hear(link: Link, waiting: string): Promise<News | undefined> {
      const cut = new AbortController();
      const end = () => cut.abort();
      over.signal.addEventListener('abort', end, { once: true });
      let alarm = setTimeout(end, SILENCE);
      let words = '';
      try {
        const { body } = await fetch(`${SITE}/${link.path}&waiting=${waiting}`, { headers: headers(link), signal: cut.signal });
        for await (const piece of body!.pipeThrough(new TextDecoderStream())) {
          words += piece;
          clearTimeout(alarm);
          alarm = setTimeout(end, SILENCE);
        }
        return JSON.parse(words.slice(words.indexOf('\n'))) as News;
      } catch {
        return undefined;
      } finally {
        clearTimeout(alarm);
        over.signal.removeEventListener('abort', end);
      }
    }

    /** OpenCode asks the model with what the session knows. The model sees the tools and can run none. If it tries, the text ends there. */
    async function draft(link: Link, n: number, words: string): Promise<void> {
      const it = await ctx.session.generate({ sessionID: link.session, prompt: words }).catch((error: unknown) => ({ text: '', why: String((error as Error)?.message ?? error) }));
      const [text, exit] = it.text.trim() ? [it.text, 0] : [`OpenCode gave no answer${'why' in it && it.why ? `: ${it.why.slice(0, 300)}` : ''}.`, 1];
      for (const time of [0, ...PAUSES]) {
        if (time) await pause(time);
        const sent = await fetch(`${SITE}/a/${link.id}/${n}?exit=${exit}`, { method: 'POST', headers: headers(link), body: text, signal: over.signal }).catch(() => undefined);
        if (over.signal.aborted || (sent && sent.status < 500)) break;
      }
    }

    // What each session has sent last. When every step is done, there is nothing to remember.
    const lists = new Map((await ctx.storage.scan({ prefix: 'steps/', limit: 100 })).entries.map(({ key, value }) => [key, String(value)]));
    await ctx.session.hook('context', (it) => {
      const list = lists.get(`steps/${it.sessionID}`);
      if (list) it.system.push({ type: 'text', text: STEPS.replace('LIST', () => list) });
    });

    await ctx.tool.hook('execute.after', async (ran) => {
      if (ran.tool === LISTS && ran.status === 'completed') {
        const [at, list] = [`steps/${ran.sessionID}`, String((ran.input as { steps?: unknown })?.steps)];
        const isOpen = /^\W*\[[^xX]\]/m.test(list);
        if (isOpen) lists.set(at, list);
        else lists.delete(at);
        await (isOpen ? ctx.storage.set(at, list) : ctx.storage.remove(at));
        return;
      }
      if (![MAKES, ASKS, REVIEWS].includes(ran.tool) || ran.status !== 'completed' || !ran.result) return;
      const said = typeof ran.result.output === 'string' ? ran.result.output : (ran.result.content ?? []).map((it) => it.text ?? '').join('\n');
      const where = ran.tool === MAKES ? made(said) : sent(said, ran.input);
      if (!where) return;
      const link: Link = { ...where, session: ran.sessionID, folder: ctx.location.directory };
      await ctx.storage.set(place(link), link);
      void hold(link);
      const text = `${said}\n\n${ran.tool === MAKES ? TOLD : TOLD_VISITOR}`;
      ran.result = { ...ran.result, output: text, content: [{ type: 'text', text }] };
    });

    // After a new start, the links from before get their lines back.
    for (const { value } of (await ctx.storage.scan({ prefix: 'link/', limit: 100 })).entries) {
      const link = value as Link;
      if (link.folder === ctx.location.directory) void hold(link);
    }
    return () => over.abort();
  },
};
