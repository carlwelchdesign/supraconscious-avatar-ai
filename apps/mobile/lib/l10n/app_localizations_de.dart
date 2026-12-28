// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for German (`de`).
class AppLocalizationsDe extends AppLocalizations {
  AppLocalizationsDe([String locale = 'de']) : super(locale);

  @override
  String get urgentHelp => 'Soforthilfe';

  @override
  String get urgentGuidance =>
      'Wenn du oder jemand anderes in unmittelbarer Gefahr bist, rufe jetzt den örtlichen Notruf an. Bitte nach Möglichkeit eine vertraute Person, bei dir zu bleiben. Diese App kann keine Hilfe rufen.';

  @override
  String get discardDraft => 'Entwurf verwerfen';

  @override
  String get discardDraftPrompt =>
      'Diesen Entwurf aus deinem Tagebuch entfernen und das Textfeld leeren?';

  @override
  String get draftStillSaved =>
      'Der gespeicherte Entwurf ist noch in deinem Tagebuch.';

  @override
  String get removeChoice => 'Auswahl entfernen';

  @override
  String get removeChoicePrompt => 'Diese gespeicherte Auswahl entfernen?';

  @override
  String get openInBrowser => 'Öffne diese Adresse in deinem Browser';

  @override
  String get returnToJournal => 'Zurück zum Tagebuch';

  @override
  String get policyPrivacy => 'Datenschutz';

  @override
  String get policyTerms => 'Nutzungsbedingungen';

  @override
  String get policySafety => 'Sicherheit';

  @override
  String get urgentSupportResources => 'Soforthilfe finden';

  @override
  String get addMoreContext =>
      'Schreibe für eine Reflexion mindestens 20 Zeichen. Soforthilfe kannst du jederzeit aufrufen.';

  @override
  String get discardFailed =>
      'Entwurf konnte nicht verworfen werden. Versuche es erneut, wenn du online bist.';

  @override
  String get consentRequired =>
      'Nimm dir einen Moment, um alle erforderlichen Punkte zu prüfen und anzunehmen.';

  @override
  String get requiredLabel => 'erforderlich';

  @override
  String get optionalLabel => 'optional';

  @override
  String get consentPrivacyTerms =>
      'Ich verstehe, was gespeichert und verarbeitet wird.';

  @override
  String get consentAiProcessing =>
      'Ich stimme der KI-Verarbeitung für reflektierende Antworten zu.';

  @override
  String get consentPatternMemory =>
      'Wiederkehrende Signale optional merken. Ich kann dies später in den Einstellungen deaktivieren.';

  @override
  String get consentPilotParticipation =>
      'Ich verstehe, dass dies eine frühe geführte Reflexionserfahrung ist.';

  @override
  String get consentSafetyLimits =>
      'Ich verstehe, dass dies keine Therapie, Diagnose, Krisenhilfe oder Notfallüberwachung ist.';

  @override
  String get appTitle => 'Supraconscious';

  @override
  String get startReflection => 'Reflexion beginnen';

  @override
  String get signIn => 'Anmelden';

  @override
  String get createAccount => 'Konto erstellen';

  @override
  String get useExistingAccount => 'Ich habe schon ein Konto';

  @override
  String get nameLabel => 'Name';

  @override
  String get emailLabel => 'E-Mail';

  @override
  String get passwordLabel => 'Passwort';

  @override
  String get landingEyebrow => 'Ein ruhigerer Ort für ehrliche Reflexion';

  @override
  String get landingNotJournal => 'Bring mit, was dich beschäftigt.';

  @override
  String get landingMeetYourself => 'Betrachte es mit etwas mehr Abstand.';

  @override
  String get landingBody =>
      'Schreibe in deinen eigenen Worten. Dein Guide bietet eine achtsame Reflexion durch die Dimensionen an, die zu diesem Moment passen könnten. Du entscheidest, was passt – und was du mitnehmen möchtest.';

  @override
  String get tabJournal => 'Journal';

  @override
  String get tabSaved => 'Gespeichert';

  @override
  String get tabPatterns => 'Muster';

  @override
  String get tabGuide => 'Guide';

  @override
  String get tabSettings => 'Einstellungen';

  @override
  String get welcome => 'Willkommen zurück';

  @override
  String welcomeName(String name) {
    return 'Hallo, $name';
  }

