// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Spanish Castilian (`es`).
class AppLocalizationsEs extends AppLocalizations {
  AppLocalizationsEs([String locale = 'es']) : super(locale);

  @override
  String get urgentHelp => 'Ayuda urgente';

  @override
  String get urgentGuidance =>
      'Si tú u otra persona están en peligro inmediato, llama ahora al número local de emergencias. Si puedes, pide a alguien de confianza que se quede contigo. Esta aplicación no puede pedir ayuda por ti.';

  @override
  String get discardDraft => 'Descartar borrador';

  @override
  String get discardDraftPrompt =>
      '¿Eliminar este borrador de tu diario y borrar el texto del editor?';

  @override
  String get draftStillSaved => 'El borrador guardado sigue en tu diario.';

  @override
  String get removeChoice => 'Eliminar elección';

  @override
  String get removeChoicePrompt => '¿Eliminar esta elección guardada?';

  @override
  String get openInBrowser => 'Abre esta dirección en tu navegador';

  @override
  String get returnToJournal => 'Volver al diario';

  @override
  String get policyPrivacy => 'Privacidad';

  @override
  String get policyTerms => 'Términos';

  @override
  String get policySafety => 'Seguridad';

  @override
  String get urgentSupportResources => 'Encontrar recursos de ayuda urgente';

  @override
  String get addMoreContext =>
      'Para una reflexión, escribe al menos 20 caracteres. Puedes acceder a la ayuda urgente en cualquier momento.';

  @override
  String get discardFailed =>
      'No se pudo descartar el borrador. Vuelve a intentarlo cuando tengas conexión.';

  @override
  String get consentRequired =>
      'Acepta cada consentimiento obligatorio antes de comenzar.';

  @override
  String get requiredLabel => 'obligatorio';

  @override
  String get optionalLabel => 'opcional';

  @override
  String get consentPrivacyTerms => 'Entiendo qué se almacena y procesa.';

  @override
  String get consentAiProcessing =>
      'Acepto el procesamiento de IA para respuestas reflexivas.';

  @override
  String get consentPatternMemory =>
      'Opcionalmente recordar señales recurrentes. Puedo desactivarlo más tarde en ajustes.';

  @override
  String get consentPilotParticipation =>
      'Entiendo que esta es una experiencia temprana de reflexión guiada.';

  @override
  String get consentSafetyLimits =>
      'Entiendo que esto no es terapia, diagnóstico, atención de crisis ni monitoreo de emergencia.';

  @override
  String get appTitle => 'Supraconscious';

  @override
  String get startReflection => 'Comenzar una reflexión';

  @override
  String get signIn => 'Iniciar sesión';

  @override
  String get createAccount => 'Crear cuenta';

  @override
  String get useExistingAccount => 'Ya tengo una cuenta';

  @override
  String get nameLabel => 'Nombre';

  @override
  String get emailLabel => 'Correo electrónico';

  @override
  String get passwordLabel => 'Contraseña';

  @override
  String get landingEyebrow =>
      'Un espacio más tranquilo para una reflexión honesta';

  @override
  String get landingNotJournal => 'Trae eso que te ronda por la mente.';

  @override
  String get landingMeetYourself => 'Míralo con un poco más de espacio.';

  @override
  String get landingBody =>
      'Escribe con tus propias palabras. Tu Guía ofrece una reflexión atenta a través de las dimensiones que puedan encajar con este momento. Tú decides qué encaja y qué quieres llevar contigo.';

  @override
  String get tabJournal => 'Diario';

  @override
  String get tabSaved => 'Guardado';

  @override
  String get tabPatterns => 'Patrones';

  @override
  String get tabGuide => 'Guía';

  @override
  String get tabSettings => 'Ajustes';

  @override
  String get welcome => 'Hola de nuevo';

  @override
  String welcomeName(String name) {
    return 'Hola, $name';
  }

  @override
  String get journalTitle => '¿A qué te gustaría dar espacio hoy?';

