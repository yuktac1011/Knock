import 'package:fl_chart/fl_chart.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/providers/alarm_provider.dart';
import '../../../../core/providers/ciso_mode_provider.dart';
import '../../../../core/services/notification_service.dart';
import '../../../../core/utils/biometric_service.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/cyber_button.dart';
import '../../../../shared/widgets/ecg_trust_widget.dart';
import '../../../../shared/widgets/glass_card.dart';
import '../../../../shared/widgets/status_pill.dart';
import '../../data/models/service_model.dart';
import '../providers/service_provider.dart';

class ServicesScreen extends ConsumerStatefulWidget {
  const ServicesScreen({super.key});

  @override
  ConsumerState<ServicesScreen> createState() => _ServicesScreenState();
}

class _ServicesScreenState extends ConsumerState<ServicesScreen> {
  String _selectedFilter = 'ALL'; // 'ALL', 'ACTIVE', 'QUARANTINED'

  void _showTrustDecayAndClaimsSheet(BuildContext context, ServiceIdentityModel service, bool isCisoMode) {
    HapticFeedback.selectionClick();

    final cisoNotifier = ref.read(cisoModeProvider.notifier);

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: AppTheme.elevatedDark,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (context) {
        return DraggableScrollableSheet(
          initialChildSize: 0.75,
          minChildSize: 0.5,
          maxChildSize: 0.9,
          expand: false,
          builder: (context, scrollController) {
            return SingleChildScrollView(
              controller: scrollController,
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        service.name,
                        style: const TextStyle(color: AppTheme.textPrimary, fontSize: 18, fontWeight: FontWeight.bold),
                      ),
                      StatusPill(
                        label: service.status.toUpperCase(),
                        type: service.statusType,
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),

                  // Section 1: Trust Score Decay History Chart
                  Text(
                    cisoNotifier.translate('24-Hour Trust Score Decay Curve', isCisoMode).toUpperCase(),
                    style: const TextStyle(color: AppTheme.textMuted, fontSize: 11, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    height: 160,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppTheme.primaryDark,
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(color: AppTheme.borderSubtle),
                    ),
                    child: LineChart(
                      LineChartData(
                        gridData: FlGridData(
                          show: true,
                          drawVerticalLine: false,
                          getDrawingHorizontalLine: (value) => FlLine(color: AppTheme.borderSubtle.withValues(alpha: 0.3), strokeWidth: 1),
                        ),
                        titlesData: const FlTitlesData(show: false),
                        borderData: FlBorderData(show: false),
                        minX: 0,
                        maxX: 24,
                        minY: 0,
                        maxY: 1.0,
                        lineBarsData: [
                          LineChartBarData(
                            spots: [
                              const FlSpot(0, 0.98),
                              const FlSpot(4, 0.95),
                              const FlSpot(8, 0.96),
                              const FlSpot(12, 0.92),
                              const FlSpot(16, 0.88),
                              FlSpot(20, service.trustScore * 0.9),
                              FlSpot(24, service.trustScore),
                            ],
                            isCurved: true,
                            color: service.status == 'quarantined'
                                ? AppTheme.accentDanger
                                : service.trustScore < 0.7
                                    ? AppTheme.accentWarning
                                    : AppTheme.tertiaryCyan,
                            barWidth: 3,
                            isStrokeCapRound: true,
                            dotData: const FlDotData(show: false),
                            belowBarData: BarAreaData(
                              show: true,
                              color: (service.status == 'quarantined' ? AppTheme.accentDanger : AppTheme.tertiaryCyan).withValues(alpha: 0.15),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),

                  const SizedBox(height: 20),

                  // Section 2: SPIFFE SVID Claims Inspector
                  Text(
                    cisoNotifier.translate('SPIFFE SVID Claims Inspector', isCisoMode).toUpperCase(),
                    style: const TextStyle(color: AppTheme.textMuted, fontSize: 11, fontWeight: FontWeight.bold),
                  ),
                  const SizedBox(height: 8),
                  Container(
                    width: double.infinity,
                    padding: const EdgeInsets.all(12),
                    decoration: BoxDecoration(
                      color: AppTheme.secondaryDark,
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: AppTheme.borderSubtle),
                    ),
                    child: Text(
                      '''{
  "sub": "${service.spiffeId}",
  "aud": ["nulltrust.mesh"],
  "iss": "spiffe://nulltrust/ca",
  "exp": ${DateTime.now().millisecondsSinceEpoch ~/ 1000 + service.svidExpirySeconds},
  "trust_domain": "nulltrust",
  "claims": {
    "namespace": "prod",
    "service_account": "${service.name}",
    "public_key_type": "Ed25519",
    "delegation_permitted": false
  }
}''',
                      style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 11, fontFamily: 'JetBrains Mono'),
                    ),
                  ),
                  const SizedBox(height: 20),
                ],
              ),
            );
          },
        );
      },
    );
  }

  void _showBreachProofDialog(BuildContext context, Map<String, dynamic> result, bool isCisoMode) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppTheme.elevatedDark,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Row(
          children: [
            Icon(Icons.gavel, color: AppTheme.accentDanger, size: 22),
            SizedBox(width: 8),
            Text('HTTP 403 FORBIDDEN', style: TextStyle(color: AppTheme.accentDanger, fontSize: 16, fontWeight: FontWeight.bold)),
          ],
        ),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'HTTP 403 FORBIDDEN — DE-PRIVILEGED CA PROOF:',
              style: TextStyle(color: AppTheme.textMuted, fontSize: 11, fontWeight: FontWeight.bold),
            ),
            const SizedBox(height: 8),
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AppTheme.primaryDark,
                borderRadius: BorderRadius.circular(8),
                border: Border.all(color: AppTheme.accentDanger.withValues(alpha: 0.4)),
              ),
              child: Text(
                result['reason'] ?? 'Registry holds no private key material to sign a valid identity on the caller\'s behalf (Mazu Model Proof).',
                style: const TextStyle(color: AppTheme.textPrimary, fontSize: 12, fontFamily: 'JetBrains Mono'),
              ),
            ),
          ],
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('DISMISS PROOF', style: TextStyle(color: AppTheme.tertiaryCyan)),
          ),
        ],
      ),
    );
  }

  Future<void> _handleQuarantineToggle(ServiceIdentityModel svc, bool isCurrentlyQuarantined) async {
    final authenticated = await ref.read(biometricServiceProvider).authenticate(
      reason: isCurrentlyQuarantined
          ? 'Authorize workload release from quarantine for ${svc.name}'
          : 'Authorize workload quarantine isolation for ${svc.name}',
    );
    if (!authenticated) return;

    if (isCurrentlyQuarantined) {
      await ref.read(serviceProvider.notifier).releaseService(svc.serviceId);
    } else {
      await ref.read(serviceProvider.notifier).quarantineService(svc.serviceId);
    }
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(serviceProvider);
    final notifier = ref.read(serviceProvider.notifier);
    final isCisoMode = ref.watch(cisoModeProvider);
    final cisoNotifier = ref.read(cisoModeProvider.notifier);

    final allServices = state.services;
    final quarantinedServices = allServices.where((s) => s.status.toLowerCase() == 'quarantined').toList();
    final activeServices = allServices.where((s) => s.status.toLowerCase() != 'quarantined').toList();

    List<ServiceIdentityModel> displayedServices = allServices;
    if (_selectedFilter == 'ACTIVE') {
      displayedServices = activeServices;
    } else if (_selectedFilter == 'QUARANTINED') {
      displayedServices = quarantinedServices;
    }

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.badge_outlined, color: AppTheme.tertiaryCyan, size: 20),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                cisoNotifier.translate('Service Identity Registry', isCisoMode),
                style: Theme.of(context).textTheme.titleLarge,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, size: 20),
            tooltip: 'Refresh Registry',
            onPressed: () => notifier.fetchServices(),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => notifier.fetchServices(),
        color: AppTheme.tertiaryCyan,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.only(bottom: 32),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // De-privileged CA Architecture & Breach Demo Button Card
              GlassCard(
                borderColor: AppTheme.accentDanger.withValues(alpha: 0.5),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(Icons.shield_moon_outlined, color: AppTheme.accentDanger, size: 20),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Text(
                            cisoNotifier.translate('Breach Demo: Test Unauthorized Issuance', isCisoMode),
                            style: const TextStyle(
                              color: AppTheme.textPrimary,
                              fontWeight: FontWeight.bold,
                              fontSize: 15,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      'Trigger a live unauthorized identity issuance attempt to demonstrate de-privileged CA key isolation.',
                      style: Theme.of(context).textTheme.bodyMedium,
                    ),
                    const SizedBox(height: 12),
                    CyberButton(
                      label: 'Test Unauthorized Issuance',
                      icon: Icons.gavel,
                      variant: CyberButtonVariant.danger,
                      isLoading: state.isLoading,
                      onPressed: () async {
                        HapticFeedback.heavyImpact();
                        ref.read(alarmStateProvider.notifier).trigger403Alarm(
                          sourceService: 'payments-service',
                          targetService: 'shadow-db',
                          reason: 'HTTP 403 Forbidden - Control plane holds no private keys to sign forged identity (Mazu Model Proof)',
                        );
                        ref.read(notificationStateProvider.notifier).triggerDemoAlert(
                          sourceService: 'payments-service',
                          targetService: 'shadow-db',
                          incidentId: 'breach-attempt-001',
                        );
                        await notifier.testControlPlaneBreach();
                        if (context.mounted && state.lastBreachTestResult != null) {
                          _showBreachProofDialog(context, state.lastBreachTestResult!, isCisoMode);
                        }
                      },
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 12),

              // Filter Chips Row
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(
                    children: [
                      _FilterChipItem(
                        label: 'ALL (${allServices.length})',
                        isSelected: _selectedFilter == 'ALL',
                        onTap: () => setState(() => _selectedFilter = 'ALL'),
                      ),
                      const SizedBox(width: 8),
                      _FilterChipItem(
                        label: 'ACTIVE (${activeServices.length})',
                        isSelected: _selectedFilter == 'ACTIVE',
                        onTap: () => setState(() => _selectedFilter = 'ACTIVE'),
                      ),
                      const SizedBox(width: 8),
                      _FilterChipItem(
                        label: 'QUARANTINED (${quarantinedServices.length})',
                        isSelected: _selectedFilter == 'QUARANTINED',
                        chipColor: AppTheme.accentDanger,
                        onTap: () => setState(() => _selectedFilter = 'QUARANTINED'),
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 12),

              // QUARANTINED SERVICES SECTION
              if ((_selectedFilter == 'ALL' || _selectedFilter == 'QUARANTINED') && quarantinedServices.isNotEmpty) ...[
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                  child: Row(
                    children: [
                      const Icon(Icons.lock, color: AppTheme.accentDanger, size: 16),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          cisoNotifier.translate('QUARANTINED & ISOLATED WORKLOADS (${quarantinedServices.length})', isCisoMode),
                          style: const TextStyle(color: AppTheme.accentDanger, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 0.8),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ),
                ...quarantinedServices.map((svc) => _ServiceIdentityCardItem(
                      service: svc,
                      isCisoMode: isCisoMode,
                      onTapCard: () => _showTrustDecayAndClaimsSheet(context, svc, isCisoMode),
                      onQuarantineToggle: () => _handleQuarantineToggle(svc, true),
                    )),
                const SizedBox(height: 12),
              ],

              // ACTIVE & PROTECTED SERVICES SECTION
              if ((_selectedFilter == 'ALL' || _selectedFilter == 'ACTIVE') && activeServices.isNotEmpty) ...[
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                  child: Row(
                    children: [
                      const Icon(Icons.verified_user, color: AppTheme.accentSuccess, size: 16),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          cisoNotifier.translate('ACTIVE & PROTECTED WORKLOADS (${activeServices.length})', isCisoMode),
                          style: const TextStyle(color: AppTheme.accentSuccess, fontSize: 11, fontWeight: FontWeight.bold, letterSpacing: 0.8),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                    ],
                  ),
                ),
                ...activeServices.map((svc) => _ServiceIdentityCardItem(
                      service: svc,
                      isCisoMode: isCisoMode,
                      onTapCard: () => _showTrustDecayAndClaimsSheet(context, svc, isCisoMode),
                      onQuarantineToggle: () => _handleQuarantineToggle(svc, false),
                    )),
              ],

              if (displayedServices.isEmpty)
                const Padding(
                  padding: EdgeInsets.all(32),
                  child: Center(
                    child: Text('No services found matching current filter.', style: TextStyle(color: AppTheme.textMuted)),
                  ),
                ),
            ],
          ),
        ),
      ),
    );
  }
}

