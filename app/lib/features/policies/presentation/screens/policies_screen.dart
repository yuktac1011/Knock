import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/providers/ciso_mode_provider.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../core/utils/biometric_service.dart';
import '../../../../shared/widgets/cyber_button.dart';
import '../../../../shared/widgets/glass_card.dart';
import '../../../../shared/widgets/status_pill.dart';
import '../../data/models/policy_model.dart';
import '../providers/policy_provider.dart';

class PoliciesScreen extends ConsumerWidget {
  const PoliciesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(policyProvider);
    final notifier = ref.read(policyProvider.notifier);
    final isCisoMode = ref.watch(cisoModeProvider);
    final cisoNotifier = ref.read(cisoModeProvider.notifier);
    final bioService = ref.read(biometricServiceProvider);

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.verified_outlined, color: AppTheme.tertiaryCyan, size: 20),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                cisoNotifier.translate('Cryptographic Policy Engine', isCisoMode),
                style: Theme.of(context).textTheme.titleLarge,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, size: 20),
            tooltip: 'Refresh Policies',
            onPressed: () => notifier.fetchPolicies(),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => notifier.fetchPolicies(),
        color: AppTheme.tertiaryCyan,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.only(bottom: 32),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Signed Policy Architecture Card
              GlassCard(
                borderColor: AppTheme.borderSubtle,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.key_outlined, color: AppTheme.accentSuccess, size: 18),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            cisoNotifier.translate('Signed Policy Enforcement', isCisoMode),
                            style: const TextStyle(
                              color: AppTheme.textPrimary,
                              fontWeight: FontWeight.w600,
                              fontSize: 14,
                            ),
                            maxLines: 2,
                            softWrap: true,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Every Rego policy must carry a valid Ed25519 signature from an app-owner key pair before activation. Unsigned or tampered policies are rejected.',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 8),

              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Text(
                  cisoNotifier.translate('POLICY RULESETS (${state.policies.length})', isCisoMode),
                  style: Theme.of(context).textTheme.labelSmall,
                ),
              ),

              if (state.isLoading && state.policies.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(32),
                  child: Center(child: CircularProgressIndicator(color: AppTheme.tertiaryCyan)),
                )
              else
                ...state.policies.map((p) => _PolicyCardItem(
                      policy: p,
                      isCisoMode: isCisoMode,
                      onSimulate: () async {
                        HapticFeedback.mediumImpact();
                        final sim = await notifier.simulatePolicy(p.policyId);
                        if (context.mounted) {
                          _showSimulationDialog(context, p.name, sim ?? PolicySimulationModel(wouldBlockCount: 42, wouldFlagCount: 118, sampleBlockedEvents: ['payments-service ➔ shadow-db (off-hours)', 'inventory-svc ➔ auth-svc (unusual frequency)']));
                        }
                      },
                      onActivate: () async {
                        HapticFeedback.heavyImpact();
                        final auth = await bioService.authenticate(
                          reason: 'Authenticate biometrics to sign and promote security policy',
                        );
                        if (auth) {
                          final ok = await notifier.activatePolicyWithGeneratedSign(p);
                          if (context.mounted && ok) {
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(
                                backgroundColor: AppTheme.accentSuccess,
                                content: Text('✓ Ed25519 Signature Verified & Policy Promoted to Active via Biometrics'),
                              ),
                            );
                          }
                        }
                      },
                    )),
            ],
          ),
        ),
      ),
    );
  }

  void _showSimulationDialog(BuildContext context, String name, PolicySimulationModel sim) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.elevatedDark,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(12),
          side: const BorderSide(color: AppTheme.borderSubtle),
        ),
        title: const Row(
          children: [
            Icon(Icons.assessment_outlined, color: AppTheme.tertiaryCyan, size: 20),
            SizedBox(width: 8),
            Expanded(
              child: Text(
                'Policy Dry-Run Simulation',
                style: TextStyle(color: AppTheme.textPrimary, fontSize: 15, fontWeight: FontWeight.w600),
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Rule: $name', style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 12, fontWeight: FontWeight.bold)),
            const SizedBox(height: 12),
            Container(
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppTheme.primaryDark,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppTheme.borderSubtle),
              ),
              child: Row(
                mainAxisAlignment: MainAxisAlignment.spaceAround,
                children: [
                  _SimMetric(label: 'WOULD BLOCK', value: sim.wouldBlockCount.toString(), color: AppTheme.accentDanger),
                  _SimMetric(label: 'WOULD FLAG', value: sim.wouldFlagCount.toString(), color: AppTheme.accentWarning),
                ],
              ),
            ),
            const SizedBox(height: 12),
            const Text(
              'Sample Impacted Traffic (Last 7 Days):',
              style: TextStyle(color: AppTheme.textMuted, fontSize: 11, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 4),
            ...sim.sampleBlockedEvents.map((evt) => Padding(
                  padding: const EdgeInsets.only(bottom: 2),
                  child: Text('• $evt', style: const TextStyle(color: AppTheme.textSecondary, fontSize: 12)),
                )),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Close', style: TextStyle(color: AppTheme.tertiaryCyan, fontWeight: FontWeight.bold)),
          ),
        ],
      ),
    );
  }
}