  @override
  String get journalHelper =>
      'Escribe lo que esté presente. La Guía puede reflejar patrones, tensiones y un posible paso siguiente.';

  @override
  String get journalPlaceholder =>
      'Empieza por donde quieras: una emoción, una observación, una pregunta o una tensión. No hace falta seguir una estructura…';

  @override
  String get settingsTitle => 'Ajustes';

  @override
  String get accountFallback => 'Cuenta';

  @override
  String get privacyBody =>
      'Tus entradas se guardan en tu cuenta y se usan para crear reflexiones y realizar comprobaciones de seguridad. Los proveedores de IA pueden procesar el texto o el audio necesarios para las funciones que elijas. La memoria de patrones solo se usa cuando la activas.';

  @override
  String get languageTitle => 'Idioma';

  @override
  String get languageSubtitle =>
      'Controla el idioma de la app y el idioma usado para nuevas reflexiones de IA.';

  @override
  String get patternMemory => 'Memoria de patrones';

  @override
  String get patternMemorySubtitle =>
      'Permite que las señales recurrentes aparezcan con el tiempo.';

  @override
  String get gentlerHandling => 'Trato más suave';

  @override
  String get choiceHelp =>
      'Puedes hacer una pausa, descansar o dejarlo abierto. Solo se conserva lo que guardes con esta reflexión.';

  @override
  String get choiceSkip => 'Omitir por ahora';

  @override
  String get choiceSkipped => 'Puedes volver cuando quieras.';

  @override
  String get choiceAdd => 'Añadir una elección';

  @override
  String get gentlerHandlingSubtitle =>
      'Una reflexión más breve, con espacio para hacer una pausa y sin ejercicio.';

  @override
  String get livingField => 'Campo vivo';

  @override
  String get livingFieldSubtitle =>
      'Solo movimiento ambiental; nunca interpreta tus emociones.';

  @override
  String get draftSaving => 'Guardando borrador…';

  @override
  String get draftSaved => 'Borrador guardado de forma privada';

  @override
  String get landingProblemEyebrow => 'Cuando los pensamientos dan vueltas';

  @override
  String get landingProblemTitle =>
      'A veces sabes que algo importa. Simplemente no puedes verlo todo de una vez.';

  @override
  String get landingProblemBody =>
      'Puede que lo hayas pensado, hablado o repasado más de una vez y aun así no sepas por dónde empezar.';

  @override
  String get landingCouncilEyebrow => 'Cómo funciona';

  @override
  String get landingCouncilTitle => 'Siete maneras de mirar con atención';

  @override
  String get landingCouncilBody =>
      'Entras por el Mirror. La Guía puede mostrar las dimensiones que encajan con este momento, en distinta cantidad y profundidad. Cada una es una faceta igualmente válida; la interpretación y la elección quedan en tus manos.';

  @override
  String get protectorRole => 'Percepción';

  @override
  String get protectorRoleBody => '¿Qué estoy notando?';

  @override
  String get conditionedSelfRole => 'Historia';

  @override
  String get conditionedSelfRoleBody =>
      '¿Qué significado he creado? El Observador puede notarlo sin apego.';

  @override
  String get visionaryRole => 'Miedo';

  @override
  String get visionaryRoleBody => '¿Qué podría estar protegiendo?';

  @override
  String get truthSelfRole => 'Ego';

  @override
  String get truthSelfRoleBody => '¿Qué identidad podría estar respondiendo?';

  @override
  String get geniusRole => 'Genio';

  @override
  String get geniusRoleBody =>
      '¿Qué posibilidad superior podría estar disponible?';

  @override
  String get supraconsciousRole => 'Supraconscious';

  @override
  String get supraconsciousRoleBody =>
      '¿Qué elección consciente es posible ahora?';

  @override
  String get embodimentRole => 'Encarnación';

  @override
  String get embodimentRoleBody => '¿Cómo viviré esa elección?';

