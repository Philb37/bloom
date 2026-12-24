#!/usr/bin/env bash
# Bloom UI guardrails. Scans the Svelte frontend for rule breaks from the bloom-ui skill.
# Usage: bash scripts/check-ui.sh [path ...]   (default: web/src)
# Exit 1 if any check finds something. Each hit prints file:line so it can be fixed or justified.
set -uo pipefail

ROOT="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$ROOT" || exit 2
TARGETS=("$@"); [ ${#TARGETS[@]} -eq 0 ] && TARGETS=(web/src)
INC=(--include=*.svelte --include=*.ts --include=*.js --include=*.css)
EXCL=(--exclude-dir=node_modules --exclude-dir=.svelte-kit --exclude=*.spec.ts --exclude=*.test.ts)
TOKENS='web/src/lib/styles/tokens\.css'
fail=0

check() { # $1 title, $2 hint, $3 regex of lines to ignore ('' = none), rest: grep args
  local title="$1" hint="$2" ignore="$3"; shift 3
  local out; out="$(grep -rnHE "${INC[@]}" "${EXCL[@]}" "$@" "${TARGETS[@]}" 2>/dev/null)"
  [ -n "$ignore" ] && out="$(grep -vE "$ignore" <<<"$out")"
  if [ -n "$out" ]; then
    printf '\n✗ %s\n  → %s\n%s\n' "$title" "$hint" "$(sed 's/^/    /' <<<"$out" | cut -c1-200)"
    fail=1
  fi
}

# 1. Hard-coded colours outside the token file (the canvas reads tokens through $lib/theme).
check "Hard-coded colour" "add or use a token in web/src/lib/styles/tokens.css" "^$TOKENS:|href=[\"'][^\"']*#" \
  -e '(^|[^&\w-])#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?([0-9a-fA-F]{2})?\b[^-]' \
  -e '\b(rgba?|hsla?|oklch|oklab|lab|lch)\((\s*[0-9.]+%?[ ,/]+){2}\s*[0-9.]+(%|deg)?\s*[,/)]'

# 2. The mock is reached only through the BloomApi facade.
check "Mock imported outside the API facade" "import from \$lib/api, never from \$lib/api/mock" '^web/src/lib/api/' \
  -e "from ['\"][^'\"]*lib/api/mock"

# 3. Banned imports (see bloom-ui → library map).
check "Banned import" "not in the library map — ask the user before adding a library" '' \
  -e "from ['\"](react|react-dom|@radix-ui/|lucide|@lucide/|lucide-svelte|framer-motion|motion|svelte-motion|@melt-ui/|@ark-ui/|@zag-js/|shadcn|tailwind|tailwind-variants|@iconify|phosphor|pixi\.js|three|phaser)" \
  -e "@import ['\"](tailwindcss|https?://fonts\.googleapis)"

# 4. Interactive elements built by hand.
check "Clickable div/span" "use <button>/<a> or a Bits UI primitive" '' \
  -e '<(div|span|li|p)\b[^>]*\bon(click|keydown|pointerdown)='

# 5. Legacy Svelte syntax (svelte-core-bestpractices).
check "Legacy Svelte syntax" "runes, onclick, snippets, {@attach} — see svelte-core-bestpractices" '' \
  -e '\bon:[a-z]+' -e '^\s*export let ' -e '<slot\b' -e '^\s*\$:' -e 'createEventDispatcher' -e '<svelte:component\b' -e '\buse:[a-zA-Z]'

# 6. Dependencies in web/package.json that are not in the library map.
if [ -f web/package.json ] && command -v node >/dev/null; then
  extra="$(node -e '
    const p=require("./web/package.json");
    const ok=/^(bits-ui|@sveltejs\/.*|svelte|svelte-check|typescript|vite|vitest|@vitest\/.*|vitest-browser-svelte|playwright|@playwright\/.*|@types\/.*|eslint.*|@eslint\/.*|prettier.*|typescript-eslint|globals)$/;
    for (const d of Object.keys({...p.dependencies,...p.devDependencies})) if(!ok.test(d)) console.log(d);')"
  if [ -n "$extra" ]; then
    printf '\n✗ Dependency not in the bloom-ui library map\n  → get the user’s OK, then add it to the map and to this script (or remove it)\n%s\n' "$(sed 's/^/    /' <<<"$extra")"
    fail=1
  fi
fi

if [ $fail -eq 0 ]; then echo "✓ bloom-ui checks passed (${TARGETS[*]})"; else printf '\nFix each hit, or justify it in your reply.\n'; fi
exit $fail
