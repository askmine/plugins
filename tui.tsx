/** @jsxImportSource @opentui/solid */
// The half on the screen: a line below the prompt says that something waits, and a note comes up when it is new.
import { type Row, Rows } from './rpc.ts';

interface Place {
  directory: string;
}
interface News {
  changed: Row & { isNews: boolean };
  asks: { session: string };
}
interface Screen {
  location: Place | undefined;
  data: { location: { default(): Place }; session: { form: { invalidate(session: string): void; sync(session: string): Promise<void> } } };
  client: { rpc(rpc: typeof Rows): { all(it: object, where: { location: Place }): Promise<{ rows: Row[] }>; events: { on<Name extends keyof News>(name: Name, hear: (event: { location?: Place; data: News[Name] }) => void): () => void } } };
  storage: { memory(name: string, it: { initial: { rows: Record<string, Row> } }): [{ rows: Record<string, Row> }, (change: (it: { rows: Record<string, Row> }) => void) => void] };
  ui: { toast: { show(it: { title: string; message: string; variant: 'info'; duration: number }): void }; slot(it: { append: string; render: () => unknown }): () => void };
  attention: { notify(it: { title: string; message: string; notification: { when: 'blurred' } }): Promise<unknown> };
  theme: { text: { base: string } };
}

export default {
  id: 'askmine.screen',
  async setup(ctx: Screen) {
    const [state, change] = ctx.storage.memory('rows', { initial: { rows: {} } });
    const put = (row: Row) =>
      change((it) => {
        if (row.words) it.rows[row.page] = row;
        else delete it.rows[row.page];
      });
    const server = ctx.client.rpc(Rows);
    // One server works for all folders, and has the other half once for each. This screen shows one folder.
    const here = () => ctx.location ?? ctx.data.location.default();
    const stop = server.events.on('changed', ({ location, data: { isNews, ...row } }) => {
      if (location?.directory !== here().directory) return;
      put(row);
      if (!isNews) return;
      ctx.ui.toast.show({ title: 'askmine', message: `${row.words} Your page: ${row.page}`, variant: 'info', duration: 10_000 });
      void ctx.attention.notify({ title: 'askmine', message: row.words, notification: { when: 'blurred' } }).catch(() => {});
    });
    const stopForms = server.events.on('asks', ({ data: { session } }) => {
      ctx.data.session.form.invalidate(session);
      void ctx.data.session.form.sync(session).catch(() => {});
    });
    ctx.ui.slot({ append: 'prompt.footer', render: () => <text fg={ctx.theme.text.base}>{Object.values(state.rows).map(({ words, page }) => `${words} ${page}`).join('\n')}</text> });
    // Right after a start the other half may not be there yet, and news can get lost while OpenCode's server starts again. So the screen looks again now and then.
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isOver = false;
    async function look(wait: number): Promise<void> {
      const now = await server.all({}, { location: here() }).catch(() => undefined);
      if (now) change((it) => void (it.rows = Object.fromEntries(now.rows.map((row) => [row.page, row]))));
      if (!isOver) timer = setTimeout(() => void look(Math.min(2 * wait, 60_000)), wait);
    }
    void look(1_000);
    return () => {
      isOver = true;
      clearTimeout(timer);
      stop();
      stopForms();
    };
  },
};
