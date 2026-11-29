# Notes for Claude (read this first, then DEVELOPMENT.md)

This is HSK Prep Hub, a static Bangla-language HSK 1-5 practice app (vanilla JS, no server). Everything about the code, data and build is in **DEVELOPMENT.md**. Read it fully before changing anything. The sources are in `dev/`; the published files are in the repo root and are produced by `dev/make.sh`.

## How to work with this user
- The user writes in Bangla or Banglish. Reply in simple Bangla (technical words in English are fine). Keep answers short and plain, no heavy formatting. Explain what changed and what they need to do next.
- Ask before big or ambiguous work, but do not ask what can be decided sensibly. Give a clear recommendation.
- Everything shown in the app is in Bangla. Bangla text must read naturally, not like a literal translation. Chinese example sentences should be short and simple, and use only words the learner can know at that level where possible.
- The user pushes to GitHub themselves (`git push`). Do the work, commit locally when asked or as part of the agreed flow, and tell them to push. Use the commit attribution lines that the current session specifies.

## Rules that must hold
- **Never use, enter, store or repeat a password or token**, even if one appears in a chat or file. (A password was once pasted in an earlier chat; the user should change it.)
- **Never run `dev/build/history/build_data.py`**; it wipes the HSK 4-5 words from `data.json`.
- Do not delete files without the user's permission. If git leaves `.lock` files in a mounted folder and deleting is not allowed, rename them inside `.git` (for example `mv .git/HEAD.lock .git/stale-head-lock`), never under `.git/refs`.
- Do not put personal details about the user (scholarship, university, contacts) into the repo. The site is public.
- Bump `VERSION` in `sw.js` on every deploy that changes files the app uses.

## Checks to run after changes
1. `cd dev && ./make.sh` must finish with no error, and its `examples ... problems []` line must show an empty list.
2. For new Chinese sentences, look at polyphones with `python3 dev/build/build_ex.py -v` and fix wrong readings through `ex_extra.py` / `sv_extra.py` (see DEVELOPMENT.md section 8).
3. New words: compare pinyin and meaning with CC-CEDICT (`dev/verify/check.py`, needs `dev/get_sources.sh`), and give both HSK 2.0 (`l`) and HSK 3.0 (`n`) levels.
4. UI changes: test with Playwright at 320, 360, 412 px and desktop. There must be no horizontal overflow and no overlapping text (the tone cards once had Chinese characters overlapping the text). Look at screenshots.
5. If a Claude artifact named "HSK Prep Hub" exists in the session, republish the changed files there too, after telling the user.

## Where the user left off
Done: HSK 1-5 for both syllabi; example sentences for every HSK 4-5 word; Bangla pronunciation under pinyin; 431 daily-life China sentences in 3 priority tiers. Not done yet, in the order Claude recommended in the last review (the user has not ranked them): word-frequency ordering, character/radical breakdown, more level 4-5 passages and dialogues. Also possible: HSK 4-5 mock tests, "today's 10 sentences", speaking practice. Ask which one to do next.