  @override
  String get landingExperienceEyebrow => 'La práctica';

  @override
  String get landingExperienceTitle =>
      'Escribe. Ve. Enfrenta. Elige. Conviértete.';

  @override
  String get landingExperienceBody =>
      'Escribe lo que está presente. Quédate con lo que te sirva, corrige lo que no encaje y elige un pequeño paso siguiente, o simplemente haz una pausa.';

  @override
  String get landingDifferentEyebrow => 'Tú sigues en el centro';

  @override
  String get landingDifferentTitle =>
      'Una reflexión que deja espacio para lo que tú sabes.';

  @override
  String get landingDifferentBody =>
      'Una práctica guiada de autoindagación que ofrece varias maneras de mirar un mismo momento y una reflexión que puedes cuestionar, corregir o dejar de lado.';

  @override
  String get landingFinalCta => 'Comenzar una reflexión';

  @override
  String get landingBack => 'Inicio';

  @override
  String get continueLabel => 'Continuar';

  @override
  String get tabHome => 'Inicio';

  @override
  String get entries => 'Entradas';

  @override
  String get guideStage => 'Guía';

  @override
  String get noSavedTitle => 'Aún no has guardado ninguna reflexión';

  @override
  String get today => 'Hoy';

  @override
  String get askCouncil => 'Entrar en el Mirror';

  @override
  String get reflecting => 'Preparando tu reflexión…';

  @override
  String wordCount(int count) {
    return '$count palabras';
  }

  @override
  String get nothingSavedTitle => 'Aún no has guardado nada';

  @override
  String get savedReflectionTitle => 'Reflexión guardada';

  @override
  String get reflectionToConsider => 'Una reflexión para considerar';

  @override
  String get reviewCarryForward => 'Revisar y llevar adelante';

  @override
  String get correctThis => 'Corregir esto';

  @override
  String get doesNotFit => 'No encaja';

  @override
  String get correctionPrompt => '¿Cómo corregirías esta observación?';

  @override
  String get saveCorrection => 'Guardar corrección';

  @override
  String get cancel => 'Cancelar';

  @override
  String get memberCorrection => 'Tu corrección';

  @override
  String get correctionSaved => 'Tu corrección se guardó.';

  @override
  String get correctionError =>
      'No se pudo guardar la corrección. Inténtalo de nuevo.';

  @override
  String get saveError =>
      'No se pudo guardar. Comprueba tu conexión e inténtalo de nuevo.';

  @override
  String get feedbackSaved => 'Comentarios guardados';

  @override
  String get feedbackNeeded => 'Comentarios necesarios';

  @override
  String get gateSaved => 'Elección guardada';

  @override
  String get gateOpen => 'Elección disponible';

  @override
  String get helpful => 'Útil';

  @override
  String get notAccurate => 'No es preciso';

  @override
  String get tooIntense => 'Demasiado intenso';

  @override
  String get unclear => 'Poco claro';

  @override
  String get unsupportedSource => 'Fuente sin apoyo';

  @override
  String get saving => 'Guardando...';

  @override
  String get saveFeedback => 'Guardar comentarios';

  @override
  String get patternsTitle => 'Patrones';

  @override
  String get patternsEmptyTitle => 'Los patrones emergen con el tiempo';

  @override
  String get yourGuide => 'Tu guía';

  @override
  String get tone => 'Tono';

  @override
  String get intensity => 'Intensidad';

  @override
  String get trait => 'Rasgo';

  @override
  String get retry => 'Reintentar';

  @override
  String get loadError =>
      'No se pudo cargar esta reflexión. Inténtalo de nuevo.';

  @override
  String get guideResponse => 'Reflexión de la Guía';

  @override
  String get oneGroundedStep => 'Un paso para considerar';

  @override
  String get sourceGrounding => 'Fundamentación de fuentes';

  @override
  String get signOut => 'Cerrar sesión';