class _FilterChipItem extends StatelessWidget {
  final String label;
  final bool isSelected;
  final VoidCallback onTap;
  final Color chipColor;

  const _FilterChipItem({
    required this.label,
    required this.isSelected,
    required this.onTap,
    this.chipColor = AppTheme.tertiaryCyan,
  });

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(20),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
        decoration: BoxDecoration(
          color: isSelected ? chipColor.withValues(alpha: 0.2) : AppTheme.secondaryDark,
          borderRadius: BorderRadius.circular(20),
          border: Border.all(
            color: isSelected ? chipColor : AppTheme.borderSubtle,
            width: isSelected ? 1.5 : 1.0,
          ),
        ),
        child: Text(
          label,
          style: TextStyle(
            color: isSelected ? chipColor : AppTheme.textSecondary,
            fontSize: 11,
            fontWeight: isSelected ? FontWeight.bold : FontWeight.w500,
          ),
        ),
      ),
    );
  }
}

class _ServiceIdentityCardItem extends StatelessWidget {
  final ServiceIdentityModel service;
  final bool isCisoMode;
  final VoidCallback onTapCard;
  final VoidCallback onQuarantineToggle;

  const _ServiceIdentityCardItem({
    required this.service,
    required this.isCisoMode,
    required this.onTapCard,
    required this.onQuarantineToggle,
  });

