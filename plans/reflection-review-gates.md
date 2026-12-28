# Review before inviting more writers

This checklist covers the first two assessment priorities. The local build is for synthetic review. The following decisions are open. Use the [project release criteria](foundational-consciousness-architecture-parity-plan.md#fca-054--gate-broader-pilot) for final approval.

| Owner | Decision or evidence still needed |
| --- | --- |
| Carl and the operator | Record the legal operator, supported markets, minimum age, monitored support and privacy/deletion channels, escalation owner and incident coverage. Send a test request through each approved channel and record who received it. |
| Carl and the data owners | Inventory configured providers, data regions, access, model data controls, logging and tracking. Record retention for drafts, entries, choices, diagnostics, backups and provider copies. Document what happens on a restored backup and how to handle historical records with no reliable entry link. |
| Billing owner | Confirm whether paid plans are available, who sells them, pricing, renewal notices, cancellation and refunds. Test account deletion with a sandbox subscription before selling. |
| [Maria and Carl](https://app.asana.com/1/9789386902387/project/1216473233375578/task/1217055341466516) | Review the [three fictional examples](guide-voice-founder-review.md). Record the name, one-session promise, audience, directness, approved examples, selection rules, attribution and companion copy. Keep the 24 registered prompts out of generation until cleared. |
| [Qualified safety reviewer](https://app.asana.com/1/9789386902387/project/1216473233375578/task/1217055368617026) | Review immediate and saved support in each language and the offline message. Verify local resources by market, missed signals, false alarms, model outages, harm to others, abuse, dissociation and destabilization. Record findings, approved text and written sign-off. |
| [Legal and privacy reviewer](https://app.asana.com/1/9789386902387/project/1216473233375578/task/1217055341338573) | Reconcile the operator’s answers with the deployed product, consent version and public policies. Review administrator access, erasure, exports, billing, source rights, translation rights and attribution. Record written approval against the reviewed versions. |
| [Release owner](https://app.asana.com/1/9789386902387/project/1216473233375578/task/1217055341763787) | Verify allowed and denied accounts on the actual founder-only build. Filtering calibration prompts and reports is separate from restricting access to that build. Rehearse rollback, including compatibility with the migration and older mobile clients. |
| [Pilot owners](https://app.asana.com/1/9789386902387/project/1216473233375578/task/1217055336245461) | Link the reviewer approvals, founder decisions, cohort, support path and evidence from the exact release. Confirm the three public pages and repeat the signed-in flow on the target deployment and on actual phones. |

## What changed for reviewers

- Previous clients could record all required grants automatically. Consent v2 asks every returning v1 writer to confirm the disclosures again before journaling. Memory starts unchecked. Leaving it off disables future use and keeps previously stored signals until separately cleared. Confirm the rollout and the final disclosure version with the operator.
- Drafts can autosave before reflection. Clearing the editor can leave a saved draft. Discard asks for confirmation. Submitting an ordinary deleted or completed draft returns a conflict. A fresh urgent submission can still open support.
- Ordinary model input is limited to 20–20,000 UTF-16 code units after trimming. Short entries get safety screening first. Above the upper bound the server checks locally for urgent signals and asks for a shorter ordinary entry. It keeps the original draft intact. Review this provisional limit with the operator.
- Choice and feedback belong to the session owner. A saved choice appears in account export. Entry deletion removes the choice and feedback and clears sensitive fields in linked diagnostics. Older unlinked traces cannot be attributed safely to one deleted entry. Account deletion clears those owner-linked diagnostics too. Audit records and external retention require separate review.
- Mobile policy links use Flutter’s [url_launcher](https://pub.dev/packages/url_launcher/versions/6.3.2). Link labels and immediate support are localized. The full public pages are in English. Review translations for every target market, the platform browser handoff and offline fallback. See [client compatibility](../docs/mobile-flutter.md#compatibility-for-the-reflection-update).
- Test live Guide output and latency separately with synthetic inputs. Local fallback and mocked responses establish the branch behavior only. No founder approval follows from a passing fixture suite.

## Repeat the local checks

Use a disposable loopback PostgreSQL database and a local server. Disable real email, billing, telemetry and model delivery. Apply [the migration](../packages/db/prisma/migrations/20261215000000_reflection_feedback_choices/migration.sql) to that database first. The HTTP tests create synthetic accounts. The PostgreSQL test rolls its fixtures back.

```sh
yarn test:web
yarn test:ai
yarn --cwd packages/ai test:safety-outage
yarn test:database:drift
REFLECTION_TEST_DATABASE_URL="$DATABASE_URL" node_modules/.bin/tsx --test apps/web/test/saved-session-postgres.test.ts
REFLECTION_TEST_PORT=3337 REFLECTION_TEST_BROWSER=1 node --test apps/web/test/reflection-flow.e2e.mjs
yarn mobile:analyze
yarn mobile:test
(cd apps/mobile && flutter test --no-pub --dart-define=REFLECTION_TEST_PORT=3337 test/local_reflection_flow_test.dart)
```

Use the port of the local app. The browser test requires Chrome and Playwright available to Node. With a loopback model stub returning 503, run the HTTP test with `REFLECTION_TEST_OUTAGE=503` and the Flutter test with the additional flag `--dart-define=REFLECTION_TEST_OUTAGE=true` to check urgent entries and ordinary draft preservation. This mode omits success-only scenarios. Never point these tests at shared accounts or production services.
