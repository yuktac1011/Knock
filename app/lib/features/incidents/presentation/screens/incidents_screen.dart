import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/providers/ciso_mode_provider.dart';
import '../../../../core/services/notification_service.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/cyber_button.dart';
import '../../../../shared/widgets/glass_card.dart';
import '../../../../shared/widgets/status_pill.dart';
import '../../data/models/incident_model.dart';
import '../providers/incident_provider.dart';

class IncidentsScreen extends ConsumerWidget {
  const IncidentsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(incidentProvider);
    final notifier = ref.read(incidentProvider.notifier);
    final isCisoMode = ref.watch(cisoModeProvider);
    final cisoNotifier = ref.read(cisoModeProvider.notifier);
    final pushAlert = ref.watch(notificationStateProvider);

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.shield_outlined, color: AppTheme.accentDanger, size: 20),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                cisoNotifier.translate('Incidents & Threat Triage', isCisoMode),
                style: Theme.of(context).textTheme.titleLarge,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, size: 20),
            tooltip: 'Refresh Feed',
            onPressed: () => notifier.fetchIncidents(),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => notifier.fetchIncidents(),
        color: AppTheme.tertiaryCyan,
        child: Column(
          children: [
            // FCM Push Notification Deep-Link Banner
            if (pushAlert != null)
              Container(
                margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppTheme.accentDanger.withValues(alpha: 0.2),
                  borderRadius: BorderRadius.circular(10),
                  border: Border.all(color: AppTheme.accentDanger),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.notifications_active, color: AppTheme.accentDanger, size: 22),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            pushAlert.title,
                            style: const TextStyle(color: AppTheme.accentDanger, fontWeight: FontWeight.bold, fontSize: 12),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            pushAlert.body,
                            style: const TextStyle(color: AppTheme.textPrimary, fontSize: 11),
                          ),
                        ],
                      ),
                    ),
                    IconButton(
                      icon: const Icon(Icons.close, color: AppTheme.textMuted, size: 16),
                      onPressed: () => ref.read(notificationStateProvider.notifier).clearAlert(),
                    ),
                  ],
                ),
              ),

            // Filter Bar
            Container(
              width: double.infinity,
              padding: const EdgeInsets.symmetric(vertical: 10),
              color: AppTheme.secondaryDark,
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Row(
                  children: [
                    _FilterChip(
                      label: 'Open (${state.incidents.where((i) => i.status.toLowerCase() == 'open').length})',
                      isSelected: state.activeFilter == 'open',
                      onTap: () => notifier.fetchIncidents('open'),
                    ),
                    const SizedBox(width: 8),
                    _FilterChip(
                      label: 'Contained',
                      isSelected: state.activeFilter == 'contained',
                      onTap: () => notifier.fetchIncidents('contained'),
                    ),
                    const SizedBox(width: 8),
                    _FilterChip(
                      label: 'Resolved',
                      isSelected: state.activeFilter == 'resolved',
                      onTap: () => notifier.fetchIncidents('resolved'),
                    ),
                    const SizedBox(width: 8),
                    _FilterChip(
                      label: 'All Incidents',
                      isSelected: state.activeFilter == 'all',
                      onTap: () => notifier.fetchIncidents('all'),
                    ),
                  ],
                ),
              ),
            ),

            // Connection Error Banner
            if (state.error != null)
              Container(
                margin: const EdgeInsets.all(12),
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: AppTheme.accentDanger.withValues(alpha: 0.12),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppTheme.accentDanger.withValues(alpha: 0.3)),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.wifi_off_rounded, color: AppTheme.accentDanger, size: 18),
                    const SizedBox(width: 10),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Control Plane Connection Warning',
                            style: TextStyle(color: AppTheme.accentDanger, fontWeight: FontWeight.w600, fontSize: 13),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            state.error!,
                            style: const TextStyle(color: AppTheme.textSecondary, fontSize: 11),
                            maxLines: 2,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ],
                      ),
                    ),
                    TextButton(
                      onPressed: () => notifier.fetchIncidents(),
                      child: const Text('Retry', style: TextStyle(color: AppTheme.tertiaryCyan, fontSize: 12, fontWeight: FontWeight.w600)),
                    ),
                  ],
                ),
              ),

            // Incident List
            Expanded(
              child: state.isLoading && state.incidents.isEmpty
                  ? const Center(child: CircularProgressIndicator(color: AppTheme.tertiaryCyan))
                  : state.incidents.isEmpty
                      ? Center(
                          child: Column(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              const Icon(Icons.check_circle_outline, color: AppTheme.accentSuccess, size: 40),
                              const SizedBox(height: 12),
                              Text('No Active Incidents', style: Theme.of(context).textTheme.titleLarge?.copyWith(fontSize: 15)),
                              const SizedBox(height: 4),
                              Padding(
                                padding: const EdgeInsets.symmetric(horizontal: 32),
                                child: Text(
                                  'All service-to-service calls are operating within baseline policy thresholds.',
                                  textAlign: TextAlign.center,
                                  style: Theme.of(context).textTheme.bodyMedium,
                                ),
                              ),
                            ],
                          ),
                        )
                      : ListView.builder(
                          padding: const EdgeInsets.only(top: 8, bottom: 32),
                          itemCount: state.incidents.length,
                          itemBuilder: (context, index) {
                            final incident = state.incidents[index];
                            return _IncidentCardItem(
                              incident: incident,
                              isCisoMode: isCisoMode,
                              onQuarantine: () async {
                                HapticFeedback.heavyImpact();
                                final success = await notifier.executeQuarantineAction(incident.incidentId);
                                if (context.mounted && success) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                      backgroundColor: AppTheme.accentDanger,
                                      content: Text('🔒 Workload Quarantined & SVID Revoked via Biometric Auth'),
                                    ),
                                  );
                                }
                              },
                              onApprove: () {
                                HapticFeedback.mediumImpact();
                                notifier.executeApproveAction(incident.incidentId);
                              },
                              onDismiss: () {
                                HapticFeedback.selectionClick();
                                notifier.executeDismissAction(incident.incidentId);
                              },
                            );
                          },
                        ),
            ),
          ],
        ),
      ),
    );
  }
}

