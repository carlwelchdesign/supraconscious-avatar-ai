// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Modern Greek (`el`).
class AppLocalizationsEl extends AppLocalizations {
  AppLocalizationsEl([String locale = 'el']) : super(locale);

  @override
  String get urgentHelp => 'Άμεση βοήθεια';

  @override
  String get urgentGuidance =>
      'Αν εσύ ή κάποιος άλλος βρίσκεται σε άμεσο κίνδυνο, κάλεσε τώρα τον τοπικό αριθμό έκτακτης ανάγκης. Αν μπορείς, ζήτησε από κάποιο άτομο που εμπιστεύεσαι να μείνει μαζί σου. Η εφαρμογή δεν μπορεί να καλέσει βοήθεια.';

  @override
  String get discardDraft => 'Διαγραφή πρόχειρου';

  @override
  String get discardDraftPrompt =>
      'Να διαγραφεί το πρόχειρο από το ημερολόγιο και να καθαριστεί το πεδίο κειμένου;';

  @override
  String get draftStillSaved =>
      'Το αποθηκευμένο πρόχειρο παραμένει στο ημερολόγιό σου.';

  @override
  String get removeChoice => 'Διαγραφή επιλογής';

  @override
  String get removeChoicePrompt => 'Να διαγραφεί αυτή η αποθηκευμένη επιλογή;';

  @override
  String get openInBrowser =>
      'Άνοιξε αυτή τη διεύθυνση στο πρόγραμμα περιήγησης';

  @override
  String get returnToJournal => 'Επιστροφή στο ημερολόγιο';

  @override
  String get policyPrivacy => 'Απόρρητο';

  @override
  String get policyTerms => 'Όροι χρήσης';

  @override
  String get policySafety => 'Ασφάλεια';

  @override
  String get urgentSupportResources => 'Βρες επείγουσα υποστήριξη';

  @override
  String get addMoreContext =>
      'Για έναν στοχασμό γράψε τουλάχιστον 20 χαρακτήρες. Μπορείς να βρεις επείγουσα υποστήριξη ανά πάσα στιγμή.';

  @override
  String get discardFailed =>
      'Η διαγραφή απέτυχε. Δοκίμασε ξανά όταν συνδεθείς.';

  @override
  String get consentRequired =>
      'Πάρε λίγο χρόνο για να διαβάσεις και να αποδεχτείς κάθε υποχρεωτικό σημείο πριν ξεκινήσεις.';

  @override
  String get requiredLabel => 'υποχρεωτικό';

  @override
  String get optionalLabel => 'προαιρετικό';

  @override
  String get consentPrivacyTerms =>
      'Κατανοώ τι αποθηκεύεται και τι επεξεργάζεται.';

  @override
  String get consentAiProcessing =>
      'Συναινώ στην επεξεργασία από AI για στοχαστικές απαντήσεις.';

  @override
  String get consentPatternMemory =>
      'Προαιρετικά να θυμάται επαναλαμβανόμενα σήματα. Μπορώ να το απενεργοποιήσω αργότερα στις ρυθμίσεις.';

  @override
  String get consentPilotParticipation =>
      'Κατανοώ ότι αυτή είναι μια πρώιμη εμπειρία καθοδηγούμενου στοχασμού.';

  @override
  String get consentSafetyLimits =>
      'Κατανοώ ότι αυτό δεν είναι θεραπεία, διάγνωση, φροντίδα κρίσης ή παρακολούθηση έκτακτης ανάγκης.';

  @override
  String get appTitle => 'Supraconscious';

  @override
  String get startReflection => 'Ξεκίνα έναν στοχασμό';

  @override
  String get signIn => 'Σύνδεση';

  @override
  String get createAccount => 'Δημιουργία λογαριασμού';

  @override
  String get useExistingAccount => 'Έχω ήδη λογαριασμό';

  @override
  String get nameLabel => 'Όνομα';

  @override
  String get emailLabel => 'Email';

  @override
  String get passwordLabel => 'Κωδικός πρόσβασης';

  @override
  String get landingEyebrow => 'Ένας πιο ήσυχος χώρος για ειλικρινή στοχασμό';

