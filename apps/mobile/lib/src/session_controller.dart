import 'dart:io';

import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'mobile_api.dart';

const _configuredApiBaseUrl = String.fromEnvironment(
  'INNER_COUNCIL_API_BASE_URL',
  defaultValue: '',
);

String get apiBaseUrl {
  if (_configuredApiBaseUrl.isNotEmpty) return _configuredApiBaseUrl;
  if (Platform.isAndroid) return 'http://10.0.2.2:3000';
  return 'http://localhost:3000';
}

final apiClientProvider = Provider<InnerCouncilApiClient>((ref) {
  return InnerCouncilApiClient(baseUrl: apiBaseUrl);
});

final sessionControllerProvider =
    StateNotifierProvider<SessionController, AsyncValue<MobileSession>>((ref) {
      return SessionController(ref.watch(apiClientProvider))..load();
    });

// The session object is a per-login identity, including repeat logins on the
// same account. A late Future can only update its original, disposable cache.
final dashboardProvider = FutureProvider.autoDispose
    .family<MobileDashboard, MobileSession>(
      (ref, session) => ref.watch(apiClientProvider).getDashboard(),
    );
final savedSessionsProvider = FutureProvider.autoDispose
    .family<List<MobileSavedSessionSummary>, MobileSession>(
      (ref, session) => ref.watch(apiClientProvider).getSavedSessions(),
    );
final patternsProvider = FutureProvider.autoDispose
    .family<List<MobilePattern>, MobileSession>(
      (ref, session) => ref.watch(apiClientProvider).getPatterns(),
    );
final guideProvider = FutureProvider.autoDispose
    .family<MobileGuide, MobileSession>(
      (ref, session) => ref.watch(apiClientProvider).getGuide(),
    );
final journalPromptProvider = FutureProvider.autoDispose
    .family<MobileJournalPrompt, MobileSession>(
      (ref, session) => ref.watch(apiClientProvider).getJournalPrompt(),
    );

class SessionController extends StateNotifier<AsyncValue<MobileSession>> {
  SessionController(this._apiClient) : super(const AsyncValue.loading());

  final InnerCouncilApiClient _apiClient;

  int _operation = 0;

  Future<void> _transition(Future<MobileSession> Function() run) async {
    final operation = ++_operation;
    state = const AsyncValue.loading();
    final result = await AsyncValue.guard(run);
    if (mounted && operation == _operation) state = result;
  }

  Future<void> load() => _transition(_apiClient.getSession);

  Future<void> login(
    String email,
    String password, {
    String? preferredLanguage,
  }) async {
    await _transition(
      () => _apiClient.login(
        email: email,
        password: password,
        preferredLanguage: preferredLanguage,
      ),
    );
  }

  Future<void> register(
    String name,
    String email,
    String password, {
    String? preferredLanguage,
  }) async {
    await _transition(
      () => _apiClient.register(
        name: name,
        email: email,
        password: password,
        preferredLanguage: preferredLanguage,
      ),
    );
  }

  Future<void> loginWithOAuth({
    required String provider,
    required String idToken,
    String? preferredLanguage,
  }) async {
    await _transition(
      () => _apiClient.loginWithOAuth(
        provider: provider,
        idToken: idToken,
        preferredLanguage: preferredLanguage,
      ),
    );
  }

  Future<void> completePasskeyMfa({
    required String challengeToken,
    required Map<String, dynamic> response,
  }) async {
    await _transition(
      () => _apiClient.completePasskeyMfa(
        challengeToken: challengeToken,
        response: response,
      ),
    );
  }

  Future<void> acceptConsent({
    required String consentVersion,
    required List<String> requiredConsents,
    required bool patternMemoryGranted,
  }) => _transition(
    () => _apiClient.acceptConsent(
      consentVersion: consentVersion,
      requiredConsents: requiredConsents,
      patternMemoryGranted: patternMemoryGranted,
    ),
  );

  Future<void> updateReflectionPreferences({
    required bool patternMemoryEnabled,
  }) async {
    await _transition(
      () => _apiClient.updateReflectionPreferences(
        patternMemoryEnabled: patternMemoryEnabled,
      ),
    );
  }

  Future<void> updateLanguagePreference(String preferredLanguage) async {
    await _transition(
      () => _apiClient.updateLanguagePreference(
        preferredLanguage: preferredLanguage,
      ),
    );
  }

  Future<void> logout() => _transition(() async {
    await _apiClient.logout();
    return _apiClient.getSession();
  });
}
