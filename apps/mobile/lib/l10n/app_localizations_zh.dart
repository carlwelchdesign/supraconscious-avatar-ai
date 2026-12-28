// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Chinese (`zh`).
class AppLocalizationsZh extends AppLocalizations {
  AppLocalizationsZh([String locale = 'zh']) : super(locale);

  @override
  String get urgentHelp => '紧急求助';

  @override
  String get urgentGuidance =>
      '如果你或他人正面临紧急危险，请立即拨打当地紧急求助电话。如果可以，请一位信任的人陪在你身边。此应用无法代你求助。';

  @override
  String get discardDraft => '删除草稿';

  @override
  String get discardDraftPrompt => '要从日记中删除这份草稿并清空编辑区吗？';

  @override
  String get draftStillSaved => '已保存的草稿仍在你的日记中。';

  @override
  String get removeChoice => '删除选择';

  @override
  String get removeChoicePrompt => '要删除这个已保存的选择吗？';

  @override
  String get openInBrowser => '请在浏览器中打开此地址';

  @override
  String get returnToJournal => '返回日记';

  @override
  String get policyPrivacy => '隐私';

  @override
  String get policyTerms => '使用条款';

  @override
  String get policySafety => '安全';

  @override
  String get urgentSupportResources => '查找紧急求助资源';

  @override
  String get addMoreContext => '如需反思，请至少输入 20 个字符。你可以随时查看紧急支持资源。';

  @override
  String get discardFailed => '未能丢弃草稿。请在联网后重试。';

  @override
  String get consentRequired => '开始前，请花一点时间查看并接受每一项必需内容。';

  @override
  String get requiredLabel => '必需';

  @override
  String get optionalLabel => '可选';

  @override
  String get consentPrivacyTerms => '我了解哪些内容会被存储和处理。';

  @override
  String get consentAiProcessing => '我同意使用 AI 处理以生成反思回应。';

  @override
  String get consentPatternMemory => '可选择记住反复出现的信号。我之后可以在设置中关闭。';

  @override
  String get consentPilotParticipation => '我了解这是早期的引导式反思体验。';

  @override
  String get consentSafetyLimits => '我了解这不是治疗、诊断、危机护理或紧急监控。';

  @override
  String get appTitle => 'Supraconscious';

  @override
  String get startReflection => '开始一次反思';

  @override
  String get signIn => '登录';

  @override
  String get createAccount => '创建账户';

  @override
  String get useExistingAccount => '我已有账户';

  @override
  String get nameLabel => '姓名';

  @override
  String get emailLabel => '电子邮件';

  @override
  String get passwordLabel => '密码';

  @override
  String get landingEyebrow => '一个更安静、让你诚实反思的空间';

  @override
  String get landingNotJournal => '把最近萦绕心头的事带来。';

  @override
  String get landingMeetYourself => '给它一点空间，再看一看。';

  @override
  String get landingBody =>
      '用自己的话写下来。向导会通过此刻可能适合的维度，提供一份审慎的反思。什么符合你的感受、什么值得带走，由你决定。';

  @override
  String get tabJournal => '日记';

  @override
  String get tabSaved => '已保存';

  @override
  String get tabPatterns => '模式';

  @override
  String get tabGuide => '指南';

  @override
  String get tabSettings => '设置';

  @override
  String get welcome => '欢迎回来';

  @override
  String welcomeName(String name) {
    return '你好，$name';
  }

  @override
  String get journalTitle => '今天，你想为哪件事留出一点空间？';

  @override
  String get journalHelper => '写下此刻呈现的内容。向导可能会映照模式、张力和一个可供考虑的下一步。';

  @override
  String get journalPlaceholder => '从任何地方开始：一种情绪、一个观察、一个问题或一份张力。不需要固定结构……';

  @override
  String get settingsTitle => '设置';

  @override
  String get accountFallback => '账户';

  @override
  String get privacyBody =>
      '你的条目会存储在你的账户中，用于生成反思和进行安全检查。AI 提供商可能会处理你所选功能所需的文字或音频。只有在启用模式记忆时，系统才会存储反复出现的信号。';

  @override
  String get languageTitle => '语言';

  @override
  String get languageSubtitle => '控制应用语言，以及新的 AI 反思所使用的语言。';

  @override
  String get patternMemory => '模式记忆';

  @override
  String get patternMemorySubtitle => '允许随着时间显示重复出现的信号。';

  @override
  String get gentlerHandling => '更温和的回应';