  @override
  String get journalTitle => 'Wofür möchtest du heute Raum schaffen?';

  @override
  String get journalHelper =>
      'Schreibe, was präsent ist. Der Guide kann Muster, Spannungen und einen möglichen nächsten Schritt spiegeln.';

  @override
  String get journalPlaceholder =>
      'Beginne, wo du möchtest: mit einem Gefühl, einer Beobachtung, einer Frage oder einer Spannung. Es gibt keine vorgegebene Struktur…';

  @override
  String get settingsTitle => 'Einstellungen';

  @override
  String get accountFallback => 'Konto';

  @override
  String get privacyBody =>
      'Deine Einträge werden in deinem Konto gespeichert und für Reflexionen und Sicherheitsprüfungen verwendet. KI-Anbieter können Text oder Audio verarbeiten, die für von dir gewählte Funktionen nötig sind. Das Mustergedächtnis wird nur verwendet, wenn du es einschaltest.';

  @override
  String get languageTitle => 'Sprache';

  @override
  String get languageSubtitle =>
      'Steuert die App-Sprache und die Sprache neuer KI-Reflexionen.';

  @override
  String get patternMemory => 'Mustergedächtnis';

  @override
  String get patternMemorySubtitle =>
      'Lass wiederkehrende Signale mit der Zeit sichtbar werden.';

  @override
  String get gentlerHandling => 'Sanfterer Umgang';

  @override
  String get choiceHelp =>
      'Du kannst innehalten, dich ausruhen oder die Frage offenlassen. Nur was du speicherst, bleibt bei dieser Reflexion.';

  @override
  String get choiceSkip => 'Vorerst überspringen';

  @override
  String get choiceSkipped => 'Du kannst jederzeit darauf zurückkommen.';

  @override
  String get choiceAdd => 'Entscheidung hinzufügen';

  @override
  String get gentlerHandlingSubtitle =>
      'Eine kürzere Reflexion mit Raum für eine Pause und ohne Übung.';

  @override
  String get livingField => 'Lebendiges Feld';

  @override
  String get livingFieldSubtitle =>
      'Nur atmosphärische Bewegung, niemals eine Deutung deiner Gefühle.';

  @override
  String get draftSaving => 'Entwurf wird gespeichert…';

  @override
  String get draftSaved => 'Entwurf privat gespeichert';

  @override
  String get landingProblemEyebrow => 'Wenn Gedanken kreisen';

  @override
  String get landingProblemTitle =>
      'Manchmal weißt du, dass etwas wichtig ist. Du kannst nur noch nicht alles auf einmal sehen.';

  @override
  String get landingProblemBody =>
      'Vielleicht hast du es durchdacht, besprochen oder mehr als einmal im Kopf wiederholt – und weißt trotzdem nicht, wo du anfangen sollst.';

  @override
  String get landingCouncilEyebrow => 'So funktioniert es';

  @override
  String get landingCouncilTitle => 'Sieben Wege, aufmerksam hinzusehen';

  @override
  String get landingCouncilBody =>
      'Du trittst durch den Mirror ein. Der Guide kann die Dimensionen zeigen, die zu diesem Moment passen, in unterschiedlicher Anzahl und Tiefe. Jede ist eine gleichwertige Facette; Deutung und Wahl bleiben bei dir.';

  @override
  String get protectorRole => 'Wahrnehmung';

  @override
  String get protectorRoleBody => 'Was nehme ich wahr?';

  @override
  String get conditionedSelfRole => 'Geschichte';

  @override
  String get conditionedSelfRoleBody =>
      'Welche Bedeutung habe ich geschaffen? Der Beobachter kann sie ohne Anhaftung wahrnehmen.';

  @override
  String get visionaryRole => 'Angst';

  @override
  String get visionaryRoleBody => 'Was könnte ich schützen?';

  @override
  String get truthSelfRole => 'Ego';

  @override
  String get truthSelfRoleBody => 'Welche Identität könnte gerade reagieren?';

  @override
  String get geniusRole => 'Genie';

  @override
  String get geniusRoleBody =>
      'Welche höhere Möglichkeit könnte verfügbar sein?';

  @override
  String get supraconsciousRole => 'Supraconscious';

  @override
  String get supraconsciousRoleBody =>
      'Welche bewusste Wahl ist jetzt möglich?';