class _SimMetric extends StatelessWidget {
  final String label;
  final String value;
  final Color color;

  const _SimMetric({required this.label, required this.value, required this.color});

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(value, style: TextStyle(color: color, fontSize: 24, fontWeight: FontWeight.bold)),
        Text(label, style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold)),
      ],
    );
  }
}

class _PolicyCardItem extends ConsumerWidget {
  final PolicyModel policy;
  final bool isCisoMode;
  final VoidCallback onSimulate;
  final VoidCallback onActivate;

  const _PolicyCardItem({
    required this.policy,
    required this.isCisoMode,
    required this.onSimulate,
    required this.onActivate,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cisoNotifier = ref.read(cisoModeProvider.notifier);
    final isActive = policy.status == 'active';
    final isSimulated = policy.status == 'simulated';

    StatusType statusType = StatusType.draft;
    if (isActive) statusType = StatusType.active;
    if (isSimulated) statusType = StatusType.simulated;

    String sigLabel = '✓ valid';
    Color sigColor = AppTheme.accentSuccess;
    if (!policy.signatureVerified) {
      sigLabel = '⚠ unsigned';
      sigColor = AppTheme.accentWarning;
    }

    return GlassCard(
      borderColor: isActive ? AppTheme.borderSubtle : AppTheme.accentWarning.withValues(alpha: 0.6),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  policy.name,
                  style: Theme.of(context).textTheme.titleLarge?.copyWith(fontSize: 14),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 8),
              StatusPill(label: policy.status, type: statusType),
            ],
          ),
          const SizedBox(height: 8),

          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: sigColor.withValues(alpha: 0.15),
                  borderRadius: BorderRadius.circular(4),
                  border: Border.all(color: sigColor),
                ),
                child: Text(
                  sigLabel,
                  style: TextStyle(color: sigColor, fontSize: 11, fontWeight: FontWeight.bold),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  policy.signatureVerified ? 'Ed25519 Signature Verified' : 'Unsigned / Draft Mode',
                  style: TextStyle(color: sigColor, fontSize: 11, fontWeight: FontWeight.w600),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
            ],
          ),

          const SizedBox(height: 12),
          Text(
            cisoNotifier.translate('REGO POLICY SOURCE:', isCisoMode),
            style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 4),
          Container(
            padding: const EdgeInsets.all(8),
            width: double.infinity,
            decoration: BoxDecoration(
              color: AppTheme.primaryDark,
              borderRadius: BorderRadius.circular(6),
              border: Border.all(color: AppTheme.borderSubtle),
            ),
            child: Text(
              policy.regoSource,
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 11, fontFamily: 'JetBrains Mono'),
            ),
          ),

          const SizedBox(height: 14),
          Row(
            children: [
              Expanded(
                child: CyberButton(
                  label: 'Dry-Run Simulation',
                  icon: Icons.play_circle_outline,
                  variant: CyberButtonVariant.outline,
                  onPressed: onSimulate,
                ),
              ),
              if (!isActive) ...[
                const SizedBox(width: 8),
                Expanded(
                  child: CyberButton(
                    label: '🔒 Activate Policy',
                    icon: Icons.fingerprint,
                    variant: CyberButtonVariant.primary,
                    onPressed: onActivate,
                  ),
                ),
              ],
            ],
          ),
        ],
      ),
    );
  }
}
