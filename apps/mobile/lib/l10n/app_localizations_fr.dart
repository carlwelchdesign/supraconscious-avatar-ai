// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for French (`fr`).
class AppLocalizationsFr extends AppLocalizations {
  AppLocalizationsFr([String locale = 'fr']) : super(locale);

  @override
  String get urgentHelp => 'Aide urgente';

  @override
  String get urgentGuidance =>
      'Si vous ou quelqu’un d’autre êtes en danger immédiat, appelez tout de suite les services d’urgence locaux. Si possible, demandez à une personne de confiance de rester avec vous. Cette application ne peut pas appeler à l’aide.';

  @override
  String get discardDraft => 'Supprimer le brouillon';

  @override
  String get discardDraftPrompt =>
      'Supprimer ce brouillon du journal et effacer le texte de l’éditeur ?';

  @override
  String get draftStillSaved =>
      'Le brouillon enregistré reste dans votre journal.';

  @override
  String get removeChoice => 'Supprimer le choix';

  @override
  String get removeChoicePrompt => 'Supprimer ce choix enregistré ?';

  @override
  String get openInBrowser => 'Ouvrez cette adresse dans votre navigateur';

  @override
  String get returnToJournal => 'Revenir au journal';

  @override
  String get policyPrivacy => 'Confidentialité';

  @override
  String get policyTerms => 'Conditions d’utilisation';

  @override
  String get policySafety => 'Sécurité';

  @override
  String get urgentSupportResources => 'Trouver une aide urgente';

  @override
  String get addMoreContext =>
      'Pour une réflexion, écrivez au moins 20 caractères. L’aide urgente reste accessible à tout moment.';

  @override
  String get discardFailed =>
      'Impossible de supprimer le brouillon. Réessayez une fois en ligne.';

  @override
  String get consentRequired =>
      'Prends un moment pour examiner et accepter chaque élément requis avant de commencer.';

  @override
  String get requiredLabel => 'obligatoire';

  @override
  String get optionalLabel => 'facultatif';

  @override
  String get consentPrivacyTerms => 'Je comprends ce qui est stocké et traité.';

  @override
  String get consentAiProcessing =>
      'Je consens au traitement par IA pour les réponses réflexives.';

  @override
  String get consentPatternMemory =>
      'Mémoriser éventuellement les signaux récurrents. Je peux le désactiver plus tard dans les réglages.';

  @override
  String get consentPilotParticipation =>
      'Je comprends qu’il s’agit d’une première expérience de réflexion guidée.';

  @override
  String get consentSafetyLimits =>
      'Je comprends que ce n’est ni une thérapie, ni un diagnostic, ni une prise en charge de crise, ni une surveillance d’urgence.';

  @override
  String get appTitle => 'Supraconscious';

  @override
  String get startReflection => 'Commencer une réflexion';

  @override
  String get signIn => 'Se connecter';

  @override
  String get createAccount => 'Créer un compte';

  @override
  String get useExistingAccount => 'J’ai déjà un compte';

  @override
  String get nameLabel => 'Nom';

  @override
  String get emailLabel => 'E-mail';

  @override
  String get passwordLabel => 'Mot de passe';

  @override
  String get landingEyebrow =>
      'Un espace plus calme pour une réflexion sincère';

  @override
  String get landingNotJournal => 'Apporte ce qui t’occupe l’esprit.';

  @override
  String get landingMeetYourself => 'Regarde-le avec un peu plus de recul.';

  @override
  String get landingBody =>
      'Écris avec tes propres mots. Le Guide propose une réflexion attentive à travers les dimensions qui pourraient correspondre à ce moment. Tu décides de ce qui correspond à ton expérience et de ce que tu veux garder.';

  @override
  String get tabJournal => 'Journal';

  @override
  String get tabSaved => 'Enregistrées';

  @override
  String get tabPatterns => 'Schémas';

  @override
  String get tabGuide => 'Guide';

  @override
  String get tabSettings => 'Réglages';

  @override
  String get welcome => 'Bon retour';