  @override
  String get landingNotJournal => 'Έλα με ό,τι σε απασχολεί.';

  @override
  String get landingMeetYourself => 'Άφησέ του λίγο περισσότερο χώρο.';

  @override
  String get landingBody =>
      'Γράψε με δικά σου λόγια. Ο Οδηγός προσφέρει έναν προσεκτικό στοχασμό μέσα από τις διαστάσεις που μπορεί να ταιριάζουν στη στιγμή. Εσύ αποφασίζεις τι ταιριάζει και τι θέλεις να κρατήσεις.';

  @override
  String get tabJournal => 'Ημερολόγιο';

  @override
  String get tabSaved => 'Αποθηκευμένα';

  @override
  String get tabPatterns => 'Μοτίβα';

  @override
  String get tabGuide => 'Οδηγός';

  @override
  String get tabSettings => 'Ρυθμίσεις';

  @override
  String get welcome => 'Καλώς ήρθες ξανά';

  @override
  String welcomeName(String name) {
    return 'Γεια σου, $name';
  }

  @override
  String get journalTitle => 'Σε τι θα ήθελες να δώσεις χώρο σήμερα;';

  @override
  String get journalHelper =>
      'Γράψε ό,τι είναι παρόν. Ο Οδηγός μπορεί να αντανακλάσει μοτίβα, εντάσεις και ένα πιθανό επόμενο βήμα.';

  @override
  String get journalPlaceholder =>
      'Ξεκίνα από όπου θέλεις: ένα συναίσθημα, μια παρατήρηση, μια ερώτηση ή μια ένταση. Δεν χρειάζεται συγκεκριμένη δομή…';

  @override
  String get settingsTitle => 'Ρυθμίσεις';

  @override
  String get accountFallback => 'Λογαριασμός';

  @override
  String get privacyBody =>
      'Οι καταχωρίσεις σου αποθηκεύονται στον λογαριασμό σου και χρησιμοποιούνται για στοχασμούς και ελέγχους ασφαλείας. Οι πάροχοι ΤΝ ενδέχεται να επεξεργάζονται το κείμενο ή τον ήχο που χρειάζονται οι λειτουργίες που επιλέγεις. Η μνήμη μοτίβων αποθηκεύει επαναλαμβανόμενα σήματα μόνο όταν είναι ενεργοποιημένη.';

  @override
  String get languageTitle => 'Γλώσσα';

  @override
  String get languageSubtitle =>
      'Ελέγχει τη γλώσσα της εφαρμογής και τη γλώσσα για νέες αντανακλάσεις AI.';

  @override
  String get patternMemory => 'Μνήμη μοτίβων';

  @override
  String get patternMemorySubtitle =>
      'Επίτρεψε σε επαναλαμβανόμενα σήματα να εμφανίζονται με τον χρόνο.';

  @override
  String get gentlerHandling => 'Πιο ήπια προσέγγιση';

  @override
  String get choiceHelp =>
      'Μπορείς να κάνεις παύση, να ξεκουραστείς ή να το αφήσεις ανοιχτό. Μόνο ό,τι αποθηκεύσεις θα μείνει με αυτόν τον στοχασμό.';

  @override
  String get choiceSkip => 'Παράλειψη για τώρα';

  @override
  String get choiceSkipped => 'Μπορείς να επιστρέψεις όποτε θέλεις.';

  @override
  String get choiceAdd => 'Προσθήκη επιλογής';

  @override
  String get gentlerHandlingSubtitle =>
      'Πιο σύντομος στοχασμός με χώρο για παύση και χωρίς άσκηση.';

  @override
  String get livingField => 'Ζωντανό πεδίο';

  @override
  String get livingFieldSubtitle =>
      'Μόνο ατμοσφαιρική κίνηση, ποτέ ανάγνωση συναισθημάτων.';

  @override
  String get draftSaving => 'Αποθήκευση πρόχειρου…';

  @override
  String get draftSaved => 'Το πρόχειρο αποθηκεύτηκε ιδιωτικά';

  @override
  String get landingProblemEyebrow => 'Όταν οι σκέψεις γυρίζουν ξανά και ξανά';