  @override
  String get choiceHelp => '你可以暂停、休息，或暂时不作决定。只有你保存的内容才会保留在这次反思中。';

  @override
  String get choiceSkip => '暂时跳过';

  @override
  String get choiceSkipped => '你随时可以回来。';

  @override
  String get choiceAdd => '添加选择';

  @override
  String get gentlerHandlingSubtitle => '反思更简短，留出停顿的空间，不安排练习。';

  @override
  String get livingField => '流动场域';

  @override
  String get livingFieldSubtitle => '仅为环境动效，绝不解读你的情绪。';

  @override
  String get draftSaving => '正在保存草稿…';

  @override
  String get draftSaved => '草稿已私密保存';

  @override
  String get landingProblemEyebrow => '当思绪反复打转';

  @override
  String get landingProblemTitle => '有时，你知道某件事很重要，只是还无法一次看清全部。';

  @override
  String get landingProblemBody => '你可能已经仔细想过、和别人谈过，或在脑海里反复回放过，却仍不知道该从哪里开始。';

  @override
  String get landingCouncilEyebrow => '如何运作';

  @override
  String get landingCouncilTitle => '七种用心观看的方式';

  @override
  String get landingCouncilBody =>
      '你从 Mirror 进入。向导可能以不同的数量和深度呈现适合当下的维度。每个维度都是同等有效的意识面向；解释和选择留给你。';

  @override
  String get protectorRole => '感知';

  @override
  String get protectorRoleBody => '我注意到了什么？';

  @override
  String get conditionedSelfRole => '故事';

  @override
  String get conditionedSelfRoleBody => '我创造了什么意义？观察者可以不带执着地看见它。';

  @override
  String get visionaryRole => '恐惧';

  @override
  String get visionaryRoleBody => '我可能在保护什么？';

  @override
  String get truthSelfRole => '自我';

  @override
  String get truthSelfRoleBody => '哪个身份可能正在回应？';

  @override
  String get geniusRole => '天赋';

  @override
  String get geniusRoleBody => '什么更高的可能或许正在出现？';

  @override
  String get supraconsciousRole => 'Supraconscious';

  @override
  String get supraconsciousRoleBody => '现在可以做出什么有意识的选择？';

  @override
  String get embodimentRole => '具身';

  @override
  String get embodimentRoleBody => '我将如何活出这个选择？';

  @override
  String get landingExperienceEyebrow => '反思练习';

  @override
  String get landingExperienceTitle => '书写。看见。面对。选择。成为。';

  @override
  String get landingExperienceBody =>
      '写下此刻呈现的内容。保留有帮助的，更正不符合的，再选择一个小小的下一步，或只是停一停。';

  @override
  String get landingDifferentEyebrow => '你始终在中心';

  @override
  String get landingDifferentTitle => '为你自己的理解留出空间。';

  @override
  String get landingDifferentBody =>
      '这是一种引导式自我探询练习，为同一个时刻提供多种观看方式，也提供一份你可以质疑、更正或放下的反思。';

  @override
  String get landingFinalCta => '开始一次反思';

  @override
  String get landingBack => '首页';

  @override
  String get continueLabel => '继续';

  @override
  String get tabHome => '首页';

  @override
  String get entries => '记录';

  @override
  String get guideStage => '向导';

  @override
  String get noSavedTitle => '还没有保存的反思';

  @override
  String get today => '今天';

  @override
  String get askCouncil => '进入 Mirror';

  @override
  String get reflecting => '正在准备你的反思…';

  @override
  String wordCount(int count) {
    return '$count 个词';
  }

  @override
  String get nothingSavedTitle => '还没有保存内容';

  @override
  String get savedReflectionTitle => '已保存的反思';

  @override
  String get reflectionToConsider => '一份值得思考的回应';

  @override
  String get reviewCarryForward => '回顾并带入生活';

  @override
  String get correctThis => '更正此处';

  @override
  String get doesNotFit => '不符合';

  @override
  String get correctionPrompt => '你会如何更正这项观察？';

  @override
  String get saveCorrection => '保存更正';

  @override
  String get cancel => '取消';

  @override
  String get memberCorrection => '你的更正';

  @override
  String get correctionSaved => '你的更正已保存。';

  @override
  String get correctionError => '无法保存更正，请重试。';

  @override
  String get saveError => '无法保存。请检查网络连接后重试。';

  @override
  String get feedbackSaved => '反馈已保存';

  @override
  String get feedbackNeeded => '需要反馈';

