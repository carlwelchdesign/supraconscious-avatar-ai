# Flutter Mobile App

The mobile path adds a Flutter client for Apple App Store and Google Play while keeping the existing web, admin/CMS, ChatGPT/MCP, PostgreSQL, and AI/RAG services as the system of record.

## Product Direction

- First mobile release: iPhone, Android phones, iPad, and Android tablets.
- Deferred: Apple Watch, Wear OS, and other wearables.
- Dictation default: use native keyboard dictation first; add in-app speech-to-text only after mobile usage proves the need.
- Admin/CMS, source review, prompt tuning, RAG governance, founder calibration, and operational dashboards stay in the existing web/admin apps.

## Local Tooling

Flutter is installed outside the repository. Use the root scripts below before working on `apps/mobile`.

Recommended local checks:

```bash
yarn mobile:check
yarn mobile:doctor
yarn mobile:pub-get
yarn mobile:analyze
yarn mobile:test
yarn mobile:build:android
```

`mobile:check` verifies that `flutter` is available on `PATH`. `mobile:doctor` runs Flutter's own environment diagnostics after that preflight passes.

## Local Preview

Run Flutter preview commands from `apps/mobile`.

Start the backend separately from the repository root before testing authenticated flows:

```bash
yarn dev:web
```

Android emulator preview uses the host-loopback alias:

```bash
cd apps/mobile
flutter emulators --launch inner_avatar_android_35
flutter run -d emulator-5554 --dart-define=INNER_COUNCIL_API_BASE_URL=http://10.0.2.2:3000
```

When `INNER_COUNCIL_API_BASE_URL` is omitted, the app automatically uses `http://10.0.2.2:3000` on Android emulator and `http://localhost:3000` on iOS Simulator/macOS. A connection-refused message on iOS Simulator or macOS usually means the web backend is not running on port 3000.

macOS desktop preview is configured for fast local UI checks:

```bash
cd apps/mobile
flutter run -d macos --dart-define=INNER_COUNCIL_API_BASE_URL=http://localhost:3000
```

iOS Simulator preview uses localhost:

```bash
cd apps/mobile
flutter run -d ios --dart-define=INNER_COUNCIL_API_BASE_URL=http://localhost:3000
```

Current local setup notes:

- Android emulator `inner_avatar_android_35` is configured as the preview AVD.
- CocoaPods is installed for iOS/macOS plugin readiness.
- Xcode and the iOS 26.5 Simulator runtime are installed; `iPhone 17` is the verified local iOS preview device.
- The macOS target is for local preview only; iOS and Android remain the release targets.

## Workspace

The mobile app lives at `apps/mobile`.

It was scaffolded with:

```bash
flutter create apps/mobile \
  --org co.supraconscious \
  --project-name inner_council_mobile \
  --platforms=ios,android
```

After scaffolding, keep generated iOS and Android project files committed unless they contain local machine state. Do not commit secrets, provisioning profiles, signing certificates, keystores, or generated build outputs.

Current local setup note:

- Flutter and Android command-line tools are installed.
- Android SDK packages and licenses are accepted.
- Xcode exists, but iOS validation may require completing Xcode first-launch setup in the Xcode app or through Apple's interactive tooling.

## Architecture

Flutter should act as a stateless user client over explicit backend APIs:

- Auth/session state
- Current user and onboarding state
- Journal submission and one Guide response
- Source/no-source provenance
- Optional feedback and a writer-authored choice
- Saved session detail
- Pattern memory and privacy settings

The backend remains responsible for durable state, AI orchestration, safety checks, RAG eligibility, source provenance, prompt resolution, privacy rules, and audit-sensitive admin workflows.

### Compatibility for the reflection update

Apply [the reflection choices migration](../packages/db/prisma/migrations/20261215000000_reflection_feedback_choices/migration.sql) before rolling out the backend. Coordinate the mobile update with the server. Earlier builds that send only a pattern memory preference will receive HTTP 400 during onboarding.