  @override
  String get landingProblemTitle =>
      'Μερικές φορές ξέρεις ότι κάτι έχει σημασία. Απλώς δεν μπορείς να το δεις όλο μονομιάς.';

  @override
  String get landingProblemBody =>
      'Μπορεί να το έχεις σκεφτεί, συζητήσει ή ξαναφέρει στο μυαλό σου πολλές φορές και ακόμη να μην ξέρεις από πού να αρχίσεις.';

  @override
  String get landingCouncilEyebrow => 'Πώς λειτουργεί';

  @override
  String get landingCouncilTitle => 'Επτά τρόποι να κοιτάξεις με προσοχή';

  @override
  String get landingCouncilBody =>
      'Μπαίνεις μέσω του Mirror. Ο Οδηγός μπορεί να αναδείξει τις διαστάσεις που ταιριάζουν στη στιγμή, σε διαφορετικό αριθμό και βάθος. Καθεμία είναι εξίσου έγκυρη όψη· η ερμηνεία και η επιλογή μένουν σε εσένα.';

  @override
  String get protectorRole => 'Αντίληψη';

  @override
  String get protectorRoleBody => 'Τι παρατηρώ;';

  @override
  String get conditionedSelfRole => 'Ιστορία';

  @override
  String get conditionedSelfRoleBody =>
      'Τι νόημα έχω δημιουργήσει; Ο Παρατηρητής μπορεί να το δει χωρίς προσκόλληση.';

  @override
  String get visionaryRole => 'Φόβος';

  @override
  String get visionaryRoleBody => 'Τι μπορεί να προστατεύω;';

  @override
  String get truthSelfRole => 'Εγώ';

  @override
  String get truthSelfRoleBody => 'Ποια ταυτότητα μπορεί να ανταποκρίνεται;';

  @override
  String get geniusRole => 'Ιδιοφυΐα';

  @override
  String get geniusRoleBody =>
      'Ποια ανώτερη δυνατότητα μπορεί να είναι διαθέσιμη;';

  @override
  String get supraconsciousRole => 'Supraconscious';

  @override
  String get supraconsciousRoleBody =>
      'Ποια συνειδητή επιλογή είναι τώρα δυνατή;';

  @override
  String get embodimentRole => 'Ενσώματη Πράξη';

  @override
  String get embodimentRoleBody => 'Πώς θα ζήσω αυτή την επιλογή;';

  @override
  String get landingExperienceEyebrow => 'Η πρακτική';

  @override
  String get landingExperienceTitle =>
      'Γράψε. Δες. Αντιμετώπισε. Διάλεξε. Γίνε.';

  @override
  String get landingExperienceBody =>
      'Γράψε ό,τι είναι παρόν. Κράτησε ό,τι σε βοηθά, διόρθωσε ό,τι δεν ταιριάζει και διάλεξε ένα μικρό επόμενο βήμα, ή απλώς κάνε μια παύση.';

  @override
  String get landingDifferentEyebrow => 'Εσύ παραμένεις στο κέντρο';

  @override
  String get landingDifferentTitle =>
      'Ένας στοχασμός που αφήνει χώρο σε όσα γνωρίζεις εσύ.';

  @override
  String get landingDifferentBody =>
      'Μια καθοδηγούμενη πρακτική αυτοδιερεύνησης που προσφέρει πολλούς τρόπους να δεις την ίδια στιγμή και έναν στοχασμό που μπορείς να αμφισβητήσεις, να διορθώσεις ή να αφήσεις στην άκρη.';

  @override
  String get landingFinalCta => 'Ξεκίνα έναν στοχασμό';

  @override
  String get landingBack => 'Αρχική';

  @override
  String get continueLabel => 'Συνέχεια';

  @override
  String get tabHome => 'Αρχική';

  @override
  String get entries => 'Εγγραφές';

  @override
  String get guideStage => 'Οδηγός';

  @override
  String get noSavedTitle => 'Δεν υπάρχουν αποθηκευμένοι στοχασμοί ακόμα';

  @override
  String get today => 'Σήμερα';

