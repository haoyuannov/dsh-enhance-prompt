# dsh-enhance-prompt

A DeepSeek Harness Web UI plugin: a sparkle button inside the composer's
trailing controls (left of the model selector and the send button). It appears
only while the composer holds a draft; clicking it rewrites that draft into a
clearer, more effective prompt using the default model and the current
conversation as context, then replaces the draft in place.

## Pieces

- `index.js` (Host): registers `POST /api/enhance-prompt/complete` through
  `connection.fetch.register`; the route reads the session's model-visible
  history (`sessions.get(id).deriveMessages()`), calls the default model
  (`agentDefaultModel.currentSelection()` + `llm.stream`), and returns
  `{ ok: true, value: { text } }`.
- `client.js` (Web): renders the button in the `conversation.input.right` slot,
  visible when `useInput((s) => s.draft.trim()) !== ""`, and replaces the draft
  with `inputActions.setDraft(text)` only when the draft did not change while
  the request was running.
- `cordis.patch.yml`: inserts the plugin row.
