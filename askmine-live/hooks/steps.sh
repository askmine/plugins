#!/bin/sh
# askmine in Codex. As long as a step on the list of this session is open, Codex hears with each new prompt what it sent last.
# This asks no model and calls no site. What it remembers is for the owner of this computer alone.
steps=$PLUGIN_DATA/steps
umask 077
mkdir -p "$steps"
event=$(cat)
first() { printf '%s' "$event" | grep -oE "\"$1\":\"([^\"\\\\]|\\\\.)*\"" | head -n 1 | sed -E 's/^"[^"]*":"//; s/"$//'; }
session=$(first session_id | tr -cd 'A-Za-z0-9_-')
[ -n "$session" ] || exit 0

case $(first hook_event_name) in
  PostToolUse)
    list=$(first steps)
    case $list in
      *'['[!xX]']'*) printf '%s' "$list" > "$steps/$session" ;;
      *) rm -f "$steps/$session" ;;
    esac ;;
  UserPromptSubmit)
    [ -f "$steps/$session" ] || exit 0
    # An answer or an opinion that our line brings comes with rules of its own.
    case $(first prompt) in *'</answer-'*|*'</opinion-'*) exit 0 ;; esac
    # The list is still as it was in JSON, so it fits into this one as it is.
    words=$(cat "$PLUGIN_ROOT/hooks/steps.json")
    printf '%s%s%s\n' "${words%%LIST*}" "$(cat "$steps/$session")" "${words#*LIST}" ;;
esac
exit 0
