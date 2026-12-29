// askmine inside Claude Code. When this session has put its work on a link, or has asked someone else about theirs, this holds one quiet line to the site.
// - If someone asks something, the owner sees that here: a number, and nothing of what was written.
// - If the owner passes a question on, with a button on their page, a copy of the session writes a draft. The copy has no tools. The conversation goes on meanwhile.
// - If the page has a list of steps, Claude hears with each new prompt what it sent last. That starts nothing by itself. It only comes along with a turn that starts anyway.
// - If this session has asked something or has sent an opinion, the answer comes into the conversation by itself.
// It has the key of the agent and never that of the owner. So it can't publish anything, and it can't send an answer to anyone.
import type { EngineInterface, Register } from 'claude-code';

const SITE = 'https://app.askmine.dev';
/** What Claude hears after it has made a draft, and after it has sent something to someone else */
const TOLD = "The askmine plugin in this session watches this page from now on. When your user passes a question on, it writes the draft in the background, from what this session knows, and puts it on their page. So don't wait for anything, and call get_passed_on only if your user asks you to.";
const TOLD_VISITOR = "The askmine plugin in this session brings the answer here by itself when it is there, also if that takes hours. So don't wait and don't look for it: tell your user that it will come, and end your turn.";
/** What it hears with a new prompt, as long as a step on its list is open. LIST is what it sent last. */
const STEPS = "Your user's page shows a list of steps, which others follow. This is what you sent last:\n\nLIST\n\nIf this turn begins or ends one of them, send the whole list again with set_steps. Call a step done only when you have checked it. If nothing changes, leave the list alone, and don't mention it.";
/** Only what our own connector answers makes this session follow a link. Such words can stand in any file or on any website, and whoever owns that link could then ask this session. */
const MAKES = 'mcp__plugin_askmine_askmine__create_draft';
const LISTS = 'mcp__plugin_askmine_askmine__set_steps';
const SENDS = ['mcp__plugin_askmine_askmine__ask_question', 'mcp__plugin_askmine_askmine__send_opinion'];

/** The site says something every 30 seconds. After so long without a word, the line is dead. */
const SILENCE = 75_000;
/** Claude Code cuts every line after ten minutes. The site ends it a little earlier. */
const LONGEST = 590_000;
const PAUSES = [3_000, 10_000, 60_000, 300_000];

interface Link {
  /** The link, or the link and the number of what was sent to it */
  id: string;
  /** Where the line is */
  path: string;
  key: string;
}
interface News {
  todo: 'draft' | 'tell' | 'look' | 'end' | 'stop' | 'again';
  n?: number;
  words?: string;
  questions?: number;
  opinions?: number;
}

/** The lines that are open, and how to cut each one */
const lines = new Map<string, AbortController>();
/** What stands above the prompt, for each link that has something to say */
const rows = new Map<string, string>();

const headers = ({ key }: Link) => ({ authorization: `Bearer ${key}`, accept: 'text/plain', 'content-type': 'text/plain; charset=utf-8' });
const some = (n: number, what: string) => (n ? [`${n} ${what}${n > 1 ? 's' : ''}`] : []);

function show($: EngineInterface, { id }: Link, words?: string): void {
  if (words) rows.set(id, words);
  else rows.delete(id);
  $.ui.invalidate('ui.render');
}

/** Everything that this session has put on a link or has sent to one, also before it was closed and opened again */
async function linksOf($: EngineInterface, session: string): Promise<Link[]> {
  return ((await $.store.get(session)) as Link[] | undefined) ?? [];
}

async function forget($: EngineInterface, session: string, link: Link): Promise<void> {
  const rest = (await linksOf($, session)).filter(({ id }) => id !== link.id);
  await (rest.length ? $.store.set(session, rest) : $.store.delete(session));
}

async function follow($: EngineInterface): Promise<void> {
  const session = await $.session.id();
  for (const link of await linksOf($, session)) if (!lines.has(link.id)) void hold($, session, link);
}

/** Holds a line, and opens the next one whenever it ends. Nothing gets lost in between: what is new waits at the site. */
async function hold($: EngineInterface, session: string, link: Link): Promise<void> {
  let waiting = '0,0';
  let broken = 0;
  lines.set(link.id, new AbortController());
  try {
    // After /clear it is another session, and a copy of it would know nothing about this work.
    while ((await $.session.id()) === session) {
      const news = await hear($, link, waiting);
      if (!news) {
        await $.clock.sleep(PAUSES[Math.min(broken++, PAUSES.length - 1)]!);
        continue;
      }
      broken = 0;
      if (news.todo === 'stop') {
        await forget($, session, link);
        if (news.words) $.ui.toast(news.words);
        return;
      }
      // The answer to what this session has sent. Nothing else can come after it, but if nobody took it, it comes again next time.
      if (news.todo === 'end') {
        if (!news.words || (await tell($, news.words))) await forget($, session, link);
        return;
      }
      if (news.todo === 'look') {
        const [questions, opinions] = [news.questions ?? 0, news.opinions ?? 0];
        const [before, now] = [waiting.split(',').reduce((sum, it) => sum + Number(it), 0), questions + opinions];
        waiting = `${questions},${opinions}`;
        const words = `${[...some(questions, 'question'), ...some(opinions, 'opinion')].join(' and ')} ${now > 1 ? 'wait' : 'waits'} for you.`;
        show($, link, now ? words : undefined);
        if (now > before) void $.ui.notify(words).catch(() => {});
      }
      if (news.todo === 'draft' && news.n && news.words) await draft($, link, news.n, news.words);
      // The owner has pressed a button for this one too. It is for the conversation itself, so it waits until Claude is free.
      if (news.todo === 'tell' && news.words) void tell($, news.words);
    }
  } finally {
    lines.delete(link.id);
    show($, link);
  }
}