class _FilterChip extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;

  const _FilterChip({
    required this.label,
    required this.isSelected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? AppTheme.tertiaryCyan.withValues(alpha: 0.15) : AppTheme.primaryDark,
          borderRadius: BorderRadius.circular(6),
          border: Border.all(
            color: isSelected ? AppTheme.tertiaryCyan : AppTheme.borderSubtle,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? AppTheme.tertiaryCyan : AppTheme.textSecondary,
            fontSize: 12,
            fontWeight: isSelected ? FontWeight.w600 : FontWeight.w400,
          ),
        ),
      ),
    );
  }
}

class _IncidentCardItem extends ConsumerWidget {
  final IncidentModel incident;
  final bool isCisoMode;
  final VoidCallback onQuarantine;
  final VoidCallback onApprove;
  final VoidCallback onDismiss;

  const _IncidentCardItem({
    required this.incident,
    required this.isCisoMode,
    required this.onQuarantine,
    required this.onApprove,
    required this.onDismiss,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final cisoNotifier = ref.read(cisoModeProvider.notifier);
    final isOpen = incident.status.toLowerCase() == 'open';
    final isContained = incident.status.toLowerCase() == 'contained';

    StatusType statusType = StatusType.active;
    if (isOpen) statusType = StatusType.quarantined;
    if (isContained) statusType = StatusType.flagged;

    Color scoreColor = AppTheme.accentDanger;
    if (incident.anomalyScore < 0.6) scoreColor = AppTheme.accentWarning;

    return GlassCard(
      borderColor: isOpen ? AppTheme.accentDanger.withValues(alpha: 0.6) : AppTheme.borderSubtle,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Row(
                  children: [
                    Icon(
                      isOpen ? Icons.warning_amber_rounded : Icons.shield_rounded,
                      color: isOpen ? AppTheme.accentDanger : AppTheme.accentSuccess,
                      size: 18,
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: Text(
                        'Incident #${incident.incidentId.length >= 8 ? incident.incidentId.substring(0, 8) : incident.incidentId}',
                        style: Theme.of(context).textTheme.titleLarge?.copyWith(fontSize: 14),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              StatusPill(label: incident.status, type: statusType),
            ],
          ),
          const SizedBox(height: 10),

          // Source -> Target Connection Banner
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
            decoration: BoxDecoration(
              color: AppTheme.primaryDark,
              borderRadius: BorderRadius.circular(6),
              border: Border.all(color: AppTheme.borderSubtle),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    '${incident.sourceService} ➔ ${incident.targetService}',
                    style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 12, fontWeight: FontWeight.bold, fontFamily: 'JetBrains Mono'),
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                  decoration: BoxDecoration(color: scoreColor.withValues(alpha: 0.15), borderRadius: BorderRadius.circular(4)),
                  child: Text(
                    '${cisoNotifier.translate('Anomaly Score', isCisoMode)}: ${(incident.anomalyScore * 100).toInt()}%',
                    style: TextStyle(color: scoreColor, fontSize: 10, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
          ),

          const SizedBox(height: 10),
          Text(
            cisoNotifier.translate('REASON:', isCisoMode).toUpperCase(),
            style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
          ),
          const SizedBox(height: 2),
          Text(
            cisoNotifier.translate(incident.reason, isCisoMode),
            style: const TextStyle(color: AppTheme.textPrimary, fontSize: 12),
          ),

          const SizedBox(height: 10),
          Row(
            children: [
              const Icon(Icons.access_time, color: AppTheme.textMuted, size: 12),
              const SizedBox(width: 4),
              Text(
                'Opened: ${incident.openedAt}',
                style: const TextStyle(color: AppTheme.textMuted, fontSize: 11),
              ),
            ],
          ),

          if (isOpen) ...[
            const SizedBox(height: 12),
            Container(height: 1, color: AppTheme.borderSubtle),
            const SizedBox(height: 12),
            Row(
              children: [
                Expanded(
                  flex: 2,
                  child: CyberButton(
                    label: '🔒 Quarantine (Biometric)',
                    icon: Icons.fingerprint,
                    variant: CyberButtonVariant.danger,
                    onPressed: onQuarantine,
                  ),
                ),
                const SizedBox(width: 6),
                Expanded(
                  child: CyberButton(
                    label: '✓ Approve',
                    icon: Icons.check_circle_outline,
                    variant: CyberButtonVariant.outline,
                    onPressed: onApprove,
                  ),
                ),
                const SizedBox(width: 6),
                Expanded(
                  child: CyberButton(
                    label: '✗ Dismiss',
                    icon: Icons.close,
                    variant: CyberButtonVariant.outline,
                    onPressed: onDismiss,
                  ),
                ),
              ],
            ),
          ],
        ],
      ),
    );
  }
}
