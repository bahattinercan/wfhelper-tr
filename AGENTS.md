# AGENTS.md - WFHelper-TR fork (bahattinercan/wfhelper-tr)

Public Turkish fork of `SunlessDantes/WFHelper` (MIT), which continues
`WFHelper/WFHelper`. The GitHub repository is `bahattinercan/wfhelper-tr`.
The active work is on branch `feat/turkish-support-v2`, based on Sunless `main`
at `0684613` (29 Dec 2026); the earlier `feat/turkish-support` branch on the
upstream base is archived. Read `docs/turkish-support.md` first for the Turkish
support change set, build steps and open items.

## Ground rules

- Upstream conventions win: commit subjects use the repo hook format
  `[tag] - lowercase phrase` (max 72 chars, no body), see
  `scripts/check-commit-msg.mjs`.
- Gates before claiming done: `pnpm test`, `pnpm run typecheck`, `pnpm run lint`,
  `pnpm run format:check`, `pnpm run check`, `pnpm run build`. On this machine run
  pnpm from Git Bash (`C:\Program Files\Git\bin\bash.exe -lc 'cd /c/Orca/WFHelper && ...'`).
- Keep English as the join key everywhere. Localized names are display aliases
  (`displayName`) or scan aliases (`englishName`); pricing, inventory and
  warframe.market matching must keep using the English names.
- Turkish UI lives in `src/i18n/tr.json`. Keep placeholders identical to
  `en.json`; `common.whisper*` stays English; leave proper nouns out rather than
  copying English. Tests: `tests/main/turkish/`.
- Never touch the upstream publish channel for test builds; keep `build.publish`
  as upstream unless the fork starts shipping releases.
- Push only when the owner asks; branch stays local until then.

## Test environment

- Build machine: laptop (`C:\Orca\WFHelper`).
- Game/test machine: game3090 - Warframe in Turkish, WFHelper installed at
  `%LOCALAPPDATA%\Programs\WFHelper\WFHelper.exe`. Logs:
  `%APPDATA%\WFHelper\logs\main.log`; scan debug: `%APPDATA%\WFHelper\scan-debug`
  and `%APPDATA%\WFHelper\riven-scan-debug`.
- Settings on game3090: **Item names = Türkçe**, Display language Türkçe.
- Installer upgrade: stop WFHelper, copy `release\WFHelper-<version>-Setup.exe`
  to game3090 `Downloads`, run it with `/S` and wait, then check
  `(Get-Item ...\WFHelper.exe).VersionInfo.FileVersion`.