  @override
  String welcomeName(String name) {
    return 'Bonjour, $name';
  }

  @override
  String get journalTitle =>
      'À quoi aimerais-tu faire de la place aujourd’hui ?';

  @override
  String get journalHelper =>
      'Écris ce qui est présent. Le Guide peut refléter des schémas, des tensions et une prochaine étape possible.';

  @override
  String get journalPlaceholder =>
      'Commence où tu veux : une émotion, une observation, une question ou une tension. Aucune structure n’est imposée…';

  @override
  String get settingsTitle => 'Réglages';

  @override
  String get accountFallback => 'Compte';

  @override
  String get privacyBody =>
      'Your entries are stored with your account and used for reflections and safety checks. AI providers may process text or audio needed for features you choose. Pattern memory stores recurring signals only when enabled.';

  @override
  String get languageTitle => 'Langue';

  @override
  String get languageSubtitle =>
      'Contrôle la langue de l\'app et celle utilisée pour les nouvelles réflexions IA.';

  @override
  String get patternMemory => 'Mémoire des schémas';

  @override
  String get patternMemorySubtitle =>
      'Autoriser les signaux récurrents à apparaître avec le temps.';

  @override
  String get gentlerHandling => 'Approche plus douce';

  @override
  String get choiceHelp =>
      'Vous pouvez faire une pause, vous reposer ou laisser la question ouverte. Seul ce que vous enregistrez reste lié à cette réflexion.';

  @override
  String get choiceSkip => 'Passer pour le moment';

  @override
  String get choiceSkipped => 'Vous pouvez y revenir à tout moment.';

  @override
  String get choiceAdd => 'Ajouter un choix';

  @override
  String get gentlerHandlingSubtitle =>
      'Une réflexion plus courte qui laisse place à une pause, sans exercice.';

  @override
  String get livingField => 'Champ vivant';

  @override
  String get livingFieldSubtitle =>
      'Un mouvement ambiant uniquement, jamais une lecture des émotions.';

  @override
  String get draftSaving => 'Enregistrement du brouillon…';

  @override
  String get draftSaved => 'Brouillon enregistré en privé';

  @override
  String get landingProblemEyebrow => 'Quand les pensées tournent en boucle';

  @override
  String get landingProblemTitle =>
      'Parfois, tu sais que quelque chose compte. Tu ne peux simplement pas tout voir d’un seul regard.';

  @override
  String get landingProblemBody =>
      'Tu y as peut-être réfléchi, tu en as parlé ou tu l’as repassé plusieurs fois dans ta tête, sans savoir pour autant par où commencer.';

  @override
  String get landingCouncilEyebrow => 'Fonctionnement';

  @override
  String get landingCouncilTitle => 'Sept façons de regarder avec attention';

  @override
  String get landingCouncilBody =>
      'Tu entres par le Mirror. Le Guide peut faire émerger les dimensions adaptées à ce moment, en nombre et en profondeur variables. Chacune est une facette également valable ; l’interprétation et le choix restent entre tes mains.';

  @override
  String get protectorRole => 'Perception';

  @override
  String get protectorRoleBody => 'Qu’est-ce que je remarque ?';

  @override
  String get conditionedSelfRole => 'Histoire';

  @override
  String get conditionedSelfRoleBody =>
      'Quel sens ai-je créé ? L’Observateur peut le remarquer sans attachement.';

  @override
  String get visionaryRole => 'Peur';

  @override
  String get visionaryRoleBody =>
      'Qu’est-ce que je cherche peut-être à protéger ?';

  @override
  String get truthSelfRole => 'Ego';

  @override
  String get truthSelfRoleBody =>
      'Quelle identité pourrait être en train de répondre ?';

  @override
  String get geniusRole => 'Génie';

  @override
  String get geniusRoleBody =>
      'Quelle possibilité supérieure pourrait être disponible ?';

  @override
  String get supraconsciousRole => 'Supraconscious';

  @override
  String get supraconsciousRoleBody =>
      'Quel choix conscient est maintenant possible ?';