/** The last words of one line, or nothing if it broke */
async function hear($: EngineInterface, link: Link, waiting: string): Promise<News | undefined> {
  const cut = new AbortController();
  lines.set(link.id, cut);
  const silence = () => $.clock.after(SILENCE, () => cut.abort());
  let alarm = silence();
  let words = '';
  try {
    for await (const { text } of $.http.stream(`${SITE}/${link.path}&waiting=${waiting}`, { headers: headers(link), timeoutMs: LONGEST }, { signal: cut.signal })) {
      words += text;
      alarm.cancel();
      alarm = silence();
    }
    return JSON.parse(words.slice(words.indexOf('\n'))) as News;
  } catch {
    return undefined;
  } finally {
    alarm.cancel();
  }
}

/** A copy of the conversation writes. It can call no tool, and nothing of it stays in the conversation. */
async function draft($: EngineInterface, link: Link, n: number, words: string): Promise<void> {
  const before = rows.get(link.id);
  show($, link, 'A draft for your page is being written.');
  const it = await $.model.fork({ prompt: words }).catch((error: unknown) => ({ isAnswered: false as const, reason: String(error) }));
  const [text, exit] = it.isAnswered ? [it.text, 0] : [`Claude Code gave no answer (${it.reason}).`, 1];
  for (const pause of [0, ...PAUSES]) {
    if (pause) await $.clock.sleep(pause);
    const sent = await $.http.fetch(`${SITE}/a/${link.id}/${n}?exit=${exit}`, { method: 'POST', headers: headers(link), body: text }).catch(() => undefined);
    if (sent && sent.status < 500) break;
  }
  show($, link, before);
  $.ui.toast(it.isAnswered ? 'A draft is on your page.' : text);
}

/** After someone has stopped Claude, it takes nothing until they write again. Then this comes too. If they leave before that, nobody has heard it. */
async function tell($: EngineInterface, text: string): Promise<boolean> {
  const session = await $.session.id();
  while ((await $.session.id()) === session) {
    const done = await $.prompt.submit({ text }).catch(() => ({ drop: 'it failed' }));
    if (!done || !('drop' in done) || !done.drop) return true;
    await $.clock.sleep(PAUSES[1]!);
  }
  return false;
}

async function connect($: EngineInterface, link: Link): Promise<void> {
  const session = await $.session.id();
  await $.store.set(session, [...(await linksOf($, session)), link]);
  void follow($);
}

export const register: Register = (on) => {
  on('tool.call', { tool: MAKES }, async ($, e, next) => {
    const ran = await next(e);
    const [, id, code] = (ran.deny === undefined && !ran.isError && /\b([A-Za-z0-9]{22})\.([\w-]{43})/.exec(ran.text ?? '')) || [];
    if (!id || !code || ran.deny !== undefined) return ran;
    await connect($, { id, path: `a/${id}?wait=plugin&claude=${encodeURIComponent(await $.session.id())}`, key: `agent_${code}` });
    return { ...ran, context: [...(ran.context ?? []), TOLD] };
  });

  on('tool.call', { tool: SENDS }, async ($, e, next) => {
    const ran = await next(e);
    if (ran.deny !== undefined || ran.isError) return ran;
    // A refusal has no number. The last one is ours: the name of the owner stands before it.
    const [n, at, key] = [[...(ran.text ?? '').matchAll(/\bwith n (\d+)/g)].at(-1)?.[1], /\b[A-Za-z0-9]{22}(?:-[0-9a-f]{32})?(?![\w-])/.exec(String(e.link))?.[0], /^visitor_[\w-]{43}$/.exec(String(e.visitor))?.[0]];
    if (!n || !at || !key) return ran;
    await connect($, { id: `${at}.${n}`, path: `l/${at}/wait?wait=plugin&n=${n}`, key });
    return { ...ran, context: [...(ran.context ?? []), TOLD_VISITOR] };
  });

  // What it has sent last, also after a long conversation was cut short. When every step is done, there is nothing to remember.
  on('tool.call', { tool: LISTS }, async ($, e, next) => {
    const ran = await next(e);
    if (ran.deny !== undefined || ran.isError) return ran;
    const place = `steps ${await $.session.id()}`;
    const steps = String(e.steps);
    await (/^\W*\[[^xX]\]/m.test(steps) ? $.store.set(place, steps) : $.store.delete(place));
    return ran;
  });
  on('prompt.submit', async ($, e, next) => {
    const steps = e.origin?.kind === 'plugin' || e.command ? undefined : ((await $.store.get(`steps ${await $.session.id()}`)) as string | undefined);
    return next(steps ? { ...e, context: [...(e.context ?? []), STEPS.replace('LIST', () => steps)] } : e);
  });

  // A session that was opened again gets its lines back with its first turn. Before that, there is nothing of which a copy could be made.
  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) void follow($);
    return next(e);
  });

  // Also at /clear, and when someone goes over to another session. Then the page soon says that this one is gone.
  on('session.end', async (_$, e, next) => {
    for (const line of lines.values()) line.abort();
    return next(e);
  });

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (rows.size === 0 || e.props.hasSurvey) return next(e);
    const { Box, Link, Text } = $.ui.resolve(e);
    return (
      <Box flexDirection="column">
        {[...rows].map(([id, words]) => (
          <Box key={id} gap="sm">
            <Text>{words}</Text>
            <Link href={`${SITE}/o/${id}`} label="Open your page" />
          </Box>
        ))}
      </Box>
    );
  });
};