  @override
  String get askCouncil => 'Μπες στο Mirror';

  @override
  String get reflecting => 'Ο στοχασμός σου ετοιμάζεται…';

  @override
  String wordCount(int count) {
    return '$count λέξεις';
  }

  @override
  String get nothingSavedTitle => 'Δεν έχει αποθηκευτεί τίποτα ακόμα';

  @override
  String get savedReflectionTitle => 'Αποθηκευμένος στοχασμός';

  @override
  String get reflectionToConsider => 'Ένας στοχασμός για να εξετάσεις';

  @override
  String get reviewCarryForward => 'Επανεξέταση και συνέχεια';

  @override
  String get correctThis => 'Διόρθωσέ το';

  @override
  String get doesNotFit => 'Δεν ταιριάζει';

  @override
  String get correctionPrompt => 'Πώς θα διόρθωνες αυτή την παρατήρηση;';

  @override
  String get saveCorrection => 'Αποθήκευση διόρθωσης';

  @override
  String get cancel => 'Ακύρωση';

  @override
  String get memberCorrection => 'Η διόρθωσή σου';

  @override
  String get correctionSaved => 'Η διόρθωσή σου αποθηκεύτηκε.';

  @override
  String get correctionError => 'Η διόρθωση δεν αποθηκεύτηκε. Δοκίμασε ξανά.';

  @override
  String get saveError =>
      'Δεν ήταν δυνατή η αποθήκευση. Έλεγξε τη σύνδεσή σου και δοκίμασε ξανά.';

  @override
  String get feedbackSaved => 'Σχόλια αποθηκεύτηκαν';

  @override
  String get feedbackNeeded => 'Χρειάζονται σχόλια';

  @override
  String get gateSaved => 'Η επιλογή αποθηκεύτηκε';

  @override
  String get gateOpen => 'Η επιλογή είναι διαθέσιμη';

  @override
  String get helpful => 'Χρήσιμο';

  @override
  String get notAccurate => 'Όχι ακριβές';

  @override
  String get tooIntense => 'Πολύ έντονο';

  @override
  String get unclear => 'Ασαφές';

  @override
  String get unsupportedSource => 'Αστήρικτη πηγή';

  @override
  String get saving => 'Αποθήκευση...';

  @override
  String get saveFeedback => 'Αποθήκευση σχολίων';

  @override
  String get patternsTitle => 'Μοτίβα';

  @override
  String get patternsEmptyTitle => 'Τα μοτίβα αναδύονται με τον χρόνο';

  @override
  String get yourGuide => 'Ο οδηγός σου';

  @override
  String get tone => 'Τόνος';

  @override
  String get intensity => 'Ένταση';

  @override
  String get trait => 'Χαρακτηριστικό';

  @override
  String get retry => 'Δοκιμή ξανά';

  @override
  String get loadError =>
      'Δεν ήταν δυνατή η φόρτωση αυτού του στοχασμού. Δοκίμασε ξανά.';

  @override
  String get guideResponse => 'Στοχασμός του Οδηγού';

  @override
  String get oneGroundedStep => 'Ένα βήμα για να εξετάσεις';

  @override
  String get sourceGrounding => 'Γείωση πηγών';

  @override
  String get signOut => 'Αποσύνδεση';

  @override
  String get grounding => 'Γείωση';

  @override
  String get recentReflections => 'Πρόσφατοι στοχασμοί';

  @override
  String get firstEntryBody =>
      'Ο πρώτος σου στοχασμός αρχίζει με τα δικά σου λόγια. Δεν χρειάζεται συγκεκριμένη δομή.';

  @override
  String get savedReflections => 'Αποθηκευμένοι στοχασμοί';

  @override
  String get patternsSubtitle =>
      'Σήματα, όχι διαγνώσεις. Τα μοτίβα εμφανίζονται μόνο όταν επαναλαμβάνονται.';

  @override
  String get savedReflectionFallback => 'Αποθηκευμένος στοχασμός';

  @override
  String thresholdLabel(int month, int day) {
    return 'Mirror · Μήνας $month, Ημέρα $day';
  }