  @override
  String get gateSaved => '选择已保存';

  @override
  String get gateOpen => '可以做出选择';

  @override
  String get helpful => '有帮助';

  @override
  String get notAccurate => '不准确';

  @override
  String get tooIntense => '太强烈';

  @override
  String get unclear => '不清楚';

  @override
  String get unsupportedSource => '来源无依据';

  @override
  String get saving => '正在保存...';

  @override
  String get saveFeedback => '保存反馈';

  @override
  String get patternsTitle => '模式';

  @override
  String get patternsEmptyTitle => '模式会随时间浮现';

  @override
  String get yourGuide => '你的引导';

  @override
  String get tone => '语气';

  @override
  String get intensity => '强度';

  @override
  String get trait => '特质';

  @override
  String get retry => '重试';

  @override
  String get loadError => '无法加载这份回应。请重试。';

  @override
  String get guideResponse => '向导反思';

  @override
  String get oneGroundedStep => '一个可供考虑的步骤';

  @override
  String get sourceGrounding => '来源依据';

  @override
  String get signOut => '退出登录';

  @override
  String get grounding => '安定支持';

  @override
  String get recentReflections => '最近的反思';

  @override
  String get firstEntryBody => '你的第一次反思从自己的话开始。不需要固定结构。';

  @override
  String get savedReflections => '已保存的反思';

  @override
  String get patternsSubtitle => '是信号，不是诊断。只有模式重复出现后才会显示。';

  @override
  String get savedReflectionFallback => '已保存的反思';

  @override
  String thresholdLabel(int month, int day) {
    return 'Mirror · 第 $month 月，第 $day 天';
  }

  @override
  String get noThresholdPrompt => '今天没有发布 Mirror 提示。写下当下存在的内容，不必强行套用结构。';

  @override
  String get thresholdPurposeTheme => '目的';

  @override
  String get thresholdPurposeQuote => '灵魂先低语，命运才开口。';

  @override
  String get thresholdPurposeFrameOfThought => '目的很少以命令的形式到来。它常常始于一个安静的邀请。';

  @override
  String get thresholdPurposeSocraticQuestion => '你一直忽视了哪个邀请？';

  @override
  String get thresholdPurposeGiftTheme => '目的';

  @override
  String get thresholdPurposeGiftQuote => '每一份天赋都承载责任。';

  @override
  String get thresholdPurposeGiftFrameOfThought => '意识到一份天赋，会邀请它表达出来。';

  @override
  String get thresholdPurposeGiftSocraticQuestion => '你还没有充分使用哪一份天赋？';

  @override
  String get continueWithGoogle => '使用 Google 继续';

  @override
  String get continueWithApple => '使用 Apple 继续';

  @override
  String get googleNoIdToken => 'Google 未返回身份令牌。';

  @override
  String get appleNoIdToken => 'Apple 未返回身份令牌。';

  @override
  String get verifyPasskeyTitle => '验证你的通行密钥';

  @override
  String get verifyPasskeyBody =>
      '此账户使用通行密钥进行额外安全验证。请使用你的 YubiKey 或设备通行密钥完成登录。';

  @override
  String get usePasskey => '使用通行密钥';

  @override
  String get backToSignIn => '返回登录';

  @override
  String get sessionStatus => '会话状态';

  @override
  String get noteSaved => '备注已保存';

  @override
  String get feedbackLabel => '反馈';

  @override
  String get optionalFeedbackNote => '可选反馈备注';

  @override
  String get embodimentPrompt => '我今天可以实践的一个小转变';

  @override
  String get saveEmbodimentGate => '保存这个选择';

  @override
  String get feedbackSavedMessage => '反馈已保存。';

  @override
  String get embodimentSavedMessage => '你的选择已保存。';

  @override
  String get patternsEmptyBody => '当信号在多篇记录中反复出现时，你会在这里看到它们。';

  @override
  String get theFiveStages => 'Supraconscious 的七个维度';

  @override
  String get locked => '已锁定';

  @override
  String confidencePercent(int confidence) {
    return '置信度 $confidence%';
  }

  @override
  String get hide => '隐藏';

  @override
  String get restore => '恢复';

  @override
  String get councilReflection => 'Supraconscious 反思';

  @override
  String get brandName => 'Supraconscious';

  @override
  String get tagline => '书写。看清。自觉选择。';

  @override
  String apiLabel(String apiBaseUrl) {
    return 'API：$apiBaseUrl';
  }