  @override
  String get embodimentRole => 'Incarnation';

  @override
  String get embodimentRoleBody => 'Comment vais-je vivre ce choix ?';

  @override
  String get landingExperienceEyebrow => 'La pratique';

  @override
  String get landingExperienceTitle => 'Write. See. Face. Choose. Become.';

  @override
  String get landingExperienceBody =>
      'Écris ce qui est présent. Garde ce qui t’aide, corrige ce qui ne correspond pas et choisis une petite étape suivante, ou fais simplement une pause.';

  @override
  String get landingDifferentEyebrow => 'Tu restes au centre';

  @override
  String get landingDifferentTitle =>
      'Une réflexion qui laisse de la place à ce que tu sais déjà.';

  @override
  String get landingDifferentBody =>
      'Une pratique guidée d’exploration de soi qui propose plusieurs façons de regarder un même moment, ainsi qu’une réflexion que tu peux questionner, corriger ou laisser de côté.';

  @override
  String get landingFinalCta => 'Commencer une réflexion';

  @override
  String get landingBack => 'Accueil';

  @override
  String get continueLabel => 'Continuer';

  @override
  String get tabHome => 'Accueil';

  @override
  String get entries => 'Entrées';

  @override
  String get guideStage => 'Guide';

  @override
  String get noSavedTitle => 'Aucune réflexion enregistrée pour le moment';

  @override
  String get today => 'Aujourd’hui';

  @override
  String get askCouncil => 'Entrer dans le Mirror';

  @override
  String get reflecting => 'Préparation de ta réflexion…';

  @override
  String wordCount(int count) {
    return '$count mots';
  }

  @override
  String get nothingSavedTitle => 'Rien d’enregistré pour le moment';

  @override
  String get savedReflectionTitle => 'Réflexion enregistrée';

  @override
  String get reflectionToConsider => 'Une réflexion à considérer';

  @override
  String get reviewCarryForward => 'Relire et poursuivre';

  @override
  String get correctThis => 'Corriger ceci';

  @override
  String get doesNotFit => 'Ne correspond pas';

  @override
  String get correctionPrompt => 'Comment corrigerais-tu cette observation ?';

  @override
  String get saveCorrection => 'Enregistrer la correction';

  @override
  String get cancel => 'Annuler';

  @override
  String get memberCorrection => 'Ta correction';

  @override
  String get correctionSaved => 'Ta correction a été enregistrée.';

  @override
  String get correctionError =>
      'Cette correction n’a pas pu être enregistrée. Réessaie.';

  @override
  String get saveError =>
      'L’enregistrement a échoué. Vérifie ta connexion et réessaie.';

  @override
  String get feedbackSaved => 'Commentaires enregistrés';

  @override
  String get feedbackNeeded => 'Commentaires nécessaires';

  @override
  String get gateSaved => 'Choix enregistré';

  @override
  String get gateOpen => 'Choix disponible';

  @override
  String get helpful => 'Utile';

  @override
  String get notAccurate => 'Pas exact';

  @override
  String get tooIntense => 'Trop intense';

  @override
  String get unclear => 'Pas clair';

  @override
  String get unsupportedSource => 'Source non étayée';

  @override
  String get saving => 'Enregistrement...';

  @override
  String get saveFeedback => 'Enregistrer les commentaires';

  @override
  String get patternsTitle => 'Motifs';

  @override
  String get patternsEmptyTitle => 'Les motifs émergent avec le temps';

  @override
  String get yourGuide => 'Ton guide';

  @override
  String get tone => 'Ton';

  @override
  String get intensity => 'Intensité';

  @override
  String get trait => 'Trait';

  @override
  String get retry => 'Réessayer';

  @override
  String get loadError => 'Cette réflexion n’a pas pu être chargée. Réessaie.';

  @override
  String get guideResponse => 'Réflexion du Guide';

  @override
  String get oneGroundedStep => 'Une étape à considérer';

  @override
  String get sourceGrounding => 'Ancrage des sources';

  @override
  String get signOut => 'Se déconnecter';

