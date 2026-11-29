#!/usr/bin/env bash
# Download the open-source word lists the data was built from into dev/dl/ (git-ignored).
# Only needed for build/build_l5.py (it uses the HSK 3.0 level table to tag sentence levels)
# and for the old one-off scripts in build/history/ and verify/.
set -e
cd "$(dirname "$0")"
mkdir -p dl && cd dl
get() { # name  folder
  mkdir -p "$2" && (cd "$2" && npm pack "$1" --silent >/dev/null && tar xzf ./*.tgz)
}
get hsk30 hsk30                       # HSK 3.0 words with levels (MIT)           -> dl/hsk30/package/data/words-2025.json
get @leonsilicon/hsk2.0 hsk2          # HSK 2.0 level lists                        -> dl/hsk2/package/HSK2.0_words_level*.json
get hsk3.1-syllabus hsk3.1-syllabus   # HSK 3.0 syllabus (words, pinyin, levels)   (MIT)
get @leonsilicon/hsk3.1 _leonsilicon_hsk3.1
get @nahanil/hsk-words nh             # MIT
get cedict-json cj                    # CC-CEDICT dictionary, CC-BY-SA-4.0         -> dl/cj/package/cedict.json
echo "ok"