  @override
  String feedbackTypeLabel(String label) {
    return '$label';
  }
}

/// The translations for Chinese, using the Han script (`zh_Hans`).
class AppLocalizationsZhHans extends AppLocalizationsZh {
  AppLocalizationsZhHans() : super('zh_Hans');

  @override
  String get urgentHelp => '紧急求助';

  @override
  String get urgentGuidance =>
      '如果你或他人正面临紧急危险，请立即拨打当地紧急求助电话。如果可以，请一位信任的人陪在你身边。此应用无法代你求助。';

  @override
  String get discardDraft => '删除草稿';

  @override
  String get discardDraftPrompt => '要从日记中删除这份草稿并清空编辑区吗？';

  @override
  String get draftStillSaved => '已保存的草稿仍在你的日记中。';

  @override
  String get removeChoice => '删除选择';

  @override
  String get removeChoicePrompt => '要删除这个已保存的选择吗？';

  @override
  String get openInBrowser => '请在浏览器中打开此地址';

  @override
  String get returnToJournal => '返回日记';

  @override
  String get policyPrivacy => '隐私';

  @override
  String get policyTerms => '使用条款';

  @override
  String get policySafety => '安全';

  @override
  String get urgentSupportResources => '查找紧急求助资源';

  @override
  String get addMoreContext => '如需反思，请至少输入 20 个字符。你可以随时查看紧急支持资源。';

  @override
  String get discardFailed => '未能丢弃草稿。请在联网后重试。';

  @override
  String get consentRequired => '开始前，请花一点时间查看并接受每一项必需内容。';

  @override
  String get requiredLabel => '必需';

  @override
  String get optionalLabel => '可选';

  @override
  String get consentPrivacyTerms => '我了解哪些内容会被存储和处理。';

  @override
  String get consentAiProcessing => '我同意使用 AI 处理以生成反思回应。';

  @override
  String get consentPatternMemory => '可选择记住反复出现的信号。我之后可以在设置中关闭。';

  @override
  String get consentPilotParticipation => '我了解这是早期的引导式反思体验。';

  @override
  String get consentSafetyLimits => '我了解这不是治疗、诊断、危机护理或紧急监控。';

  @override
  String get appTitle => 'Supraconscious';

  @override
  String get startReflection => '开始一次反思';

  @override
  String get signIn => '登录';

  @override
  String get createAccount => '创建账户';

  @override
  String get useExistingAccount => '我已有账户';

  @override
  String get nameLabel => '姓名';

  @override
  String get emailLabel => '电子邮件';

  @override
  String get passwordLabel => '密码';

  @override
  String get landingEyebrow => '一个更安静、让你诚实反思的空间';

  @override
  String get landingNotJournal => '把最近萦绕心头的事带来。';

  @override
  String get landingMeetYourself => '给它一点空间，再看一看。';

  @override
  String get landingBody =>
      '用自己的话写下来。向导会通过此刻可能适合的维度，提供一份审慎的反思。什么符合你的感受、什么值得带走，由你决定。';

  @override
  String get tabJournal => '日记';

  @override
  String get tabSaved => '已保存';

  @override
  String get tabPatterns => '模式';

  @override
  String get tabGuide => '指南';

  @override
  String get tabSettings => '设置';

  @override
  String get welcome => '欢迎回来';

  @override
  String welcomeName(String name) {
    return '你好，$name';
  }

  @override
  String get journalTitle => '今天，你想为哪件事留出一点空间？';

  @override
  String get journalHelper => '写下此刻呈现的内容。向导可能会映照模式、张力和一个可供考虑的下一步。';

  @override
  String get journalPlaceholder => '从任何地方开始：一种情绪、一个观察、一个问题或一份张力。不需要固定结构……';

  @override
  String get settingsTitle => '设置';

  @override
  String get accountFallback => '账户';

  @override
  String get privacyBody =>
      '你的条目会存储在你的账户中，用于生成反思和进行安全检查。AI 提供商可能会处理你所选功能所需的文字或音频。只有在启用模式记忆时，系统才会存储反复出现的信号。';

  @override
  String get languageTitle => '语言';

  @override
  String get languageSubtitle => '控制应用语言，以及新的 AI 反思所使用的语言。';

  @override
  String get patternMemory => '模式记忆';

  @override
  String get patternMemorySubtitle => '允许随着时间显示重复出现的信号。';

  @override
  String get gentlerHandling => '更温和的回应';

