# Founder review: fictional reflection preview

Baseline: `49d2853`, from `release/2026-09-05`. Review candidate only.

## Walkthrough

1. From the landing page, select **See how it works**, or open `/reflection-demo` directly.
2. Read the fictional writer's art-fair dilemma and open **Read the sample Guide reflection**.
3. Open **See what the writer chose**. Check that the example separates the writer's words, the Guide's tentative interpretation, and the writer's own correction and next step.

The English walkthrough uses the Observatory panels, type and colors and native disclosure controls. It is scripted, with no input field, signup, reflection-model request, or new tracking. The route requests that search engines exclude it from indexing. Confirm the sample wording and working brand before sharing the destination with the agency.

## Verification

- Exact baseline: 18 migrations applied to a fresh loopback-only PostgreSQL database with zero schema drift. All 10 existing founder HTTP checks passed. A synthetic founder registered in the browser, accepted required consent with optional memory off, autosaved a draft, and received a deterministic fallback reflection. Verified a written correction on a fresh request, and deletion in the disposable database.
- Found and reproduced a mobile history gap: new reflections persisted without a legacy council row and disappeared from history. The candidate now returns current and legacy sessions through the existing response contract. A new synthetic reflection listed and opened for its owner, retained a correction, and appeared on the dashboard. Another signed-in account received 404 for the same detail and saw an empty history. An account without consent received 403 on draft save.
- The demo opened signed out from the landing page, both panels opened by keyboard, and the 320, 390 and 1440 px checks had no horizontal overflow. No browser console errors were observed in the run.
- In the isolated environment the billing portal redirected to the unavailable state and the unconfigured webhook rejected input. Real Stripe sandbox checkout, cancellation and renewals, transactional email, live model behavior, and physical-device accessibility remain open.
- Admin login rejected an ordinary synthetic account and admitted a synthetic account explicitly assigned the admin role in the disposable database. The final web production build, web typecheck and lint, localization check, and the web (109), admin (22), auth (24), and AI (120) tests passed.

Keep the existing founder-only pilot, legal/privacy, operator and safety gates before any wider availability. Review copy and positioning before external use. No deployment or agency handoff was performed.