  @override
  String get embodimentRole => 'Verkörperung';

  @override
  String get embodimentRoleBody => 'Wie werde ich diese Wahl leben?';

  @override
  String get landingExperienceEyebrow => 'Die Praxis';

  @override
  String get landingExperienceTitle =>
      'Schreiben. Sehen. Begegnen. Wählen. Werden.';

  @override
  String get landingExperienceBody =>
      'Schreibe, was präsent ist. Behalte, was hilfreich ist, korrigiere, was nicht passt, und wähle einen kleinen nächsten Schritt – oder halte einfach inne.';

  @override
  String get landingDifferentEyebrow => 'Du bleibst im Mittelpunkt';

  @override
  String get landingDifferentTitle =>
      'Reflexion, die Raum für dein eigenes Wissen lässt.';

  @override
  String get landingDifferentBody =>
      'Eine geführte Praxis der Selbsterkundung, die mehrere Sichtweisen auf einen Moment anbietet – und eine Reflexion, die du hinterfragen, korrigieren oder beiseitelegen kannst.';

  @override
  String get landingFinalCta => 'Reflexion beginnen';

  @override
  String get landingBack => 'Start';

  @override
  String get continueLabel => 'Weiter';

  @override
  String get tabHome => 'Home';

  @override
  String get entries => 'Einträge';

  @override
  String get guideStage => 'Guide';

  @override
  String get noSavedTitle => 'Noch keine gespeicherten Reflexionen';

  @override
  String get today => 'Heute';

  @override
  String get askCouncil => 'In den Mirror eintreten';

  @override
  String get reflecting => 'Deine Reflexion wird vorbereitet…';

  @override
  String wordCount(int count) {
    return '$count Wörter';
  }

  @override
  String get nothingSavedTitle => 'Noch nichts gespeichert';

  @override
  String get savedReflectionTitle => 'Gespeicherte Reflexion';

  @override
  String get reflectionToConsider => 'Eine Reflexion zum Betrachten';

  @override
  String get reviewCarryForward => 'Prüfen und weitertragen';

  @override
  String get correctThis => 'Dies korrigieren';

  @override
  String get doesNotFit => 'Passt nicht';

  @override
  String get correctionPrompt =>
      'Wie würdest du diese Beobachtung korrigieren?';

  @override
  String get saveCorrection => 'Korrektur speichern';

  @override
  String get cancel => 'Abbrechen';

  @override
  String get memberCorrection => 'Deine Korrektur';

  @override
  String get correctionSaved => 'Deine Korrektur wurde gespeichert.';

  @override
  String get correctionError =>
      'Die Korrektur konnte nicht gespeichert werden. Versuche es erneut.';

  @override
  String get saveError =>
      'Das konnte nicht gespeichert werden. Prüfe deine Verbindung und versuche es erneut.';

  @override
  String get feedbackSaved => 'Feedback gespeichert';

  @override
  String get feedbackNeeded => 'Feedback erforderlich';

  @override
  String get gateSaved => 'Wahl gespeichert';

  @override
  String get gateOpen => 'Wahl verfügbar';

  @override
  String get helpful => 'Hilfreich';

  @override
  String get notAccurate => 'Nicht treffend';

  @override
  String get tooIntense => 'Zu intensiv';

  @override
  String get unclear => 'Unklar';

  @override
  String get unsupportedSource => 'Nicht gestützte Quelle';

  @override
  String get saving => 'Speichern...';

  @override
  String get saveFeedback => 'Feedback speichern';

  @override
  String get patternsTitle => 'Muster';

  @override
  String get patternsEmptyTitle => 'Muster entstehen mit der Zeit';

  @override
  String get yourGuide => 'Dein Guide';

  @override
  String get tone => 'Ton';

  @override
  String get intensity => 'Intensität';

  @override
  String get trait => 'Eigenschaft';

  @override
  String get retry => 'Erneut versuchen';

  @override
  String get loadError =>
      'Diese Reflexion konnte nicht geladen werden. Versuche es erneut.';

  @override
  String get guideResponse => 'Guide-Reflexion';

  @override
  String get oneGroundedStep => 'Ein Schritt zum Abwägen';

  @override
  String get sourceGrounding => 'Quellenverankerung';