  @override
  String get choiceHelp => '你可以暂停、休息，或暂时不作决定。只有你保存的内容才会保留在这次反思中。';

  @override
  String get choiceSkip => '暂时跳过';

  @override
  String get choiceSkipped => '你随时可以回来。';

  @override
  String get choiceAdd => '添加选择';

  @override
  String get gentlerHandlingSubtitle => '反思更简短，留出停顿的空间，不安排练习。';

  @override
  String get livingField => '流动场域';

  @override
  String get livingFieldSubtitle => '仅为环境动效，绝不解读你的情绪。';

  @override
  String get draftSaving => '正在保存草稿…';

  @override
  String get draftSaved => '草稿已私密保存';

  @override
  String get landingProblemEyebrow => '当思绪反复打转';

  @override
  String get landingProblemTitle => '有时，你知道某件事很重要，只是还无法一次看清全部。';

  @override
  String get landingProblemBody => '你可能已经仔细想过、和别人谈过，或在脑海里反复回放过，却仍不知道该从哪里开始。';

  @override
  String get landingCouncilEyebrow => '如何运作';

  @override
  String get landingCouncilTitle => '七种用心观看的方式';

  @override
  String get landingCouncilBody =>
      '你从 Mirror 进入。向导可能以不同的数量和深度呈现适合当下的维度。每个维度都是同等有效的意识面向；解释和选择留给你。';

  @override
  String get protectorRole => '感知';

  @override
  String get protectorRoleBody => '我注意到了什么？';

  @override
  String get conditionedSelfRole => '故事';

  @override
  String get conditionedSelfRoleBody => '我创造了什么意义？观察者可以不带执着地看见它。';

  @override
  String get visionaryRole => '恐惧';

  @override
  String get visionaryRoleBody => '我可能在保护什么？';

  @override
  String get truthSelfRole => '自我';

  @override
  String get truthSelfRoleBody => '哪个身份可能正在回应？';

  @override
  String get geniusRole => '天赋';

  @override
  String get geniusRoleBody => '什么更高的可能或许正在出现？';

  @override
  String get supraconsciousRole => 'Supraconscious';

  @override
  String get supraconsciousRoleBody => '现在可以做出什么有意识的选择？';

  @override
  String get embodimentRole => '具身';

  @override
  String get embodimentRoleBody => '我将如何活出这个选择？';

  @override
  String get landingExperienceEyebrow => '反思练习';

  @override
  String get landingExperienceTitle => '书写。看见。面对。选择。成为。';

  @override
  String get landingExperienceBody =>
      '写下此刻呈现的内容。保留有帮助的，更正不符合的，再选择一个小小的下一步，或只是停一停。';

  @override
  String get landingDifferentEyebrow => '你始终在中心';

  @override
  String get landingDifferentTitle => '为你自己的理解留出空间。';

  @override
  String get landingDifferentBody =>
      '这是一种引导式自我探询练习，为同一个时刻提供多种观看方式，也提供一份你可以质疑、更正或放下的反思。';

  @override
  String get landingFinalCta => '开始一次反思';

  @override
  String get landingBack => '首页';

  @override
  String get continueLabel => '继续';

  @override
  String get tabHome => '首页';

  @override
  String get entries => '记录';

  @override
  String get guideStage => '向导';

  @override
  String get noSavedTitle => '还没有保存的反思';

  @override
  String get today => '今天';

  @override
  String get askCouncil => '进入 Mirror';

  @override
  String get reflecting => '正在准备你的反思…';

  @override
  String wordCount(int count) {
    return '$count 个词';
  }

  @override
  String get nothingSavedTitle => '还没有保存内容';

  @override
  String get savedReflectionTitle => '已保存的反思';

  @override
  String get reflectionToConsider => '一份值得思考的回应';

  @override
  String get reviewCarryForward => '回顾并带入生活';

  @override
  String get correctThis => '更正此处';

  @override
  String get doesNotFit => '不符合';

  @override
  String get correctionPrompt => '你会如何更正这项观察？';

  @override
  String get saveCorrection => '保存更正';

  @override
  String get cancel => '取消';

  @override
  String get memberCorrection => '你的更正';

  @override
  String get correctionSaved => '你的更正已保存。';

  @override
  String get correctionError => '无法保存更正，请重试。';

  @override
  String get saveError => '无法保存。请检查网络连接后重试。';

  @override
  String get feedbackSaved => '反馈已保存';

  @override
  String get feedbackNeeded => '需要反馈';

  @override
  String get gateSaved => '选择已保存';