  @override
  String get grounding => 'Grounding';

  @override
  String get recentReflections => 'Reflexiones recientes';

  @override
  String get firstEntryBody =>
      'Cuando quieras, escribe tu primera entrada y comienza la práctica.';

  @override
  String get savedReflections => 'Reflexiones guardadas';

  @override
  String get patternsSubtitle =>
      'Señales, no diagnósticos. Los patrones aparecen solo cuando se repiten.';

  @override
  String get savedReflectionFallback => 'Reflexión guardada';

  @override
  String thresholdLabel(int month, int day) {
    return 'Mirror · Mes $month, día $day';
  }

  @override
  String get noThresholdPrompt =>
      'No hay un prompt Mirror publicado para hoy. Escribe lo que está presente sin forzar una estructura.';

  @override
  String get thresholdPurposeTheme => 'PROPÓSITO';

  @override
  String get thresholdPurposeQuote =>
      'El alma susurra antes de que hable el destino.';

  @override
  String get thresholdPurposeFrameOfThought =>
      'El propósito rara vez llega como una orden. A menudo comienza como una invitación silenciosa.';

  @override
  String get thresholdPurposeSocraticQuestion =>
      '¿Qué invitación has estado ignorando?';

  @override
  String get thresholdPurposeGiftTheme => 'PROPÓSITO';

  @override
  String get thresholdPurposeGiftQuote => 'Todo don conlleva responsabilidad.';

  @override
  String get thresholdPurposeGiftFrameOfThought =>
      'La conciencia de un don invita a expresarlo.';

  @override
  String get thresholdPurposeGiftSocraticQuestion =>
      '¿Qué don no estás usando plenamente?';

  @override
  String get continueWithGoogle => 'Continuar con Google';

  @override
  String get continueWithApple => 'Continuar con Apple';

  @override
  String get googleNoIdToken => 'Google no devolvió un token de identidad.';

  @override
  String get appleNoIdToken => 'Apple no devolvió un token de identidad.';

  @override
  String get verifyPasskeyTitle => 'Verifica tu llave de acceso';

  @override
  String get verifyPasskeyBody =>
      'Esta cuenta usa una llave de acceso como comprobación de seguridad adicional. Usa tu YubiKey o la llave de acceso del dispositivo para terminar de iniciar sesión.';

  @override
  String get usePasskey => 'Usar llave de acceso';

  @override
  String get backToSignIn => 'Volver a iniciar sesión';

  @override
  String get sessionStatus => 'Estado de la sesión';

  @override
  String get noteSaved => 'nota guardada';

  @override
  String get feedbackLabel => 'Comentarios';

  @override
  String get optionalFeedbackNote => 'Nota opcional de comentarios';

  @override
  String get embodimentPrompt => 'Un pequeño cambio que puedo vivir hoy';

  @override
  String get saveEmbodimentGate => 'Guardar esta elección';

  @override
  String get feedbackSavedMessage => 'Comentarios guardados.';

  @override
  String get embodimentSavedMessage => 'Tu elección quedó guardada.';

  @override
  String get patternsEmptyBody =>
      'Cuando aparezcan señales recurrentes en varias entradas, las encontrarás aquí.';

  @override
  String get theFiveStages => 'Las Siete Dimensiones del Supraconscious';

  @override
  String get locked => 'Bloqueada';

  @override
  String confidencePercent(int confidence) {
    return 'Confianza $confidence%';
  }

  @override
  String get hide => 'Ocultar';

  @override
  String get restore => 'Restaurar';

  @override
  String get councilReflection => 'Reflexión Supraconscious';

  @override
  String get brandName => 'Supraconscious';

  @override
  String get tagline => 'Escribe. Ve con claridad. Elige conscientemente.';

  @override
  String apiLabel(String apiBaseUrl) {
    return 'API: $apiBaseUrl';
  }

  @override
  String feedbackTypeLabel(String label) {
    return '$label';
  }
}