  @override
  Widget build(BuildContext context) {
    final isQuarantined = service.status.toLowerCase() == 'quarantined';
    final isFlagged = service.status.toLowerCase() == 'flagged';

    Color cardBorder = AppTheme.borderSubtle;
    if (isQuarantined) cardBorder = AppTheme.accentDanger;
    if (isFlagged) cardBorder = AppTheme.accentWarning;

    return GestureDetector(
      onTap: onTapCard,
      child: GlassCard(
        padding: const EdgeInsets.all(14),
        borderColor: cardBorder,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 8,
                            height: 8,
                            decoration: BoxDecoration(
                              color: isQuarantined
                                  ? AppTheme.accentDanger
                                  : isFlagged
                                      ? AppTheme.accentWarning
                                      : AppTheme.accentSuccess,
                              shape: BoxShape.circle,
                            ),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              service.name,
                              style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                                    fontWeight: FontWeight.bold,
                                  ),
                              overflow: TextOverflow.ellipsis,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 2),
                      Text(
                        service.spiffeId,
                        style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 10, fontFamily: 'JetBrains Mono'),
                        overflow: TextOverflow.ellipsis,
                      ),
                    ],
                  ),
                ),
                StatusPill(
                  label: service.status.toUpperCase(),
                  type: service.statusType,
                ),
              ],
            ),
            const SizedBox(height: 12),

            // Continuous Trust Decay Bar & Heartbeat Waveform
            Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          const Text('TRUST DECAY SCORE', style: TextStyle(color: AppTheme.textMuted, fontSize: 9, fontWeight: FontWeight.bold)),
                          Text(
                            '${(service.trustScore * 100).toInt()}%',
                            style: TextStyle(
                              color: isQuarantined
                                  ? AppTheme.accentDanger
                                  : service.trustScore < 0.7
                                      ? AppTheme.accentWarning
                                      : AppTheme.accentSuccess,
                              fontSize: 11,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 4),
                      ClipRRect(
                        borderRadius: BorderRadius.circular(4),
                        child: LinearProgressIndicator(
                          value: service.trustScore,
                          minHeight: 5,
                          backgroundColor: AppTheme.primaryDark,
                          valueColor: AlwaysStoppedAnimation(
                            isQuarantined
                                ? AppTheme.accentDanger
                                : service.trustScore < 0.7
                                    ? AppTheme.accentWarning
                                    : AppTheme.accentSuccess,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16),
                SizedBox(
                  width: 80,
                  height: 28,
                  child: ECGTrustWidget(
                    trustScore: service.trustScore,
                    isQuarantined: isQuarantined,
                    height: 28,
                  ),
                ),
              ],
            ),

            const SizedBox(height: 10),

            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  'SVID Expiry: ${service.svidExpirySeconds}s',
                  style: const TextStyle(color: AppTheme.textMuted, fontSize: 10),
                ),
                InkWell(
                  onTap: () {
                    HapticFeedback.mediumImpact();
                    onQuarantineToggle();
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: (isQuarantined ? AppTheme.accentSuccess : AppTheme.accentDanger).withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: isQuarantined ? AppTheme.accentSuccess : AppTheme.accentDanger),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(
                          isQuarantined ? Icons.lock_open : Icons.lock,
                          color: isQuarantined ? AppTheme.accentSuccess : AppTheme.accentDanger,
                          size: 12,
                        ),
                        const SizedBox(width: 4),
                        Text(
                          isQuarantined ? 'RELEASE WORKLOAD' : 'QUARANTINE WORKLOAD',
                          style: TextStyle(
                            color: isQuarantined ? AppTheme.accentSuccess : AppTheme.accentDanger,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
