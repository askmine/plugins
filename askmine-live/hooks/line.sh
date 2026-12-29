#!/bin/sh
# askmine in Codex. Codex runs this in the background when a session has put its work on a link or has asked someone else about theirs, and when such a session is opened again.
# It holds one quiet line to the site for each of them.
# - If the owner passes a question on, with a button on their page, a copy of the session writes a draft and puts it there. The copy has no tools.
# - If they pass an opinion on for the session itself, it goes there, and Codex reads it when it is free.
# - The answer to what this session has asked goes there too.
# It has the key of the agent and never that of the owner. So it can't publish anything, and it can't send an answer to anyone.
site='https://app.askmine.dev'
links=$PLUGIN_DATA/links
umask 077
mkdir -p "$links/empty"

event=$(cat)
first() { printf '%s' "$event" | grep -o "\"$1\":\"[^\"]*\"" | head -n 1 | cut -d '"' -f 4; }
session=$(first session_id) model=$(first model) settings=${CODEX_HOME:-$HOME/.codex}
provider=$(head -n 1 "$(first transcript_path)" 2> /dev/null | grep -o '"model_provider":"[^"]*"' | head -n 1 | cut -d '"' -f 4)

# Where the owner's model is, from their settings. A key in there stays there, because others on this computer could read it in the command.
address() {
  tr -d '\r' < "$settings/config.toml" | awk -v known="$provider" '
    { sub(/^[ \t]+/, "") }
    /^\[/ { table = $0; gsub(/^\[[ \t]*|[ \t]*\][ \t]*(#.*)?$/, "", table); next }
    /^(#|$)/ || (table "." $0) ~ /experimental_bearer_token|\.http_headers/ { next }
    table == "" && /^(openai_base_url|chatgpt_base_url|model_providers)[ \t.=]/ { print }
    table == "" && known == "" && /^model_provider[ \t=]/ { print }
    table ~ /^model_providers\./ && /=/ { print table "." $0 }'
  [ -z "$provider" ] || printf 'model_provider="%s"\n' "$provider"
}

# Everything that a copy could do is switched off by name, and it doesn't read the owner's settings, because their MCP servers are in there.
# With a new version of Codex, the proof in research/spikes/codex-live says whether something is missing here.
copy() {
  # A profile can have an address of its own, and nobody tells us whether the session uses one. Then nothing goes anywhere.
  case ${provider:-openai} in openai) ! grep -qs openai_base_url "$settings"/*.config.toml || return 1 ;; esac
  set --
  while IFS= read -r line; do [ -z "$line" ] || set -- "$@" -c "$line"; done << END
$(address)
END
  cd "$links/empty" && codex exec fork --ephemeral --skip-git-repo-check --ignore-user-config -m "$model" "$@" \
    -c 'sandbox_mode="read-only"' -c 'approval_policy="never"' -c agents.enabled=false --web-search disabled \
    --disable shell_tool --disable apps --disable browser_use --disable computer_use --disable goals --disable hooks --disable image_generation --disable plugins --disable view_image \
    "$session" - 2> /dev/null
}

tell() { codex queue --thread "$session" --message "$(printf '%s\n' "$said" | sed 1d)" < /dev/null; }

hold() {
  id=$1 wait=3 mine="$$ $(date +%s) $1"
  printf '%s' "$mine" > "$links/$id.line"
  while :; do
    # Somebody has killed Codex. The link stays here for the next time.
    kill -0 "$PPID" || return
    said=$(curl -sN --speed-time 75 --speed-limit 1 -H "@$links/$id.key" -K "$links/$id.url" | sed '1,/^$/d')
    # If the same session is open twice, only the newest line goes on.
    [ "$(cat "$links/$id.line" 2> /dev/null)" = "$mine" ] || return
    case $said in
      draft*)
        n=${said#draft }
        draft=$(printf '%s\n' "$said" | sed 1d | copy)
        end=$?
        [ -n "$draft" ] || draft='Codex gave no answer.' end=${end#0}
        printf '%s\n' "$draft" | curl -s --retry 5 --retry-connrefused -H "@$links/$id.key" -H 'content-type: text/plain; charset=utf-8' --data-binary @- "$site/a/$id/${n%%[!0-9]*}?exit=${end:-1}" ;;
      tell*) tell ;;
      # That was the answer, and nothing else can come.
      end*) ! tell || break ;;
      stop*) break ;;
      again*) ;;
      *) said= ;;
    esac
    case $said in
      end* | '')
        sleep "$wait"
        wait=$((wait * 3 > 300 ? 300 : wait * 3))
        continue ;;
    esac
    wait=3
  done
  rm -f "$links/$id" "$links/$id.key" "$links/$id.url" "$links/$id.line"
}

# Remembers a line, its key and where it is. These files are for the owner of this computer alone, and no key stands in a command.
keep() {
  printf 'authorization: Bearer %s\n' "$2" > "$links/$1.key"
  printf 'url = "%s/%s"\n' "$site" "$3" > "$links/$1.url"
  printf '%s' "$session" > "$links/$1"
}

# What stands on the way out would go into the conversation.
exec > /dev/null 2>&1
case $(first hook_event_name) in
  PostToolUse)
    # Only what our own connector has answered counts, and not what the agent has written on the page.
    answer=${event##*\"tool_response\":}
    case $(first tool_name) in
      *create_draft)
        handle=$(printf '%s' "$answer" | grep -oE '[A-Za-z0-9]{22}\.[A-Za-z0-9_-]{43}' | head -n 1)
        [ -n "$handle" ] || exit 0
        name=${handle%%.*}
        keep "$name" "agent_${handle#*.}" "a/$name?wait=hook&codex=$session" ;;
      *)
        # A refusal has no number. The last one is ours: the name of the owner stands before it.
        n=$(printf '%s' "$answer" | grep -oE 'with n [0-9]+' | tail -n 1 | grep -oE '[0-9]+')
        link=$(first link | grep -oE '[A-Za-z0-9]{22}(-[0-9a-f]{32})?' | head -n 1)
        visitor=$(first visitor | grep -xE 'visitor_[A-Za-z0-9_-]{43}')
        [ -n "$n" ] && [ -n "$link" ] && [ -n "$visitor" ] || exit 0
        name=$link.$n
        keep "$name" "$visitor" "l/$link/wait?wait=hook&n=$n" ;;
    esac
    hold "$name" ;;
  SessionStart)
    for key in "$links"/*.key; do
      id=$(basename "$key" .key)
      [ "$(cat "$links/$id" 2> /dev/null)" = "$session" ] && hold "$id" &
    done
    wait ;;
esac
exit 0
