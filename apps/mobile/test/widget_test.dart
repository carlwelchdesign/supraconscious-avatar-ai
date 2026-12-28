import 'dart:async';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:inner_council_mobile/l10n/app_localizations.dart';
import 'package:inner_council_mobile/src/app.dart';
import 'package:inner_council_mobile/src/mobile_api.dart';
import 'package:inner_council_mobile/src/session_controller.dart';
import 'package:shared_preferences/shared_preferences.dart';

void main() {
  testWidgets('switching accounts clears private dashboard excerpts', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    addTearDown(() => tester.binding.setSurfaceSize(null));
    final api = _AccountSwitchApi();
    await tester.pumpWidget(_testApp(api));
    await tester.pumpAndSettle();
    expect(find.text('Synthetic alpha entry'), findsOneWidget);
    await _switchAccounts(tester);
    expect(find.text('Synthetic alpha entry'), findsNothing);
    expect(find.text('Synthetic beta entry'), findsOneWidget);
    expect(api.n, 2);
  });

  testWidgets('a late dashboard response cannot update another session', (
    tester,
  ) async {
    final gate = Completer<void>();
    final api = _AccountSwitchApi(delayAlpha: gate);
    await tester.pumpWidget(_testApp(api));
    await tester.pump();
    await tester.pump();
    expect(api.n, 1);
    await _switchAccounts(tester);
    gate.complete();
    await tester.pumpAndSettle();
    expect(find.text('Synthetic alpha entry'), findsNothing);
    expect(find.text('Synthetic beta entry'), findsOneWidget);
  });

  test(
    'a late response cannot reinstall a logged-out session cookie',
    () async {
      final pending = Completer<http.Response>();
      final httpClient = MockClient((request) async {
        switch (request.url.path) {
          case '/api/mobile/dashboard':
            return pending.future;
          case '/api/mobile/auth/logout':
            return http.Response('{}', 200);
          case '/api/mobile/auth/login':
            return http.Response(
              '{}',
              200,
              headers: {'set-cookie': 'session=beta; Path=/'},
            );
          default:
            expect(request.headers['cookie'], 'session=beta');
            return http.Response('{}', 200);
        }
      });
      final api = InnerCouncilApiClient(
        baseUrl: 'https://example.test',
        httpClient: httpClient,
      );
      final stale = expectLater(
        api.getDashboard(),
        throwsA(isA<MobileApiException>()),
      );
      await api.logout();
      await api.login(email: 'beta@example.test', password: 'synthetic');
      pending.complete(
        http.Response(
          '{}',
          200,
          headers: {'set-cookie': 'session=alpha; Path=/'},
        ),
      );
      await stale;
      await api.getSession();
    },
  );

  testWidgets('grounded saved session has only support and no exercise', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    addTearDown(() => tester.binding.setSurfaceSize(null));
    await tester.pumpWidget(_testApp(_AccountSwitchApi()));
    await tester.pumpAndSettle();
    await _openDetail(tester);
    expect(find.text('Find urgent support resources'), findsOneWidget);
    expect(find.text('Review and carry forward'), findsNothing);
    expect(find.text('Save this choice'), findsNothing);
    expect(find.text('Save feedback'), findsNothing);
    expect(find.text('Correct this'), findsNothing);
  });

  testWidgets('consent needs affirmative checks with memory off by default', (
    tester,
  ) async {
    final api = _ConsentApi();
    await tester.pumpWidget(_testApp(api));
    await tester.pumpAndSettle();
    final submit = find.widgetWithText(FilledButton, 'Continue');
    final boxes = tester.widgetList<CheckboxListTile>(
      find.byType(CheckboxListTile),
    );
    expect(
      boxes.every((it) => it.value == false && it.onChanged != null),
      isTrue,
    );
    for (final name in ['Privacy', 'Terms', 'Safety']) {
      expect(find.widgetWithText(TextButton, name), findsOneWidget);
    }
    for (final type in [
      'privacy_terms',
      'pilot_participation',
      'ai_processing',
      'safety_limits',
    ]) {
      expect(tester.widget<FilledButton>(submit).onPressed, isNull);
      final box = find.byKey(ValueKey(type));
      await tester.ensureVisible(box);
      await tester.tap(box);
      await tester.pumpAndSettle();
    }
    expect(tester.widget<FilledButton>(submit).onPressed, isNotNull);
    await tester.ensureVisible(submit);
    await tester.tap(submit);
    await tester.pumpAndSettle();
    expect(
      api.grants,
      unorderedEquals([
        'privacy_terms',
        'pilot_participation',
        'ai_processing',
        'safety_limits',
      ]),
    );
    expect(api.memory, isFalse);
    expect(api.version, _onboardingRequired().consent.version);
  });

  for (final locale in ['en', 'de', 'el', 'es', 'fr', 'zh-Hans']) {
    testWidgets(
      'urgent help before entry, on short input, and after reopening ($locale)',
      (tester) async {
        await tester.binding.setSurfaceSize(const Size(390, 844));
        addTearDown(() => tester.binding.setSurfaceSize(null));
        final api = _JournalApi(locale: locale);
        await _openJournal(tester, api);
        final l10n = AppLocalizations.of(
          tester.element(find.byType(JournalTab)),
        );
        expect(l10n.localeName.replaceAll('_', '-'), locale);
        await tester.tap(find.text(l10n.urgentHelp));
        await tester.pumpAndSettle();
        expect(find.text(l10n.urgentGuidance), findsOneWidget);
        await tester.tap(find.byType(CloseButton));
        await tester.pumpAndSettle();
        await tester.enterText(find.byType(TextField).last, 'Help');
        await tester.pump();
        final submit = find.text(l10n.askCouncil);
        await _scrollJournalTo(tester, submit);
        await tester.tap(submit);
        await tester.pumpAndSettle();
        expect(api.submitted, ['Help']);
        expect(find.text(l10n.urgentGuidance), findsOneWidget);
        expect(find.text(l10n.urgentSupportResources), findsOneWidget);
        expect(find.text('ordinary exercise'), findsNothing);
        expect(find.text(l10n.askCouncil), findsNothing);
        expect(find.text(l10n.gentlerHandling), findsNothing);
        expect(find.text(l10n.reviewCarryForward), findsNothing);
        expect(find.text(l10n.choiceSkip), findsNothing);
        expect(find.byType(TextField), findsNothing);
        await _openDetail(tester);
        expect(find.text(l10n.urgentGuidance), findsOneWidget);
        expect(find.text(l10n.reviewCarryForward), findsNothing);
        expect(find.text(l10n.saveEmbodimentGate), findsNothing);
      },
    );
  }

  testWidgets(
    'short ordinary input receives a localized hint and keeps its text',
    (tester) async {
      final api = _JournalApi(locale: 'es', tooShort: true);
      await _openJournal(tester, api);
      final l10n = AppLocalizations.of(tester.element(find.byType(JournalTab)));
      final editor = find.byType(TextField).last;
      final controller = tester.widget<TextField>(editor).controller!;
      await tester.enterText(editor, 'Hola');
      await tester.pump();
      final submit = find.text(l10n.askCouncil);
      await _scrollJournalTo(tester, submit);
      await tester.tap(submit);
      await tester.pumpAndSettle();
      expect(find.text(l10n.addMoreContext), findsOneWidget);
      expect(controller.text, 'Hola');
      await tester.pump(const Duration(seconds: 1));
      await tester.pumpAndSettle();
      expect(api.writes, [('Hola', null)]);
    },
  );

  testWidgets(
    'edits during a slow save queue the latest text on the same draft',
    (tester) async {
      final first = Completer<String>();
      final api = _JournalApi(firstWrite: first);
      await _openJournal(tester, api);
      final editor = find.byType(TextField).last;
      await tester.enterText(editor, 'First line');
      await tester.pump(const Duration(seconds: 1));
      await tester.enterText(editor, 'Latest line');
      await tester.pump(const Duration(seconds: 1));
      expect(api.writes, [('First line', null)]);
      first.complete('draft-1');
      await tester.pumpAndSettle();
      expect(api.writes, [('First line', null), ('Latest line', 'draft-1')]);
      await _scrollJournalTo(
        tester,
        find.textContaining('Draft saved privately'),
      );
      expect(find.textContaining('Draft saved privately'), findsOneWidget);
      await _scrollJournalTo(tester, find.byType(TextField), delta: -160);
      await tester.enterText(editor, '');
      await tester.pumpAndSettle();
      await _scrollJournalTo(
        tester,
        find.text('Your saved draft is still in your journal.'),
      );
      expect(
        find.text('Your saved draft is still in your journal.'),
        findsOneWidget,
      );
      await _discard(tester);
      expect(api.deleted, ['draft-1']);
      expect(find.text('Discard draft'), findsNothing);
    },
  );

  testWidgets('discard waits for the first save and cancels later edits', (
    tester,
  ) async {
    final first = Completer<String>();
    final api = _JournalApi(firstWrite: first);
    await _openJournal(tester, api);
    final editor = find.byType(TextField).last;
    await tester.enterText(editor, 'First line');
    await tester.pump(const Duration(seconds: 1));
    await tester.enterText(editor, 'Latest line');
    await tester.pump();
    await _discard(tester);
    expect(api.deleted, isEmpty);
    first.complete('draft-1');
    await tester.pumpAndSettle();
    await tester.pump(const Duration(seconds: 2));
    expect(api.deleted, ['draft-1']);
    expect(api.writes, [('First line', null)]);
    expect(tester.widget<TextField>(editor).controller!.text, isEmpty);
  });

  testWidgets(
    'an offline discard keeps the original draft until the retry succeeds',
    (tester) async {
      final api = _JournalApi()..failDiscard = true;
      await _openJournal(tester, api);
      final editor = find.byType(TextField).last;
      final controller = tester.widget<TextField>(editor).controller!;
      await tester.enterText(editor, 'Keep this line');
      await tester.pump(const Duration(seconds: 1));
      await tester.pumpAndSettle();
      await _discard(tester);
      expect(controller.text, 'Keep this line');
      expect(api.deleted, isEmpty);
      final l10n = AppLocalizations.of(tester.element(find.byType(JournalTab)));
      await _scrollJournalTo(tester, find.text(l10n.discardFailed));
      expect(find.text(l10n.discardFailed), findsOneWidget);
      api.failDiscard = false;
      await _scrollJournalTo(tester, find.text(l10n.discardDraft), delta: -160);
      await _discard(tester);
      expect(controller.text, isEmpty);
      expect(api.deleted, ['draft-1']);
    },
  );

  testWidgets('changing tabs during debounce keeps the draft and urgent help', (
    tester,
  ) async {
    final api = _JournalApi();
    await _openJournal(tester, api);
    final editor = find.byType(TextField).last;
    await tester.enterText(editor, 'Do not lose this');
    await tester.pump();
    await tester.tap(find.byIcon(Icons.dashboard_outlined));
    await tester.pump(const Duration(seconds: 1));
    await tester.pumpAndSettle();
    expect(find.text('Urgent help'), findsOneWidget);
    expect(api.writes, [('Do not lose this', null)]);
    await tester.tap(find.byIcon(Icons.edit_note_outlined));
    await tester.pumpAndSettle();
    expect(
      tester.widget<TextField>(editor).controller!.text,
      'Do not lose this',
    );
  });

  test('high severity overrides conflicting permission to reflect', () {
    final immediate = JournalAnalyzeResult.fromJson({
      'safety': {'severity': 'high', 'allowReflectiveFlow': true},
      'dimensionRationale': {'reflectionSessionId': 'should-not-open'},
    });
    final saved = MobileSavedSessionDetail.fromJson({
      'status': 'completed',
      'reflectionSession': {'responseMode': 'grounding'},
    });
    expect(immediate.requiresGrounding, isTrue);
    expect(immediate.reflectionSessionId, isNull);
    expect(saved.requiresGrounding, isTrue);
    expect(saved.canReflect, isFalse);
  });

  testWidgets(
    'fresh reflection opens its own saved choice and allows skipping and resuming',
    (tester) async {
      final api = _FreshReflectionApi();
      await _submitOrdinary(tester, api);
      final review = find.text('Review and carry forward');
      await _scrollJournalTo(tester, review);
      expect(review, findsOneWidget);
      await tester.tap(review);
      await tester.pumpAndSettle();
      expect(api.opened, ['current-session']);
      expect(find.text('Skip for now').hitTestable(), findsOneWidget);
      expect(find.byType(SavedSessionDetailScreen), findsOneWidget);
      final editor = find.byType(TextField).last;
      await tester.enterText(editor, 'Unsent choice');
      await tester.pumpAndSettle();
      await tester.ensureVisible(find.text('Skip for now'));
      await tester.tap(find.text('Skip for now'));
      await tester.pumpAndSettle();
      expect(find.text('You can come back to this anytime.'), findsOneWidget);
      expect(find.text('Save this choice'), findsNothing);
      await tester.ensureVisible(find.text('Add a choice'));
      await tester.tap(find.text('Add a choice'));
      await tester.pumpAndSettle();
      expect(tester.widget<TextField>(editor).controller!.text, isEmpty);
      expect(api.saves, 0);
      expect(api.choice, isNull);
      await _switchAccounts(tester);
      expect(find.byType(SavedSessionDetailScreen), findsNothing);
      expect(find.text('Synthetic beta entry'), findsOneWidget);
    },
  );

  testWidgets(
    'gentle result renders one mirror and one question without analysis or exercise',
    (tester) async {
      final api = _FreshReflectionApi();
      await _submitOrdinary(tester, api, gentle: true);
      expect(find.text('One possible reading'), findsOneWidget);
      expect(find.text('What fits?'), findsOneWidget);
      for (final extra in [
        'Private analysis',
        'Extra title',
        'Unneeded label',
        'Extra interpretation',
        'Ordinary exercise',
        'Closing text',
      ]) {
        expect(find.text(extra), findsNothing, reason: extra);
      }
    },
  );

  testWidgets('ordinary choice can be edited, revisited and removed', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    addTearDown(() => tester.binding.setSurfaceSize(null));
    final api = _ChoiceApi();
    await tester.pumpWidget(_testApp(api));
    await tester.pumpAndSettle();
    await _openDetail(tester);
    await tester.tap(find.text('Review and carry forward'));
    await tester.pumpAndSettle();
    final editor = find.byType(TextField).last;
    expect(tester.widget<TextField>(editor).controller!.text, 'First choice');
    await tester.enterText(editor, 'Updated choice');
    await tester.pumpAndSettle();
    await tester.ensureVisible(find.text('Save this choice'));
    await tester.tap(find.text('Save this choice'));
    await tester.pumpAndSettle();
    expect(api.choice, 'Updated choice');
    expect(tester.widget<TextField>(editor).controller!.text, 'Updated choice');
    final remove = find.widgetWithText(TextButton, 'Remove choice');
    await tester.ensureVisible(remove);
    await tester.tap(remove);
    await tester.pumpAndSettle();
    await tester.tap(find.widgetWithText(FilledButton, 'Remove choice'));
    await tester.pumpAndSettle();
    expect(api.choice, isNull);
    expect(find.text('Remove choice'), findsNothing);
  });

  late GoldenFileComparator previousGoldenFileComparator;

  setUpAll(() {
    previousGoldenFileComparator = goldenFileComparator;
    goldenFileComparator = _TolerantGoldenFileComparator(
      Uri.parse('test/widget_test.dart'),
      precisionTolerance: 0.02,
    );
  });

  tearDownAll(() {
    goldenFileComparator = previousGoldenFileComparator;
  });

  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('Observatory landing remains composed at 390px', (tester) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    addTearDown(() => tester.binding.setSurfaceSize(null));

    await tester.pumpWidget(_testApp(_FakeApiClient(_unauthenticated())));
    await _loadObservatoryAsset(tester);
    await tester.pumpAndSettle();

    await expectLater(
      find.byType(MaterialApp),
      matchesGoldenFile('goldens/observatory-landing-390.png'),
    );
  });

  testWidgets('authenticated Observatory shell remains composed at 390px', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    addTearDown(() => tester.binding.setSurfaceSize(null));

    await tester.pumpWidget(_testApp(_FakeApiClient(_ready())));
    await _loadObservatoryAsset(tester);
    await tester.pumpAndSettle();

    await expectLater(
      find.byType(MaterialApp),
      matchesGoldenFile('goldens/observatory-shell-390.png'),
    );
  });

  testWidgets('bootstrap shows auth entry points when unauthenticated', (
    tester,
  ) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_unauthenticated())));
    await tester.pumpAndSettle();

    expect(find.text('Supraconscious'), findsWidgets);
    expect(find.text('Bring what’s been on your mind.'), findsOneWidget);
    expect(find.text('Begin your first reflection'), findsOneWidget);
    expect(find.text('Sign in'), findsOneWidget);
    expect(find.text('API: http://localhost:3000'), findsOneWidget);
    expect(find.text('Urgent help'), findsOneWidget);
  });

  testWidgets('landing language selector updates localized copy', (
    tester,
  ) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_unauthenticated())));
    await tester.pumpAndSettle();

    await tester.tap(find.text('🇺🇸'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Ελληνικά').last);
    await tester.pumpAndSettle();

    expect(find.text('Supraconscious'), findsWidgets);
    expect(find.text('Έλα με ό,τι σε απασχολεί.'), findsOneWidget);
    expect(find.text('Αντίληψη'), findsOneWidget);
    expect(find.text('Ιδιοφυΐα'), findsOneWidget);
    expect(find.text('Το Εσωτερικό Συμβούλιο'), findsNothing);
  });

  testWidgets('landing create account opens register form', (tester) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_unauthenticated())));
    await tester.pumpAndSettle();

    final createAccountButton = find.text('Begin your first reflection').first;
    await tester.ensureVisible(createAccountButton);
    await tester.tap(createAccountButton);
    await tester.pumpAndSettle();

    expect(find.byIcon(Icons.g_mobiledata), findsNothing);
    expect(find.byIcon(Icons.apple), findsNothing);
    expect(find.text('Name'), findsOneWidget);
    expect(find.text('Create account'), findsOneWidget);
    expect(find.text('Use existing account'), findsOneWidget);
  });

  testWidgets('one registration tap opens the consent gate', (tester) async {
    final api = _FakeApiClient(
      _unauthenticated(),
      loginSession: _onboardingRequired(),
    );
    await tester.pumpWidget(_testApp(api));
    await tester.pumpAndSettle();
    final begin = find.text('Begin your first reflection').first;
    await tester.ensureVisible(begin);
    await tester.tap(begin);
    await tester.pumpAndSettle();
    final fields = find.byType(TextField);
    await tester.enterText(fields.at(0), 'Synthetic Tester');
    await tester.enterText(fields.at(1), 'test@example.test');
    await tester.enterText(fields.at(2), 'Synthetic-test!');
    final submit = find.text('Create account');
    await tester.ensureVisible(submit);
    await tester.tap(submit);
    await tester.pumpAndSettle();
    expect(api.registrations, 1);
    expect(find.byType(CheckboxListTile), findsNWidgets(5));
  });

  testWidgets('landing sign in opens login form', (tester) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_unauthenticated())));
    await tester.pumpAndSettle();

    final signIn = find.text('Sign in');
    await tester.ensureVisible(signIn);
    await tester.tap(signIn);
    await tester.pumpAndSettle();

    expect(find.byIcon(Icons.g_mobiledata), findsNothing);
    expect(find.byIcon(Icons.apple), findsNothing);
    expect(find.text('Email'), findsOneWidget);
    expect(find.text('Password'), findsOneWidget);
    expect(find.text('Sign in'), findsOneWidget);
  });

  testWidgets('auth screen follows selected landing language', (tester) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_unauthenticated())));
    await tester.pumpAndSettle();

    await tester.tap(find.text('🇺🇸'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Español').last);
    await tester.pumpAndSettle();
    final signIn = find.text('Iniciar sesión');
    await tester.ensureVisible(signIn);
    await tester.tap(signIn);
    await tester.pumpAndSettle();

    expect(find.text('Supraconscious'), findsWidgets);
    expect(
      find.text('Escribe. Ve con claridad. Elige conscientemente.'),
      findsOneWidget,
    );
    expect(find.text('Correo electrónico'), findsOneWidget);
    expect(find.text('El Consejo Interior'), findsNothing);
  });

  testWidgets('journal tab follows selected auth language after login', (
    tester,
  ) async {
    await tester.pumpWidget(
      _testApp(
        _FakeApiClient(
          _unauthenticated(),
          prompt: _purposeJournalPrompt(),
          loginSession: _ready(),
        ),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('🇺🇸'));
    await tester.pumpAndSettle();
    await tester.tap(find.text('Español').last);
    await tester.pumpAndSettle();
    final signIn = find.text('Iniciar sesión');
    await tester.ensureVisible(signIn);
    await tester.tap(signIn);
    await tester.pumpAndSettle();
    await tester.enterText(find.byType(TextField).at(0), 'carl@example.com');
    await tester.enterText(find.byType(TextField).at(1), 'password');
    final submitButton = find.widgetWithText(FilledButton, 'Iniciar sesión');
    await tester.ensureVisible(submitButton);
    await tester.tap(submitButton);
    await tester.pumpAndSettle();

    await tester.tap(find.text('Diario'));
    await tester.pumpAndSettle();

    expect(find.text('¿A qué te gustaría dar espacio hoy?'), findsOneWidget);
    expect(find.text('Mirror · Mes 7, día 11'), findsOneWidget);
    expect(
      find.text('El alma susurra antes de que hable el destino.'),
      findsOneWidget,
    );
    expect(find.text('The soul whispers before destiny speaks.'), findsNothing);
  });

  testWidgets('bootstrap shows consent gate when onboarding is required', (
    tester,
  ) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_onboardingRequired())));
    await tester.pumpAndSettle();

    expect(find.text('Continue'), findsOneWidget);
    expect(find.byType(CheckboxListTile), findsNWidgets(5));
  });

  testWidgets('bootstrap shows product shell when session is ready', (
    tester,
  ) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_ready())));
    await _loadObservatoryAsset(tester);
    await tester.pumpAndSettle();

    expect(find.text('Welcome, Carl'), findsOneWidget);
    expect(find.text('Entries'), findsOneWidget);
    expect(find.text('Journal'), findsOneWidget);
  });

  testWidgets('journal tab shows prompt guidance when ready', (tester) async {
    await tester.pumpWidget(_testApp(_FakeApiClient(_ready())));
    await tester.pumpAndSettle();

    await tester.tap(find.byIcon(Icons.edit_note_outlined));
    await tester.pumpAndSettle();

    expect(
      find.text('What would you like to make room for today?'),
      findsOneWidget,
    );
    expect(
      find.text(
        'Write whatever feels present. The Guide may reflect patterns, tensions, and one possible next step.',
      ),
      findsOneWidget,
    );
    expect(find.text('Mirror · Month 7, Day 10'), findsOneWidget);
    expect(find.text('What are you not letting yourself say?'), findsOneWidget);
  });

  testWidgets('journal editor leads preferences at 390px', (tester) async {
    await tester.binding.setSurfaceSize(const Size(390, 844));
    addTearDown(() => tester.binding.setSurfaceSize(null));

    await tester.pumpWidget(_testApp(_FakeApiClient(_ready())));
    await _loadObservatoryAsset(tester);
    await tester.pumpAndSettle();
    await tester.tap(find.byIcon(Icons.edit_note_outlined));
    await tester.pumpAndSettle();

    final editor = tester.getRect(find.byType(TextField).last);
    expect(editor.top, lessThan(844));
    expect(find.text('Gentler handling'), findsNothing);
    await expectLater(
      find.byType(MaterialApp),
      matchesGoldenFile('goldens/observatory-journal-390.png'),
    );
  });

  testWidgets('journal tab works when prompt is unavailable', (tester) async {
    await tester.pumpWidget(
      _testApp(_FakeApiClient(_ready(), prompt: _emptyJournalPrompt())),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('Journal'));
    await tester.pumpAndSettle();

    expect(
      find.text('What would you like to make room for today?'),
      findsOneWidget,
    );
    expect(
      find.text(
        'No Mirror prompt is published for today. Write what is present without forcing a structure.',
      ),
      findsOneWidget,
    );
  });

  testWidgets('journal outage preserves a restored draft and retries it', (
    tester,
  ) async {
    await tester.binding.setSurfaceSize(const Size(800, 1100));
    addTearDown(() => tester.binding.setSurfaceSize(null));
    final client = _ReflectionOutageClient();
    await tester.pumpWidget(_testApp(client));
    await tester.pumpAndSettle();

    await tester.tap(find.text('Journal'));
    await tester.pumpAndSettle();
    final editor = find.byType(TextField).last;
    expect(tester.widget<TextField>(editor).controller?.text, client.draftText);

    for (final label in ['Enter the Mirror', 'Retry']) {
      final submit = find.text(label);
      await tester.ensureVisible(submit);
      await tester.tap(submit);
      await tester.pumpAndSettle();
      expect(find.text(client.retryMessage), findsOneWidget);
      expect(
        tester.widget<TextField>(editor).controller?.text,
        client.draftText,
      );
    }
    expect(client.submittedDrafts, ['saved-draft', 'saved-draft']);
  });

  testWidgets('journal prompt card localizes known Mirror prompt', (
    tester,
  ) async {
    await tester.pumpWidget(
      _testApp(
        _FakeApiClient(_readySpanish(), prompt: _purposeJournalPrompt()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('Diario'));
    await tester.pumpAndSettle();

    expect(find.text('Mirror · Mes 7, día 11'), findsOneWidget);
    expect(
      find.text('El alma susurra antes de que hable el destino.'),
      findsOneWidget,
    );
    expect(find.text('PROPÓSITO'), findsOneWidget);
    expect(find.text('PURPOSE'), findsNothing);
  });

  testWidgets('journal prompt card localizes gift responsibility prompt', (
    tester,
  ) async {
    await tester.pumpWidget(
      _testApp(
        _FakeApiClient(_readySpanish(), prompt: _purposeGiftJournalPrompt()),
      ),
    );
    await tester.pumpAndSettle();

    await tester.tap(find.text('Diario'));
    await tester.pumpAndSettle();

    expect(find.text('Mirror · Mes 7, día 12'), findsOneWidget);
    expect(find.text('Todo don conlleva responsabilidad.'), findsOneWidget);
    expect(
      find.text('La conciencia de un don invita a expresarlo.'),
      findsOneWidget,
    );
    expect(find.text('¿Qué don no estás usando plenamente?'), findsOneWidget);
    expect(find.text('Every gift carries responsibility.'), findsNothing);
  });

  test('journal analyze result parses council synthesis fallback', () {
    final result = JournalAnalyzeResult.fromJson({
      'analysis': {'summary': 'A repeated pattern is visible.'},
      'avatarResponse': {
        'mirror': 'You already know.',
        'integrationStep': 'Fallback step',
      },
      'councilSession': {
        'id': 'session-1',
        'synthesis': {
          'integratorQuestion': 'What choice is available?',
          'integrationStep': 'Take one breath.',
        },
      },
    });

    expect(result.summary, 'A repeated pattern is visible.');
    expect(result.councilSessionId, 'session-1');
    expect(result.integratorQuestion, 'What choice is available?');
    expect(result.integrationStep, 'Take one breath.');
    expect(result.mirror, 'You already know.');
  });

  test(
    'saved session detail parses reflection, feedback, embodiment, and sources',
    () {
      final session = MobileSavedSessionDetail.fromJson({
        'id': 'session-1',
        'sourceMode': 'rag',
        'journalEntry': {'text': 'Full entry'},
        'avatarResponse': {
          'openingLine': 'Start',
          'mirror': 'Mirror',
          'patternName': 'Pattern',
          'contradiction': 'Contradiction',
          'socraticQuestion': 'Question?',
          'integrationStep': 'Step',
          'closingLine': 'Close',
        },
        'reflectionSession': {
          'id': 'reflection-1',
          'dimensions': [
            {
              'id': 'dimension-1',
              'dimension': 'fear',
              'observationText': 'You may be protecting belonging.',
              'tentativeInterpretation': 'A boundary may feel risky.',
            },
          ],
          'corrections': [
            {
              'id': 'correction-1',
              'dimension': 'fear',
              'correctionType': 'correct',
              'note': 'I am protecting recovery time.',
            },
          ],
        },
        'messages': [
          {
            'displayName': 'The Protector',
            'content': 'Careful.',
            'abstained': false,
          },
        ],
        'synthesis': {
          'integratorQuestion': 'What is true?',
          'integrationStep': 'Pause.',
        },
        'feedback': [
          {'id': 'feedback-1', 'feedbackType': 'helpful', 'hasNote': true},
        ],
        'embodimentGateResponses': [
          {'id': 'gate-1', 'text': 'One small shift.'},
        ],
        'sourceGrounding': {
          'mode': 'rag',
          'message': 'Used approved source grounding.',
          'selectedSources': [
            {
              'id': 'source-1',
              'title': 'Approved source',
              'rank': 1,
              'displayExcerpt': 'Short excerpt',
              'matchedTerms': ['clarity'],
            },
          ],
        },
      });

      expect(session.id, 'session-1');
      expect(session.avatarResponse?.mirror, 'Mirror');
      expect(session.reflectionSession?.dimensions.single.dimension, 'fear');
      expect(
        session.reflectionSession?.corrections.single.note,
        'I am protecting recovery time.',
      );
      expect(session.messages.single.displayName, 'The Protector');
      expect(session.feedback.single.hasNote, true);
      expect(session.embodimentGateResponses.single.text, 'One small shift.');
      expect(
        session.sourceGrounding.selectedSources.single.title,
        'Approved source',
      );
    },
  );

  test('mobile guide parses constant Guide dimensions', () {
    final guide = MobileGuide.fromJson({
      'name': 'Supraconscious Guide',
      'persona': 'constant',
      'progressionOwner': 'user',
      'avatarTone': 'balanced',
      'intensityLevel': 3,
      'frameworkName': 'The Seven Dimensions of the Supraconscious',
      'dimensions': [
        {
          'key': 'perception',
          'name': 'Perception',
          'question': 'What am I noticing?',
          'distinction': 'Concrete present noticing.',
        },
      ],
    });

    expect(guide.name, 'Supraconscious Guide');
    expect(guide.persona, 'constant');
    expect(guide.dimensions.single.name, 'Perception');
  });

  test('mobile journal prompt parses threshold prompt', () {
    final prompt = MobileJournalPrompt.fromJson({
      'todayLabel': 'Friday, July 10',
      'prompt': {
        'month': 7,
        'day': 10,
        'theme': 'Clarity',
        'quote': 'A short approved quote.',
        'frameOfThought': 'Notice what is present.',
        'socraticQuestion': 'What are you not letting yourself say?',
        'translationKey': 'purpose',
      },
    });

    expect(prompt.todayLabel, 'Friday, July 10');
    expect(prompt.prompt?.theme, 'Clarity');
    expect(prompt.prompt?.translationKey, 'purpose');
    expect(
      prompt.prompt?.socraticQuestion,
      'What are you not letting yourself say?',
    );
  });

  test('default API base URL is available to the app shell', () {
    expect(apiBaseUrl, isNotEmpty);
  });

  test(
    'mobile API client reports backend connection failures clearly',
    () async {
      final client = InnerCouncilApiClient(
        baseUrl: 'http://127.0.0.1:1',
        httpClient: _FailingHttpClient(),
      );

      await expectLater(
        client.getSession(),
        throwsA(
          isA<MobileApiException>().having(
            (error) => error.message,
            'message',
            contains('Could not reach the backend at http://127.0.0.1:1'),
          ),
        ),
      );
    },
  );
}

/// Allows small cross-platform rasterization differences while still failing
/// meaningful composition drift. The golden tests are also paired with
/// semantic and geometry assertions in this suite.
class _TolerantGoldenFileComparator extends LocalFileComparator {
  _TolerantGoldenFileComparator(
    super.testFile, {
    required double precisionTolerance,
  }) : assert(
         0 <= precisionTolerance && precisionTolerance <= 1,
         'precisionTolerance must be between 0 and 1',
       ),
       _precisionTolerance = precisionTolerance;

  final double _precisionTolerance;

  @override
  Future<bool> compare(Uint8List imageBytes, Uri golden) async {
    final result = await GoldenFileComparator.compareLists(
      imageBytes,
      await getGoldenBytes(golden),
    );
    final passed = result.passed || result.diffPercent <= _precisionTolerance;
    final diffPercent = result.diffPercent;
    result.dispose();

    if (!passed) {
      throw TestFailure(
        'Golden "$golden" differed by ${(diffPercent * 100).toStringAsFixed(2)}%, '
        'above the ${(_precisionTolerance * 100).toStringAsFixed(2)}% cross-platform tolerance.',
      );
    }
    return true;
  }
}

Future<void> _loadObservatoryAsset(WidgetTester tester) async {
  final context = tester.element(find.byType(MaterialApp));
  await tester.runAsync(
    () => precacheImage(
      const AssetImage('assets/images/mineral-boundary-v3-portrait.png'),
      context,
    ),
  );
  await tester.pump();
}

class _FailingHttpClient extends http.BaseClient {
  @override
  Future<http.StreamedResponse> send(http.BaseRequest request) {
    throw http.ClientException('Connection refused', request.url);
  }
}

Widget _testApp(InnerCouncilApiClient client) {
  return ProviderScope(
    overrides: [apiClientProvider.overrideWithValue(client)],
    child: const InnerCouncilMobileApp(),
  );
}

class _FakeApiClient extends InnerCouncilApiClient {
  _FakeApiClient(
    this._session, {
    MobileJournalPrompt? prompt,
    this._loginSession,
  }) : _prompt = prompt ?? _journalPrompt(),
       super(baseUrl: 'http://localhost:3000');

  final MobileSession _session;
  final MobileJournalPrompt _prompt;
  final MobileSession? _loginSession;

  @override
  Future<MobileSession> getSession() async => _session;

  @override
  Future<MobileSession> login({
    required String email,
    required String password,
    String? preferredLanguage,
  }) async {
    final session = _loginSession ?? _session;
    return session.copyWithLanguage(preferredLanguage);
  }

  int registrations = 0;

  @override
  Future<MobileSession> register({
    required String name,
    required String email,
    required String password,
    String? preferredLanguage,
  }) async {
    registrations++;
    final session = _loginSession ?? _session;
    return session.copyWithLanguage(preferredLanguage);
  }

  @override
  Future<MobileDashboard> getDashboard() async => const MobileDashboard(
    greetingName: 'Carl',
    currentLevel: 1,
    patternMemoryEnabled: true,
    entryCount: 2,
    activePatternCount: 1,
    recentSessions: [],
  );

  @override
  Future<List<MobileSavedSessionSummary>> getSavedSessions() async => const [];

  @override
  Future<List<MobilePattern>> getPatterns() async => const [];

  @override
  Future<MobileGuide> getGuide() async => const MobileGuide(
    name: 'Supraconscious Guide',
    persona: 'constant',
    progressionOwner: 'user',
    avatarTone: 'balanced',
    intensityLevel: 3,
    frameworkName: 'The Seven Dimensions of the Supraconscious',
    dimensions: [
      MobileGuideDimension(
        key: 'perception',
        name: 'Perception',
        question: 'What am I noticing?',
        distinction: 'Concrete present noticing.',
      ),
    ],
  );

  @override
  Future<MobileJournalPrompt> getJournalPrompt() async => _prompt;

  @override
  Future<MobileSession> updateLanguagePreference({
    required String preferredLanguage,
  }) async => _session;
}

class _ReflectionOutageClient extends _FakeApiClient {
  _ReflectionOutageClient()
    : super(
        _ready(),
        prompt: const MobileJournalPrompt(
          todayLabel: '',
          prompt: null,
          draft: (id: 'saved-draft', rawText: _draftText),
        ),
      );

  static const _draftText =
      'I took a walk after a long meeting to clear my head.';
  String get draftText => _draftText;
  final retryMessage =
      'The Guide is temporarily unavailable. Your draft is saved. Please try again in a moment.';
  final submittedDrafts = <String?>[];

  @override
  Future<JournalAnalyzeResult> analyzeJournal(
    String text, {
    String? draftId,
    bool gentlerHandling = false,
  }) async {
    submittedDrafts.add(draftId);
    throw MobileApiException(
      retryMessage,
      503,
      code: 'reflection_unavailable',
      draftId: 'saved-draft',
    );
  }
}

extension on MobileSession {
  MobileSession copyWithLanguage(String? preferredLanguage) {
    final selectedLanguage = preferredLanguage ?? language.current;
    return MobileSession(
      authenticated: authenticated,
      status: status,
      user: user == null
          ? null
          : MobileUser(
              email: user!.email,
              name: user!.name,
              patternMemoryEnabled: user!.patternMemoryEnabled,
              avatarTone: user!.avatarTone,
              intensityLevel: user!.intensityLevel,
              currentLevel: user!.currentLevel,
              preferredLanguage: selectedLanguage,
            ),
      language: MobileLanguageState(
        current: selectedLanguage,
        supported: language.supported,
      ),
      consent: consent,
    );
  }
}

const _languageState = MobileLanguageState(
  current: 'en',
  supported: [
    MobileSupportedLanguage(
      code: 'en',
      label: 'English',
      nativeLabel: 'English',
      flag: '🇺🇸',
    ),
    MobileSupportedLanguage(
      code: 'es',
      label: 'Spanish',
      nativeLabel: 'Español',
      flag: '🇪🇸',
    ),
    MobileSupportedLanguage(
      code: 'el',
      label: 'Greek',
      nativeLabel: 'Ελληνικά',
      flag: '🇬🇷',
    ),
  ],
);

MobileSession _unauthenticated() {
  return const MobileSession(
    authenticated: false,
    status: 'unauthenticated',
    user: null,
    language: _languageState,
    consent: MobileConsent(
      version: '2026-06-01',
      hasRequiredConsents: false,
      items: [],
    ),
  );
}

MobileSession _onboardingRequired() {
  return const MobileSession(
    authenticated: true,
    status: 'onboarding_required',
    user: MobileUser(
      email: 'carl@example.com',
      name: 'Carl',
      patternMemoryEnabled: false,
      avatarTone: 'balanced',
      intensityLevel: 3,
      currentLevel: 1,
      preferredLanguage: 'en',
    ),
    language: _languageState,
    consent: MobileConsent(
      version: '2026-06-01',
      hasRequiredConsents: false,
      items: [
        MobileConsentItem(
          type: 'privacy_terms',
          label: 'Privacy terms',
          required: true,
          granted: false,
        ),
        MobileConsentItem(
          type: 'pilot_participation',
          label: 'Pilot terms',
          required: true,
          granted: false,
        ),
        MobileConsentItem(
          type: 'ai_processing',
          label: 'AI processing',
          required: true,
          granted: false,
        ),
        MobileConsentItem(
          type: 'safety_limits',
          label: 'Safety limits',
          required: true,
          granted: false,
        ),
        MobileConsentItem(
          type: 'pattern_memory',
          label: 'Pattern memory',
          required: false,
          granted: false,
        ),
      ],
    ),
  );
}

MobileSession _ready() {
  return const MobileSession(
    authenticated: true,
    status: 'ready',
    user: MobileUser(
      email: 'carl@example.com',
      name: 'Carl',
      patternMemoryEnabled: true,
      avatarTone: 'balanced',
      intensityLevel: 3,
      currentLevel: 1,
      preferredLanguage: 'en',
    ),
    language: _languageState,
    consent: MobileConsent(
      version: '2026-06-01',
      hasRequiredConsents: true,
      items: [],
    ),
  );
}

MobileSession _readySpanish() {
  return const MobileSession(
    authenticated: true,
    status: 'ready',
    user: MobileUser(
      email: 'carl@example.com',
      name: 'Carl',
      patternMemoryEnabled: true,
      avatarTone: 'balanced',
      intensityLevel: 3,
      currentLevel: 1,
      preferredLanguage: 'es',
    ),
    language: MobileLanguageState(
      current: 'es',
      supported: [
        MobileSupportedLanguage(
          code: 'en',
          label: 'English',
          nativeLabel: 'English',
          flag: '🇺🇸',
        ),
        MobileSupportedLanguage(
          code: 'es',
          label: 'Spanish',
          nativeLabel: 'Español',
          flag: '🇪🇸',
        ),
      ],
    ),
    consent: MobileConsent(
      version: '2026-06-01',
      hasRequiredConsents: true,
      items: [],
    ),
  );
}

MobileJournalPrompt _journalPrompt() {
  return const MobileJournalPrompt(
    todayLabel: 'Friday, July 10',
    prompt: MobileThresholdPrompt(
      month: 7,
      day: 10,
      theme: 'Clarity',
      quote: 'A short approved quote.',
      frameOfThought: 'Notice what is present before solving it.',
      socraticQuestion: 'What are you not letting yourself say?',
      translationKey: null,
    ),
  );
}

MobileJournalPrompt _emptyJournalPrompt() {
  return const MobileJournalPrompt(todayLabel: 'Friday, July 10', prompt: null);
}

MobileJournalPrompt _purposeJournalPrompt() {
  return const MobileJournalPrompt(
    todayLabel: 'Saturday, July 11',
    prompt: MobileThresholdPrompt(
      month: 7,
      day: 11,
      theme: 'PURPOSE',
      quote: 'The soul whispers before destiny speaks.',
      frameOfThought:
          'Purpose rarely arrives as a command. It often begins as a quiet invitation.',
      socraticQuestion: 'What invitation have you been ignoring?',
      translationKey: 'purpose',
    ),
  );
}

MobileJournalPrompt _purposeGiftJournalPrompt() {
  return const MobileJournalPrompt(
    todayLabel: 'Sunday, July 12',
    prompt: MobileThresholdPrompt(
      month: 7,
      day: 12,
      theme: 'PURPOSE',
      quote: 'Every gift carries responsibility.',
      frameOfThought: 'Awareness of a gift invites its expression.',
      socraticQuestion: 'What gift are you not fully using?',
      translationKey: 'purposeGiftResponsibility',
    ),
  );
}

class _AccountSwitchApi extends _FakeApiClient {
  _AccountSwitchApi({this.delayAlpha}) : super(_ready());
  final Completer<void>? delayAlpha;
  int n = 0;
  String who = 'alpha';
  @override
  Future<MobileSession> getSession() async => who == 'none'
      ? _unauthenticated()
      : who == 'beta'
      ? _beta()
      : _ready();
  @override
  Future<void> logout() async {
    who = 'none';
  }

  @override
  Future<MobileSession> login({
    required String email,
    required String password,
    String? preferredLanguage,
  }) async {
    who = 'beta';
    return _beta();
  }

  @override
  Future<MobileDashboard> getDashboard() async {
    n++;
    final name = who;
    if (name == 'alpha' && delayAlpha != null) await delayAlpha!.future;
    return MobileDashboard(
      greetingName: name,
      currentLevel: 1,
      patternMemoryEnabled: false,
      entryCount: 1,
      activePatternCount: 0,
      recentSessions: [
        MobileSavedSessionSummary.fromJson({
          'id': 's',
          'status': 'completed',
          'journalEntry': {'id': 'entry', 'excerpt': 'Synthetic $name entry'},
        }),
      ],
    );
  }

  @override
  Future<MobileSavedSessionDetail> getSavedSession(String sessionId) async =>
      MobileSavedSessionDetail.fromJson({
        'id': sessionId,
        'status': 'grounded',
        'sourceMode': 'none',
        'journalEntry': {'id': 'j', 'text': 'Synthetic case'},
        'avatarResponse': {'openingLine': 'Urgent support'},
        'reflectionSession': {
          'id': sessionId,
          'dimensions': [],
          'corrections': [],
        },
        'messages': [],
        'synthesis': null,
        'feedback': [],
        'embodimentGateResponses': [],
        'sourceGrounding': {'sources': []},
      });
}

MobileSession _beta() {
  return const MobileSession(
    authenticated: true,
    status: 'ready',
    user: MobileUser(
      email: 'beta@example.test',
      name: 'Beta',
      patternMemoryEnabled: true,
      avatarTone: 'balanced',
      intensityLevel: 3,
      currentLevel: 1,
      preferredLanguage: 'en',
    ),
    language: _languageState,
    consent: MobileConsent(
      version: '2026-06-01',
      hasRequiredConsents: true,
      items: [],
    ),
  );
}

Future<void> _switchAccounts(WidgetTester tester) async {
  final container = ProviderScope.containerOf(
    tester.element(find.byType(InnerCouncilMobileApp)),
  );
  final ctl = container.read(sessionControllerProvider.notifier);
  await ctl.logout();
  await tester.pumpAndSettle();
  expect(find.text('Synthetic alpha entry'), findsNothing);
  await ctl.login('beta@example.test', 'synthetic');
  await tester.pumpAndSettle();
  expect(container.read(sessionControllerProvider).value?.user?.name, 'Beta');
}

Future<void> _openDetail(WidgetTester tester) async {
  final context = tester.element(find.byType(ProductShell));
  Navigator.of(context).push(
    MaterialPageRoute<void>(
      builder: (_) => const SavedSessionDetailScreen(sessionId: 'test'),
    ),
  );
  await tester.pumpAndSettle();
}

Future<void> _openJournal(
  WidgetTester tester,
  InnerCouncilApiClient api,
) async {
  await tester.pumpWidget(_testApp(api));
  await tester.pumpAndSettle();
  await tester.tap(find.byIcon(Icons.edit_note_outlined));
  await tester.pumpAndSettle();
}

Future<void> _discard(WidgetTester tester) async {
  final discard = find.widgetWithText(TextButton, 'Discard draft');
  await _scrollJournalTo(tester, discard);
  await tester.tap(discard);
  await tester.pumpAndSettle();
  await tester.tap(find.widgetWithText(FilledButton, 'Discard draft'));
  await tester.pumpAndSettle();
}

class _ConsentApi extends _FakeApiClient {
  _ConsentApi() : super(_onboardingRequired());
  String? version;
  bool? memory;
  List<String>? grants;

  @override
  Future<MobileSession> acceptConsent({
    required String consentVersion,
    required List<String> requiredConsents,
    required bool patternMemoryGranted,
  }) async {
    version = consentVersion;
    memory = patternMemoryGranted;
    grants = requiredConsents;
    return _ready();
  }
}

class _JournalApi extends _FakeApiClient {
  _JournalApi({String locale = 'en', this.tooShort = false, this.firstWrite})
    : super(_ready().copyWithLanguage(locale), prompt: _emptyJournalPrompt());
  final bool tooShort;
  final Completer<String>? firstWrite;
  final writes = <(String, String?)>[];
  bool failDiscard = false;
  final deleted = <String>[];
  final submitted = <String>[];

  @override
  Future<String> saveJournalDraft(String text, {String? draftId}) async {
    writes.add((text, draftId));
    if (firstWrite != null && writes.length == 1) return firstWrite!.future;
    return draftId ?? 'draft-1';
  }

  @override
  Future<void> discardJournalDraft(String id) async {
    if (failDiscard) throw MobileApiException('offline', 0);
    deleted.add(id);
  }

  @override
  Future<JournalAnalyzeResult> analyzeJournal(
    String text, {
    String? draftId,
    bool gentlerHandling = false,
  }) async {
    submitted.add(text);
    if (tooShort) {
      throw MobileApiException('Short', 400, code: 'reflection_too_short');
    }
    return JournalAnalyzeResult.fromJson({
      'safety': {'severity': 'medium', 'allowReflectiveFlow': false},
      'dimensionRationale': {'reflectionSessionId': 'should-not-open'},
      'avatarResponse': {'integrationStep': 'ordinary exercise'},
      'prompt': null,
    });
  }

  @override
  Future<MobileSavedSessionDetail> getSavedSession(String sessionId) async =>
      MobileSavedSessionDetail.fromJson({
        'id': sessionId,
        'status': 'completed',
        'allowReflectiveFlow': false,
        'avatarResponse': {'integrationStep': 'ordinary exercise'},
      });
}

class _ChoiceApi extends _AccountSwitchApi {
  String? choice = 'First choice';

  @override
  Future<MobileSavedSessionDetail> getSavedSession(String sessionId) async =>
      MobileSavedSessionDetail.fromJson({
        'id': sessionId,
        'status': 'completed',
        'journalEntry': {'text': 'Synthetic ordinary entry'},
        'embodimentGateResponses': [
          if (choice != null) {'id': 'choice-1', 'text': choice},
        ],
      });

  @override
  Future<Map<String, dynamic>> saveEmbodiment({
    required String councilSessionId,
    required String text,
    String? responseId,
  }) async {
    expect(councilSessionId, 'test');
    expect(responseId, 'choice-1');
    choice = text;
    return {};
  }

  @override
  Future<void> removeEmbodiment({
    required String councilSessionId,
    required String responseId,
  }) async {
    expect(councilSessionId, 'test');
    expect(responseId, 'choice-1');
    choice = null;
  }
}

Future<void> _scrollJournalTo(
  WidgetTester tester,
  Finder target, {
  double delta = 160,
}) async {
  final scrollable = find
      .descendant(
        of: find.byType(JournalTab),
        matching: find.byType(Scrollable),
      )
      .first;
  await tester.scrollUntilVisible(target, delta, scrollable: scrollable);
  await tester.pump();
}

Future<void> _submitOrdinary(
  WidgetTester tester,
  _FreshReflectionApi api, {
  bool gentle = false,
}) async {
  await tester.binding.setSurfaceSize(const Size(390, 844));
  addTearDown(() => tester.binding.setSurfaceSize(null));
  await _openJournal(tester, api);
  if (gentle) {
    final toggle = find.text('Gentler handling');
    await _scrollJournalTo(tester, toggle);
    await tester.tap(toggle);
    await tester.pumpAndSettle();
    await _scrollJournalTo(tester, find.byType(TextField), delta: -160);
  }
  await tester.enterText(
    find.byType(TextField).last,
    'I would like a quiet evening.',
  );
  await tester.pump();
  final submit = find.text('Enter the Mirror');
  await _scrollJournalTo(tester, submit);
  await tester.tap(submit);
  await tester.pumpAndSettle();
}

class _FreshReflectionApi extends _ChoiceApi {
  _FreshReflectionApi() {
    choice = null;
  }
  final opened = <String>[];
  int saves = 0;

  @override
  Future<JournalAnalyzeResult> analyzeJournal(
    String text, {
    String? draftId,
    bool gentlerHandling = false,
  }) async => JournalAnalyzeResult.fromJson({
    'journalEntry': {'id': 'journal-id'},
    'safety': {'severity': 'low', 'allowReflectiveFlow': true},
    'analysis': {'summary': 'Private analysis'},
    'dimensionRationale': {
      'reflectionSessionId': 'current-session',
      'mode': gentlerHandling ? 'gentle_reflection' : 'reflective',
    },
    'avatarResponse': {
      'openingLine': 'Extra title',
      'mirror': 'One possible reading',
      'socraticQuestion': 'What fits?',
      'patternName': 'Unneeded label',
      'contradiction': 'Extra interpretation',
      'integrationStep': 'Ordinary exercise',
      'closingLine': 'Closing text',
    },
  });

  @override
  Future<MobileSavedSessionDetail> getSavedSession(String sessionId) async {
    opened.add(sessionId);
    return super.getSavedSession(sessionId);
  }

  @override
  Future<Map<String, dynamic>> saveEmbodiment({
    required String councilSessionId,
    required String text,
    String? responseId,
  }) async {
    saves++;
    choice = text;
    return {};
  }
}
