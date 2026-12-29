# Time Slot Folio

An original fictional print-study editorial archive with a practical native HTML date/time input and local interval ledger. No real appointment, reservation, transaction, or calendar integration.

![Original register poster](site/art/cover.svg)

## Contents
- [The archive](#the-archive)
- [Run locally](#run-locally)
- [Exact model](#exact-model)
- [Native form and receipts](#native-form-and-receipts)
- [Verification](#verification)
- [Provenance and scope](#provenance-and-scope)

## The archive

The six canonical pages are home, study archive, native ledger, method, fictional studio and privacy. Four independently drawn illustrative poster studies link into a real draft.

| Study | Draft date | Start | Duration |
|---|---|---|---|
| Sketch | 2042-02-14 | 09:00 | 30 min |
| Ink | 2042-02-15 | 10:00 | 45 min |
| Caption | 2042-02-16 | 11:00 | 60 min |
| Archive | 2042-02-14 | 10:30 | 15 min |

The initial ledger has two synthetic studies: day one 09:30–10:00 and day two 10:45–11:15. The date strings are fixed civil tokens, not a real booking calendar.

## Run locally

Serve `site/` over HTTP. There are no external runtime dependencies. The test-only browser tool uses an existing Chrome binary and the project subpath.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

## Exact model

Use ordinal 0,1,2 for three literal date strings, and integer minutes from midnight for the native time string. Start must be within 540–705 minutes, on the 15-minute grid; duration one of 15,30,45,60; end no later than720. Native date min/max and time min/max/step constraints constitute the first layer. The model independently rejects out-of-bounds or unsupported inputs and same-date overlap. A half-open interval [start,end) overlaps [otherStart,otherEnd) iff start < otherEnd and otherStart < end. Adjacent endpoints are valid. Different dates are independent.

Example: day one 09:00 plus 30 minutes reaches exactly the existing 09:30 start, so the add is valid. Day one 09:15 plus 30 overlaps the first prefilled study and is rejected. Day three 11:00 plus 60 reaches the closing boundary and is valid. 11:45 plus 60 exceeds the boundary and is model-invalid despite valid native start constraints.

Records sort by date ordinal and start. Each row includes exact date, interval and fixed title. Its visual bar position equals (start−540)/180×100%; width equals duration/180×100%. Total is the sum of recorded interval lengths.

## Native form and receipts

The required date input has min 2042-02-14 and max 2042-02-16 with step1. Native time has min09:00, max11:45 and step900 seconds. Invalid dates/times are rejected by browser constraints. Actual valueAsNumber and validity values appear as text; these are browser encodings, not timezone conversions. Form submission is intercepted locally, fields have no submission names and Add is initially disabled until the module loads. No data is posted or fetched.

The form's fixed duration and label selects offer bounded choices. Add commits a valid nonoverlapping proof. Failed submissions do not change the ledger. Undo restores the previous ledger snapshot; Reset restores initial ledger and draft. Archive links open predefined drafts only. No persistence.

```mermaid
flowchart LR
  A[Native date and time] --> N[Browser validation]
  N --> M[Bounded interval model]
  M --> R[Local ledger and bars]
  M --> H[Undo snapshots]
```

## Verification

- Model enumerates every minute from 530–725 for all three dates, four durations and four labels: 9,408 cases against independent occupied-minute sets.
- Additional half-open adjacency, closing boundary, invalid date, malformed time and sort assertions.
- Native browser fixture checks date and time valueAsNumber, min/max/step, rangeUnderflow and stepMismatch, overlapping and adjacent additions, native keyboard duration, touch Add, Undo/Reset, archive preset, actual bar widths and positions and exact totals.
- Eight journeys across 320/390/768/1280 widths and both motion settings test artwork, canonical routes, strict no-overflow, missing route and no page errors. Capture requested network methods and require local GET only during interactions.
- Pinned Pages deploy only after tests; independent CodeQL includes full JavaScript source extraction.

## Provenance and scope

Independent original artwork, text and code. WHATWG HTML input states are conceptual reference; public Framer Mika Kujo listing informed broad editorial composition only. Not a real calendar, booking, real operational schedule, timezone or daylight-saving calculator, health, financial or safety tool. No user data, sign-in, analytics, storage, payment or external requests. Host may retain ordinary request logs. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md) and [CONTRIBUTING](CONTRIBUTING.md).

## Verified deployment — 30 December 2026 IST

- [Live native slot bench](https://brajesh31-dev.github.io/time-slot-folio/bench.html), exact original source [3785801](https://github.com/brajesh31-dev/time-slot-folio/commit/37858018b8c334b70077450e98e4648697d518c3), 36 files.
- [Pages workflow](https://github.com/brajesh31-dev/time-slot-folio/actions/runs/52602473285) verify/deploy succeeded. Logs show two Node tests and successful browser command; the exact fixture executes all eight width/motion combinations with native controls, numeric/validity receipts, geometry, no overflow and local-only requests.
- Independently tested the actual published model for all 9,408 possible date/minute/duration/label cases, with 396 permitted by the baseline interval ledger; a separate occupied-minute set determines overlaps and boundary validity. Native and model boundaries are intentionally distinct.
- Actual deployed UI confirmed date bounds 2042-02-14..16, step 1 and time limits 09:00..11:45, step 900 seconds; opening browser numeric encodings 2275948800000 and 32400000 and 2 proofs/60 min. Adjacent 09:00–09:30 added proof 3/90 min; 09:15 overlap rejected without change. Reset and 09:07 produced Native invalid. 11:45 +60 was native valid but rejected by model closing boundary. Day 3 11:00–12:00 accepted proof 3/120 min, with native encodings 2276121600000 and 39600000; Undo restored 2 proofs/60 min.
- [CodeQL](https://github.com/brajesh31-dev/time-slot-folio/actions/runs/52602473388) both jobs passed, extracted all four JS runtime/test files and both workflows, reported 4/4 JavaScript and 2/2 Actions and uploaded results. CodeQL, Dependabot, Malware and Secret scanning showed zero open alerts at inspection. Main only; 0 open issues/PRs; 16 relevant topics and Discussions enabled. Point-in-time result, not an operational scheduling/security certification.
- No public package, release, license or registry distribution is asserted; all days, labels and ledger records are fictional fixed tokens, not real bookings or time-zone conversions.
