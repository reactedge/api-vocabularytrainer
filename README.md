# Vocabulary Trainer service

An Express and TypeScript service that supplies one random English/French word
pair per request. The implementation follows the service structure used by
CMSBlock and ListingRecord. The Operational Intelligence scaffold operation
reported creating `vocabularytrainer/`, but its output did not appear in the
repository or checked workspace locations; this service was implemented locally
after authorization from the coordinating agent.

## Run locally

```bash
npm ci
npm start
```

The service listens on `http://127.0.0.1:8000` by default. `PORT` changes the
port. `FRONTEND_URL` is a comma-separated list of allowed browser origins;
`OTEL_HOST` and `OTEL_SERVICE_NAME` configure OpenTelemetry export.

## Word data

The datasets live in `cdn/vocabularytrainer/`.

| Version | Dataset | Vocabulary |
| --- | --- | --- |
| `v1` | `words.v1.json` | Beginner |
| `v3` | `words.v3.json` | Intermediate, derived from ranks 251–600 |
| `v4` | `words.v4.json` | Advanced, derived from ranks 601–1000 |
| Multi-level | `word.multi.json` | Ranked words for all three difficulty pools |

To make a version available, add its `words.vN.json` file to that directory.
For example, `words.v2.json` enables single-level `v2`. A valid version with
a missing file returns HTTP 503 with `error.code` set to `unreadable`.

Each file must be a non-empty
JSON array of records with non-empty `english` and `french` strings. The
multi-level file also requires a positive integer `rank` on each record. The
service reads and validates the selected file on each request, so file edits
take effect without a restart. Unreadable, invalid, or empty data returns HTTP
503 with an `error.code` of `unreadable`, `invalid`, or `empty`.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | `/status` | `{ "status": "ok" }` |
| GET | `/word-route-per-level?version=v1` | One word pair from the file for the requested version |
| GET | `/word-route-multi-levels?level=beginner` | One word pair from the selected difficulty pool in `word.multi.json` |

Both routes return `{ "english": string, "french": string }`. The per-level
route requires a `version` written as `v` followed by a positive integer
without leading zeros. The multi-level route requires a `level` of
`beginner`, `intermediate`, or `advanced`. Beginner uses ranks 1–250,
Intermediate uses ranks 1–600, and Advanced uses the entire file. Rank 1 is
the most frequent word. Missing or invalid selectors return HTTP 400 with
`error.code` set to `invalid_level`.

The widget uses the same version or level for every card in a game and handles
card flipping, timing, answer choices, scoring, and the completion achievement.

## Checks

```bash
npm run typecheck
npm test
```

Run `lizard -C 10 -w src` to check function complexity.
For a startup check, run the service and request
`http://127.0.0.1:8000/word-route-per-level?version=v1`.
