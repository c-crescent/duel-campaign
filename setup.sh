#!/usr/bin/env bash
# Gets the parts of the card databases the game needs into .sources/, then builds data.json.
# build-data.mjs picks the card scripts itself, since only it knows which cards are in the game.
set -euo pipefail
cd "$(dirname "$0")"
get() { # repository, folder, files to download
  local repo=$1 dir=".sources/$2"; shift 2
  [ -d "$dir" ] && return
  git clone --quiet --depth 1 --filter=blob:none --no-checkout "https://github.com/ProjectIgnis/$repo" "$dir"
  git -C "$dir" sparse-checkout set --no-cone "$@"
  git -C "$dir" checkout --quiet
}
get CardScripts scripts '/*.lua'
get BabelCDB cdb /cards.cdb /cards-unofficial.cdb /goat-entries.cdb
get LFLists lf /GOAT.lflist.conf
get Distribution dist /config/strings.conf
npm install
npm run data
