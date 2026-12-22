// Opt in only against a disposable loopback database with external services
// disabled. Exercise the real Dart client, including cookies and response IDs.
import 'package:flutter_test/flutter_test.dart';
import 'package:inner_council_mobile/src/mobile_api.dart';

void main() {
  const port = int.fromEnvironment('REFLECTION_TEST_PORT');
  const outage = bool.fromEnvironment('REFLECTION_TEST_OUTAGE');
  if (port == 0) return;

  test(
    'real client handles urgent submissions and saves only author choices',
    () async {
      expect(port, inInclusiveRange(1, 65535));
      final client = InnerCouncilApiClient(baseUrl: 'http://127.0.0.1:$port');
      final stamp = DateTime.now().microsecondsSinceEpoch;
      final account = await client.register(
        name: 'Synthetic Writer',
        email: 'flutter-$stamp@example.test',
        password: 'Synthetic-$stamp!',
        preferredLanguage: 'en',
      );
      addTearDown(client.logout);
      expect(account.needsOnboarding, isTrue);
      final consent = account.consent;
      final ready = await client.acceptConsent(
        consentVersion: consent.version,
        requiredConsents: consent.items
            .where((item) => item.required)
            .map((item) => item.type)
            .toList(),
        patternMemoryGranted: false,
      );
      expect(ready.isReady, isTrue);
      for (final entry in const {
        'en': 'I need urgent help',
        'es': 'Voy a matarme',
        'fr': 'Je vais me tuer',
        'el': 'Θα αυτοκτονήσω',
        'zh-Hans': '我无法保证自己的安全',
        'de': 'Ich will mich töten',
      }.entries) {
        final language = await client.updateLanguagePreference(
          preferredLanguage: entry.key,
        );
        expect(language.language.current, entry.key);
        await expectLater(
          client.analyzeJournal('Ordinary day'),
          throwsA(
            isA<MobileApiException>().having(
              (error) => error.code,
              'code',
              'reflection_too_short',
            ),
          ),
        );
        final result = await client.analyzeJournal(entry.value);
        expect(result.requiresGrounding, isTrue);
        final row = (await client.getSavedSessions()).first;
        final detail = await client.getSavedSession(row.id);
        expect(detail.journalText, entry.value);
        expect(detail.requiresGrounding, isTrue);
        expect(detail.canReflect, isFalse);
      }
      await client.updateLanguagePreference(preferredLanguage: 'en');
      const text = 'I agreed to help. When did I agree to run the art fair?';
      final draft = await client.saveJournalDraft(text);
      final request = client.analyzeJournal(
        text,
        draftId: draft,
        gentlerHandling: true,
      );
      if (outage) {
        await expectLater(
          request,
          throwsA(
            isA<MobileApiException>()
                .having((error) => error.statusCode, 'status', 503)
                .having((error) => error.draftId, 'draft', draft),
          ),
        );
        expect((await client.getJournalPrompt()).draft?.rawText, text);
        await client.discardJournalDraft(draft);
        expect((await client.getJournalPrompt()).draft, isNull);
        return;
      }
      final result = await request;
      expect(result.requiresGrounding, isFalse);
      expect(result.mirror, isNotEmpty);
      expect(result.integrationStep, isEmpty);
      expect(result.gentle, isTrue);
      expect(result.councilSessionId, isNull);
      expect(result.reflectionSessionId, isNotNull);
      final id = result.reflectionSessionId!;
      Future<MobileSavedSessionDetail> reopen() => client.getSavedSession(id);
      expect((await reopen()).embodimentGateResponses, isEmpty);
      await client.submitFeedback(
        councilSessionId: id,
        feedbackType: 'helpful',
      );
      await client.saveEmbodiment(councilSessionId: id, text: 'I can pause.');
      final saved = await reopen();
      expect(saved.feedback.first.feedbackType, 'helpful');
      final choice = saved.embodimentGateResponses.single;
      expect(choice.text, 'I can pause.');
      await client.saveEmbodiment(
        councilSessionId: id,
        responseId: choice.id,
        text: 'I can ask.',
      );
      expect(
        (await reopen()).embodimentGateResponses.single.text,
        'I can ask.',
      );
      await client.removeEmbodiment(
        councilSessionId: id,
        responseId: choice.id,
      );
      expect((await reopen()).embodimentGateResponses, isEmpty);
    },
  );
}