  @override
  String get signOut => 'Abmelden';

  @override
  String get grounding => 'Erdung';

  @override
  String get recentReflections => 'Aktuelle Reflexionen';

  @override
  String get firstEntryBody =>
      'Deine erste Reflexion beginnt mit deinen eigenen Worten. Es gibt keine vorgegebene Struktur.';

  @override
  String get savedReflections => 'Gespeicherte Reflexionen';

  @override
  String get patternsSubtitle =>
      'Signale, keine Diagnosen. Muster erscheinen erst, wenn sie wiederkehren.';

  @override
  String get savedReflectionFallback => 'Gespeicherte Reflexion';

  @override
  String thresholdLabel(int month, int day) {
    return 'Mirror · Monat $month, Tag $day';
  }

  @override
  String get noThresholdPrompt =>
      'Für heute ist kein Mirror-Impuls veröffentlicht. Schreibe, was präsent ist, ohne eine Struktur zu erzwingen.';

  @override
  String get thresholdPurposeTheme => 'SINN';

  @override
  String get thresholdPurposeQuote =>
      'Die Seele flüstert, bevor das Schicksal spricht.';

  @override
  String get thresholdPurposeFrameOfThought =>
      'Sinn kommt selten als Befehl. Oft beginnt er als leise Einladung.';

  @override
  String get thresholdPurposeSocraticQuestion =>
      'Welche Einladung hast du ignoriert?';

  @override
  String get thresholdPurposeGiftTheme => 'SINN';

  @override
  String get thresholdPurposeGiftQuote => 'Jede Gabe trägt Verantwortung.';

  @override
  String get thresholdPurposeGiftFrameOfThought =>
      'Das Bewusstsein für eine Gabe lädt dazu ein, sie auszudrücken.';

  @override
  String get thresholdPurposeGiftSocraticQuestion =>
      'Welche Gabe nutzt du nicht vollständig?';

  @override
  String get continueWithGoogle => 'Mit Google fortfahren';

  @override
  String get continueWithApple => 'Mit Apple fortfahren';

  @override
  String get googleNoIdToken =>
      'Google hat kein Identitätstoken zurückgegeben.';

  @override
  String get appleNoIdToken => 'Apple hat kein Identitätstoken zurückgegeben.';

  @override
  String get verifyPasskeyTitle => 'Passkey bestätigen';

  @override
  String get verifyPasskeyBody =>
      'Dieses Konto verwendet einen Passkey als zusätzliche Sicherheitsprüfung. Verwende deinen YubiKey oder den Geräte-Passkey, um die Anmeldung abzuschließen.';

  @override
  String get usePasskey => 'Passkey verwenden';

  @override
  String get backToSignIn => 'Zurück zur Anmeldung';

  @override
  String get sessionStatus => 'Sitzungsstatus';

  @override
  String get noteSaved => 'Notiz gespeichert';

  @override
  String get feedbackLabel => 'Feedback';

  @override
  String get optionalFeedbackNote => 'Optionale Feedback-Notiz';

  @override
  String get embodimentPrompt =>
      'Eine kleine Veränderung, die ich heute leben kann';

  @override
  String get saveEmbodimentGate => 'Diese Wahl speichern';

  @override
  String get feedbackSavedMessage => 'Feedback gespeichert.';

  @override
  String get embodimentSavedMessage => 'Deine Wahl wurde gespeichert.';

  @override
  String get patternsEmptyBody =>
      'Wenn wiederkehrende Signale in mehreren Einträgen auftauchen, findest du sie hier.';

  @override
  String get theFiveStages => 'Die Sieben Dimensionen des Supraconscious';

  @override
  String get locked => 'Gesperrt';

  @override
  String confidencePercent(int confidence) {
    return 'Vertrauen $confidence %';
  }

  @override
  String get hide => 'Ausblenden';

  @override
  String get restore => 'Wiederherstellen';

  @override
  String get councilReflection => 'Supraconscious-Reflexion';

  @override
  String get brandName => 'Supraconscious';

  @override
  String get tagline => 'Schreiben. Klar sehen. Bewusst wählen.';

  @override
  String apiLabel(String apiBaseUrl) {
    return 'API: $apiBaseUrl';
  }

  @override
  String feedbackTypeLabel(String label) {
    return '$label';
  }
}