- Returning accounts with v1 records also need to review the disclosures. Those records cannot distinguish an affirmative choice from a preselected box. The updated client reads the version and required items from the session response. Start with every box unchecked. Submit `consentVersion`, `requiredConsents` and the separate `patternMemoryGranted` choice to `/api/mobile/onboarding/consent`. Reload disclosures after a version change.
- Treat a grounded status or `allowReflectiveFlow: false` as support only on both immediate and saved views. Keep offline support available. On a gentle reflection, `prompt` can be null while the writer can still choose to save a next step.
- Open the saved session from `dimensionRationale.reflectionSessionId` on a new response. Historical responses may supply `councilSession.id` instead. Send the ID from saved session detail as `councilSessionId` on the existing choice and feedback endpoints. The server resolves current or historical ownership. For historical edits and removals also send the exact `responseId`.
- Review the [operator and reviewer checklist](../plans/reflection-review-gates.md) before a wider pilot.

### Local simulator verification on Apple Silicon

On the review Mac, Xcode 27.2 rejected the project’s iOS 13 simulator target. Its `lipo` also failed Flutter’s combined architecture check even though arm64 and x86_64 each verified separately. These local overrides built an unsigned ARM64 simulator app. They leave the project’s device targets unchanged. Run from `apps/mobile` with Flutter dependencies installed.

```sh
flutter build ios --config-only --simulator --debug --no-pub --no-codesign \
  --dart-define=INNER_COUNCIL_API_BASE_URL=http://127.0.0.1:3337
out="$PWD/build/ios"
(cd ios && xcrun xcodebuild -clonedSourcePackagesDirPath "$out/SourcePackages" \
  -configuration Debug -workspace Runner.xcworkspace -scheme Runner BUILD_DIR="$out" \
  -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' ARCHS=arm64 \
  ONLY_ACTIVE_ARCH=YES IPHONEOS_DEPLOYMENT_TARGET=15.0 CODE_SIGNING_ALLOWED=NO \
  CODE_SIGNING_REQUIRED=NO CODE_SIGNING_IDENTITY="" COMPILER_INDEX_STORE_ENABLE=NO)
```

Confirm the supported OS range and test with release signing before distributing. Android’s release configuration currently uses the debug signing configuration.

## First MVP Screens

- Login/register
- Onboarding and consent gate
- Dashboard
- Journal entry with native keyboard dictation support
- Guide response or support-only view
- Feedback type and optional note
- Add, skip, edit or remove a choice
- Saved session detail
- Patterns
- Settings and privacy controls

## Release Path

1. Complete Xcode first-launch setup for iOS validation.
2. Configure Google/Apple OAuth client IDs, native package identifiers, associated domains, and signing fingerprints before testing social login or native passkeys outside local preview.
3. Build the MVP screens against the backend.
4. Add release signing and CI for iOS and Android.
5. Run TestFlight and Google Play internal testing with Carl and Maria before any public release.

## Mobile Auth

The app keeps cookie-backed sessions for MVP. Email/password login, Google login, and Apple login call mobile JSON endpoints. If a user has enrolled a passkey or YubiKey, the backend returns `status: "mfa_required"` and the client must complete passkey verification before the final session cookie is issued.

Native passkeys require the production domain association files to match the signed app identifiers:

- iOS bundle: `co.supraconscious.innerCouncilMobile`
- Android package: `co.supraconscious.inner_council_mobile`

Simulator support can be limited by platform WebAuthn behavior; verify the production association files before TestFlight or Play internal testing.

## Store Readiness

Before public App Store or Google Play release, prepare:

- App icons, splash screen, screenshots, and preview copy.
- Privacy policy and support URLs.
- Apple privacy nutrition labels.
- Google Play Data Safety form.
- AI-generated content and wellness/safety review notes.
- iOS archive/TestFlight workflow.
- Android App Bundle/internal testing workflow.

## Wearables

Do not include wearables in the first mobile milestone.

Future wearable scope should be a companion experience only:

- daily prompt glance
- short voice reflection capture
- reminder/notification controls
- saved micro-shift review

The full Inner Council reading and review experience should remain phone/tablet-first.