  @override
  String get gateOpen => '可以做出选择';

  @override
  String get helpful => '有帮助';

  @override
  String get notAccurate => '不准确';

  @override
  String get tooIntense => '太强烈';

  @override
  String get unclear => '不清楚';

  @override
  String get unsupportedSource => '来源无依据';

  @override
  String get saving => '正在保存...';

  @override
  String get saveFeedback => '保存反馈';

  @override
  String get patternsTitle => '模式';

  @override
  String get patternsEmptyTitle => '模式会随时间浮现';

  @override
  String get yourGuide => '你的引导';

  @override
  String get tone => '语气';

  @override
  String get intensity => '强度';

  @override
  String get trait => '特质';

  @override
  String get retry => '重试';

  @override
  String get loadError => '无法加载这份回应。请重试。';

  @override
  String get guideResponse => '向导反思';

  @override
  String get oneGroundedStep => '一个可供考虑的步骤';

  @override
  String get sourceGrounding => '来源依据';

  @override
  String get signOut => '退出登录';

  @override
  String get grounding => '安定支持';

  @override
  String get recentReflections => '最近的反思';

  @override
  String get firstEntryBody => '你的第一次反思从自己的话开始。不需要固定结构。';

  @override
  String get savedReflections => '已保存的反思';

  @override
  String get patternsSubtitle => '是信号，不是诊断。只有模式重复出现后才会显示。';

  @override
  String get savedReflectionFallback => '已保存的反思';

  @override
  String thresholdLabel(int month, int day) {
    return 'Mirror · 第 $month 月，第 $day 天';
  }

  @override
  String get noThresholdPrompt => '今天没有发布 Mirror 提示。写下当下存在的内容，不必强行套用结构。';

  @override
  String get thresholdPurposeTheme => '目的';

  @override
  String get thresholdPurposeQuote => '灵魂先低语，命运才开口。';

  @override
  String get thresholdPurposeFrameOfThought => '目的很少以命令的形式到来。它常常始于一个安静的邀请。';

  @override
  String get thresholdPurposeSocraticQuestion => '你一直忽视了哪个邀请？';

  @override
  String get thresholdPurposeGiftTheme => '目的';

  @override
  String get thresholdPurposeGiftQuote => '每一份天赋都承载责任。';

  @override
  String get thresholdPurposeGiftFrameOfThought => '意识到一份天赋，会邀请它表达出来。';

  @override
  String get thresholdPurposeGiftSocraticQuestion => '你还没有充分使用哪一份天赋？';

  @override
  String get continueWithGoogle => '使用 Google 继续';

  @override
  String get continueWithApple => '使用 Apple 继续';

  @override
  String get googleNoIdToken => 'Google 未返回身份令牌。';

  @override
  String get appleNoIdToken => 'Apple 未返回身份令牌。';

  @override
  String get verifyPasskeyTitle => '验证你的通行密钥';

  @override
  String get verifyPasskeyBody =>
      '此账户使用通行密钥进行额外安全验证。请使用你的 YubiKey 或设备通行密钥完成登录。';

  @override
  String get usePasskey => '使用通行密钥';

  @override
  String get backToSignIn => '返回登录';

  @override
  String get sessionStatus => '会话状态';

  @override
  String get noteSaved => '备注已保存';

  @override
  String get feedbackLabel => '反馈';

  @override
  String get optionalFeedbackNote => '可选反馈备注';

  @override
  String get embodimentPrompt => '我今天可以实践的一个小转变';

  @override
  String get saveEmbodimentGate => '保存这个选择';

  @override
  String get feedbackSavedMessage => '反馈已保存。';

  @override
  String get embodimentSavedMessage => '你的选择已保存。';

  @override
  String get patternsEmptyBody => '当信号在多篇记录中反复出现时，你会在这里看到它们。';

  @override
  String get theFiveStages => 'Supraconscious 的七个维度';

  @override
  String get locked => '已锁定';

  @override
  String confidencePercent(int confidence) {
    return '置信度 $confidence%';
  }

  @override
  String get hide => '隐藏';

  @override
  String get restore => '恢复';

  @override
  String get councilReflection => 'Supraconscious 反思';

  @override
  String get brandName => 'Supraconscious';

  @override
  String get tagline => '书写。看清。自觉选择。';

  @override
  String apiLabel(String apiBaseUrl) {
    return 'API：$apiBaseUrl';
  }

  @override
  String feedbackTypeLabel(String label) {
    return '$label';
  }
}
