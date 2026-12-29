// What the half in OpenCode's server tells the half on the screen: a few fixed words for a page, and never what someone has written.
const text = { type: 'string' } as const;
const row = { type: 'object', properties: { words: text, page: text }, required: ['words', 'page'], additionalProperties: false } as const;

export interface Row {
  /** What to show, or nothing any more */
  words: string;
  page: string;
}

export const Rows = {
  id: 'askmine',
  methods: {
    all: {
      input: { type: 'object', additionalProperties: false },
      output: { type: 'object', properties: { rows: { type: 'array', items: row } }, required: ['rows'], additionalProperties: false },
    },
  },
  events: {
    changed: { schema: { ...row, properties: { ...row.properties, isNews: { type: 'boolean' } }, required: [...row.required, 'isNews'] } },
    asks: { schema: { type: 'object', properties: { session: text }, required: ['session'], additionalProperties: false } },
  },
} as const;
