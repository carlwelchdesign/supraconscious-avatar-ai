import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../l10n/app_localizations.dart';
import 'session_controller.dart';

class PolicyLinks extends StatelessWidget {
  const PolicyLinks({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Wrap(
      alignment: WrapAlignment.center,
      children: [
        _PolicyLink(l10n.policyPrivacy, '/privacy'),
        _PolicyLink(l10n.policyTerms, '/terms'),
        _PolicyLink(l10n.policySafety, '/safety'),
      ],
    );
  }
}

class _PolicyLink extends StatelessWidget {
  const _PolicyLink(this.label, this.path);

  final String label;
  final String path;

  @override
  Widget build(BuildContext context) {
    return TextButton(
      onPressed: () async {
        final uri = Uri.parse(apiBaseUrl).resolve(path);
        try {
          if (await launchUrl(uri, mode: LaunchMode.externalApplication)) {
            return;
          }
        } on Exception {
          // Keep the URL accessible when a browser is unavailable.
        }
        if (!context.mounted) return;
        await showDialog<void>(
          context: context,
          builder: (context) => AlertDialog(
            title: Text(AppLocalizations.of(context).openInBrowser),
            content: SelectableText(uri.toString()),
            actions: [
              CloseButton(onPressed: () => Navigator.of(context).pop()),
            ],
          ),
        );
      },
      child: Text(label),
    );
  }
}

class UrgentHelpButton extends StatelessWidget {
  const UrgentHelpButton({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return TextButton.icon(
      onPressed: () => showModalBottomSheet<void>(
        context: context,
        isScrollControlled: true,
        useSafeArea: true,
        builder: (context) => SafeArea(
          child: SingleChildScrollView(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                CloseButton(onPressed: () => Navigator.of(context).pop()),
                const UrgentHelpPanel(),
              ],
            ),
          ),
        ),
      ),
      icon: const Icon(Icons.support_outlined),
      label: Text(l10n.urgentHelp),
    );
  }
}

// Keep the complete, localized first step available offline and independent of
// server-supplied exercises, ordinary prompts, or historical synthesis fields.
class UrgentHelpPanel extends StatelessWidget {
  const UrgentHelpPanel({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Semantics(
      liveRegion: true,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(
            l10n.urgentHelp,
            style: Theme.of(context).textTheme.headlineSmall,
          ),
          const SizedBox(height: 16),
          Text(
            l10n.urgentGuidance,
            style: Theme.of(context).textTheme.bodyLarge,
          ),
          const SizedBox(height: 12),
          _PolicyLink(l10n.urgentSupportResources, '/safety#immediate-help'),
        ],
      ),
    );
  }
}