  @override
  String get noThresholdPrompt =>
      'Δεν έχει δημοσιευτεί prompt Mirror για σήμερα. Γράψε ό,τι είναι παρόν χωρίς να πιέζεις για δομή.';

  @override
  String get thresholdPurposeTheme => 'ΣΚΟΠΟΣ';

  @override
  String get thresholdPurposeQuote =>
      'Η ψυχή ψιθυρίζει πριν μιλήσει το πεπρωμένο.';

  @override
  String get thresholdPurposeFrameOfThought =>
      'Ο σκοπός σπάνια έρχεται ως εντολή. Συχνά αρχίζει ως μια ήσυχη πρόσκληση.';

  @override
  String get thresholdPurposeSocraticQuestion => 'Ποια πρόσκληση αγνοείς;';

  @override
  String get thresholdPurposeGiftTheme => 'ΣΚΟΠΟΣ';

  @override
  String get thresholdPurposeGiftQuote => 'Κάθε χάρισμα φέρει ευθύνη.';

  @override
  String get thresholdPurposeGiftFrameOfThought =>
      'Η επίγνωση ενός χαρίσματος προσκαλεί την έκφρασή του.';

  @override
  String get thresholdPurposeGiftSocraticQuestion =>
      'Ποιο χάρισμα δεν χρησιμοποιείς πλήρως;';

  @override
  String get continueWithGoogle => 'Συνέχεια με Google';

  @override
  String get continueWithApple => 'Συνέχεια με Apple';

  @override
  String get googleNoIdToken => 'Η Google δεν επέστρεψε διακριτικό ταυτότητας.';

  @override
  String get appleNoIdToken => 'Η Apple δεν επέστρεψε διακριτικό ταυτότητας.';

  @override
  String get verifyPasskeyTitle => 'Επαλήθευση κλειδιού πρόσβασης';

  @override
  String get verifyPasskeyBody =>
      'Αυτός ο λογαριασμός χρησιμοποιεί κλειδί πρόσβασης ως πρόσθετο έλεγχο ασφαλείας. Χρησιμοποίησε το YubiKey ή το κλειδί πρόσβασης της συσκευής σου για να ολοκληρώσεις τη σύνδεση.';

  @override
  String get usePasskey => 'Χρήση κλειδιού πρόσβασης';

  @override
  String get backToSignIn => 'Επιστροφή στη σύνδεση';

  @override
  String get sessionStatus => 'Κατάσταση συνεδρίας';

  @override
  String get noteSaved => 'σημείωση αποθηκεύτηκε';

  @override
  String get feedbackLabel => 'Σχόλια';

  @override
  String get optionalFeedbackNote => 'Προαιρετική σημείωση σχολίων';

  @override
  String get embodimentPrompt =>
      'Μία μικρή μετατόπιση που μπορώ να ζήσω σήμερα';

  @override
  String get saveEmbodimentGate => 'Αποθήκευση αυτής της επιλογής';

  @override
  String get feedbackSavedMessage => 'Τα σχόλια αποθηκεύτηκαν.';

  @override
  String get embodimentSavedMessage => 'Η επιλογή σου αποθηκεύτηκε.';

  @override
  String get patternsEmptyBody =>
      'Όταν σήματα επανέρχονται σε πολλές καταχωρήσεις, θα τα βρίσκεις εδώ.';

  @override
  String get theFiveStages => 'Οι Επτά Διαστάσεις του Supraconscious';

  @override
  String get locked => 'Κλειδωμένο';

  @override
  String confidencePercent(int confidence) {
    return 'Βεβαιότητα $confidence%';
  }

  @override
  String get hide => 'Απόκρυψη';

  @override
  String get restore => 'Επαναφορά';

  @override
  String get councilReflection => 'Supraconscious αντανάκλαση';

  @override
  String get brandName => 'Supraconscious';

  @override
  String get tagline => 'Γράψε. Δες καθαρά. Επίλεξε συνειδητά.';

  @override
  String apiLabel(String apiBaseUrl) {
    return 'API: $apiBaseUrl';
  }

  @override
  String feedbackTypeLabel(String label) {
    return '$label';
  }
}
