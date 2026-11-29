#!/usr/bin/env bash
# Rebuild everything and put the published files in the repo root (one level up from dev/).
# Needs: node, python3, and `pip install jieba pypinyin`.
set -e
cd "$(dirname "$0")"
mkdir -p site
# 1. glue the JS parts into one file, wrapped in an IIFE
(echo '(()=>{'; cat src/1core.js src/2home.js src/3tones.js src/4qs.js src/5more.js src/6guide.js src/7mobile.js; echo '})();') > site/app.js
node --check site/app.js
# 2. example sentences (data/ex*.txt -> data/ex.json + site/ex.json)
python3 build/build_ex.py
# 3. daily-life China sentences (data/sv/*.txt -> data/data.json['surv'] + site/surv.json)
python3 build/build_surv.py > /dev/null
# 4. the other data files from the master data.json
python3 build/export_json.py
# 5. copy to the repo root, add PWA tags to index.html
python3 build/build_repo.py
echo "Done. Now bump VERSION in ../sw.js, commit and push."