  @override
  String get grounding => 'Ancrage';

  @override
  String get recentReflections => 'Réflexions récentes';

  @override
  String get firstEntryBody =>
      'Ta première réflexion commence avec tes propres mots. Aucune structure n’est imposée.';

  @override
  String get savedReflections => 'Réflexions enregistrées';

  @override
  String get patternsSubtitle =>
      'Des signaux, pas des diagnostics. Les motifs apparaissent seulement lorsqu’ils reviennent.';

  @override
  String get savedReflectionFallback => 'Réflexion enregistrée';

  @override
  String thresholdLabel(int month, int day) {
    return 'Mirror · Mois $month, jour $day';
  }

  @override
  String get noThresholdPrompt =>
      'Aucun prompt Mirror n’est publié pour aujourd’hui. Écris ce qui est présent sans forcer de structure.';

  @override
  String get thresholdPurposeTheme => 'BUT';

  @override
  String get thresholdPurposeQuote =>
      'L’âme murmure avant que le destin ne parle.';

  @override
  String get thresholdPurposeFrameOfThought =>
      'Le but arrive rarement comme un ordre. Il commence souvent comme une invitation silencieuse.';

  @override
  String get thresholdPurposeSocraticQuestion =>
      'Quelle invitation as-tu ignorée ?';

  @override
  String get thresholdPurposeGiftTheme => 'BUT';

  @override
  String get thresholdPurposeGiftQuote =>
      'Chaque don porte une responsabilité.';

  @override
  String get thresholdPurposeGiftFrameOfThought =>
      'Prendre conscience d’un don invite à l’exprimer.';

  @override
  String get thresholdPurposeGiftSocraticQuestion =>
      'Quel don n’utilises-tu pas pleinement ?';

  @override
  String get continueWithGoogle => 'Continuer avec Google';

  @override
  String get continueWithApple => 'Continuer avec Apple';

  @override
  String get googleNoIdToken => 'Google n’a pas renvoyé de jeton d’identité.';

  @override
  String get appleNoIdToken => 'Apple n’a pas renvoyé de jeton d’identité.';

  @override
  String get verifyPasskeyTitle => 'Vérifier votre clé d’accès';

  @override
  String get verifyPasskeyBody =>
      'Ce compte utilise une clé d’accès comme contrôle de sécurité supplémentaire. Utilise ta YubiKey ou la clé d’accès de ton appareil pour terminer la connexion.';

  @override
  String get usePasskey => 'Utiliser la clé d’accès';

  @override
  String get backToSignIn => 'Retour à la connexion';

  @override
  String get sessionStatus => 'État de la session';

  @override
  String get noteSaved => 'note enregistrée';

  @override
  String get feedbackLabel => 'Retour';

  @override
  String get optionalFeedbackNote => 'Note de retour facultative';

  @override
  String get embodimentPrompt =>
      'Un petit changement que je peux vivre aujourd’hui';

  @override
  String get saveEmbodimentGate => 'Enregistrer ce choix';

  @override
  String get feedbackSavedMessage => 'Retour enregistré.';

  @override
  String get embodimentSavedMessage => 'Ton choix a été enregistré.';

  @override
  String get patternsEmptyBody =>
      'Lorsque des signaux reviennent dans plusieurs entrées, tu les trouveras ici.';

  @override
  String get theFiveStages => 'Les Sept Dimensions du Supraconscious';

  @override
  String get locked => 'Verrouillé';

  @override
  String confidencePercent(int confidence) {
    return 'Confiance $confidence %';
  }

  @override
  String get hide => 'Masquer';

  @override
  String get restore => 'Restaurer';

  @override
  String get councilReflection => 'Réflexion Supraconscious';

  @override
  String get brandName => 'Supraconscious';

  @override
  String get tagline => 'Écrivez. Voyez clairement. Choisissez consciemment.';

  @override
  String apiLabel(String apiBaseUrl) {
    return 'API : $apiBaseUrl';
  }

  @override
  String feedbackTypeLabel(String label) {
    return '$label';
  }
}
