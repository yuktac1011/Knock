import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../../core/providers/alarm_provider.dart';
import '../../../../core/providers/ciso_mode_provider.dart';
import '../../../../core/services/notification_service.dart';
import '../../../../core/theme/app_theme.dart';
import '../../../../shared/widgets/cyber_button.dart';
import '../../../../shared/widgets/ecg_trust_widget.dart';
import '../../../../shared/widgets/glass_card.dart';
import '../../data/models/mesh_models.dart';
import '../providers/mesh_provider.dart';

class MeshScreen extends ConsumerStatefulWidget {
  final Function(int index)? onNavigateTab;

  const MeshScreen({super.key, this.onNavigateTab});

  @override
  ConsumerState<MeshScreen> createState() => _MeshScreenState();
}

class _MeshScreenState extends ConsumerState<MeshScreen> with SingleTickerProviderStateMixin {
  late AnimationController _pulseController;

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1200),
    )..repeat(reverse: true);
  }

  @override
  void dispose() {
    _pulseController.dispose();
    super.dispose();
  }

  Map<String, Offset> _calculateNodePositions(Size size) {
    final w = size.width;
    final h = size.height;
    return {
      'frontend-gateway': Offset(w * 0.22, h * 0.24),
      'auth-service': Offset(w * 0.50, h * 0.18),
      'payments-service': Offset(w * 0.40, h * 0.52),
      'user-db': Offset(w * 0.78, h * 0.32),
      'shadow-db': Offset(w * 0.74, h * 0.76),
      'analytics-worker': Offset(w * 0.24, h * 0.76),
    };
  }

  void _showNodeTelemetrySheet(BuildContext context, String nodeName, bool isCisoMode) {
    HapticFeedback.selectionClick();
    double trustScore = 0.95;
    double latency = 3.2;
    int svidExpiry = 42;
    String status = 'ACTIVE';
    Color statusColor = AppTheme.accentSuccess;

    if (nodeName == 'payments-service') {
      trustScore = 0.62;
      latency = 11.4;
      status = 'FLAGGED';
      statusColor = AppTheme.accentWarning;
    } else if (nodeName == 'shadow-db') {
      trustScore = 0.00;
      latency = 0.0;
      status = 'QUARANTINED';
      statusColor = AppTheme.accentDanger;
    }

    final cisoNotifier = ref.read(cisoModeProvider.notifier);

    showModalBottomSheet(
      context: context,
      backgroundColor: AppTheme.elevatedDark,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (context) {
        return Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(color: statusColor, shape: BoxShape.circle),
                      ),
                      const SizedBox(width: 8),
                      Text(
                        nodeName,
                        style: const TextStyle(
                          color: AppTheme.textPrimary,
                          fontSize: 18,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                    ],
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: statusColor.withValues(alpha: 0.15),
                      borderRadius: BorderRadius.circular(6),
                      border: Border.all(color: statusColor),
                    ),
                    child: Text(
                      status,
                      style: TextStyle(color: statusColor, fontSize: 11, fontWeight: FontWeight.bold),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Text(
                cisoNotifier.translate('SPIFFE ID', isCisoMode).toUpperCase(),
                style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 2),
              Text(
                'spiffe://nulltrust/ns/prod/sa/$nodeName',
                style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 12, fontFamily: 'JetBrains Mono'),
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        cisoNotifier.translate('Trust Score', isCisoMode).toUpperCase(),
                        style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${(trustScore * 100).toInt()}%',
                        style: TextStyle(color: statusColor, fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        cisoNotifier.translate('P95 LATENCY', isCisoMode),
                        style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${latency.toStringAsFixed(1)} ms',
                        style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        '${cisoNotifier.translate('SVID', isCisoMode)} EXPIRY',
                        style: const TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
                      ),
                      Text(
                        '${svidExpiry}s',
                        style: const TextStyle(color: AppTheme.textPrimary, fontSize: 20, fontWeight: FontWeight.bold),
                      ),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 16),
              const Text(
                'LIVE WORKLOAD HEARTBEAT WAVEFORM',
                style: TextStyle(color: AppTheme.textMuted, fontSize: 10, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 6),
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: AppTheme.primaryDark,
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: AppTheme.borderSubtle),
                ),
                child: ECGTrustWidget(
                  trustScore: trustScore,
                  isQuarantined: status == 'QUARANTINED',
                  height: 40,
                ),
              ),
              const SizedBox(height: 20),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final state = ref.watch(meshProvider);
    final notifier = ref.read(meshProvider.notifier);
    final isCisoMode = ref.watch(cisoModeProvider);
    final cisoNotifier = ref.read(cisoModeProvider.notifier);

    return Scaffold(
      appBar: AppBar(
        title: Row(
          children: [
            const Icon(Icons.hub_outlined, color: AppTheme.tertiaryCyan, size: 20),
            const SizedBox(width: 10),
            Expanded(
              child: Text(
                cisoNotifier.translate('Mesh Topology', isCisoMode),
                style: Theme.of(context).textTheme.titleLarge,
                overflow: TextOverflow.ellipsis,
              ),
            ),
          ],
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh, size: 20),
            tooltip: 'Refresh Telemetry',
            onPressed: () => notifier.fetchMeshOverview(),
          ),
        ],
      ),
      body: RefreshIndicator(
        onRefresh: () => notifier.fetchMeshOverview(),
        color: AppTheme.tertiaryCyan,
        child: SingleChildScrollView(
          physics: const AlwaysScrollableScrollPhysics(),
          padding: const EdgeInsets.only(bottom: 32),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Header Summary Metrics Gauge Card
              GlassCard(
                padding: const EdgeInsets.symmetric(vertical: 14, horizontal: 12),
                child: Row(
                  children: [
                    Expanded(
                      child: _MetricGaugeItem(
                        label: cisoNotifier.translate('P95 LATENCY', isCisoMode),
                        value: '${state.latency?.p95Ms.toStringAsFixed(1) ?? '4.8'} ms',
                        subtitle: '≤ ${state.latency?.targetMaxMs.toInt() ?? 15}ms target',
                        valueColor: AppTheme.tertiaryCyan,
                      ),
                    ),
                    Container(width: 1, height: 36, color: AppTheme.borderSubtle),
                    Expanded(
                      child: _MetricGaugeItem(
                        label: cisoNotifier.translate('DETECTION RATE', isCisoMode),
                        value: '${((state.detection?.lateralMovementDetectionRate ?? 0.942) * 100).toStringAsFixed(1)}%',
                        subtitle: '> 90.0% target',
                        valueColor: AppTheme.accentSuccess,
                      ),
                    ),
                    Container(width: 1, height: 36, color: AppTheme.borderSubtle),
                    Expanded(
                      child: _MetricGaugeItem(
                        label: cisoNotifier.translate('FALSE POSITIVE', isCisoMode),
                        value: '${((state.detection?.falsePositiveRate ?? 0.021) * 100).toStringAsFixed(1)}%',
                        subtitle: '< 5.0% target',
                        valueColor: AppTheme.accentWarning,
                      ),
                    ),
                  ],
                ),
              ),

              const SizedBox(height: 12),

              // Interactive Topology Graph Header
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      cisoNotifier.translate('SERVICE CALL GRAPH TOPOLOGY', isCisoMode),
                      style: Theme.of(context).textTheme.labelSmall,
                    ),
                    if (state.isLoading)
                      const SizedBox(
                        width: 14,
                        height: 14,
                        child: CircularProgressIndicator(
                          strokeWidth: 2,
                          valueColor: AlwaysStoppedAnimation(AppTheme.tertiaryCyan),
                        ),
                      ),
                  ],
                ),
              ),

              const SizedBox(height: 6),

              // Force Graph Visualizer Canvas
              LayoutBuilder(
                builder: (context, constraints) {
                  final canvasWidth = constraints.maxWidth - 32;
                  final canvasSize = Size(canvasWidth, 270);
                  final nodes = _calculateNodePositions(canvasSize);

                  return GestureDetector(
                    onTapUp: (details) {
                      final localPos = details.localPosition;
                      nodes.forEach((name, pos) {
                        if ((pos - localPos).distance <= 28) {
                          _showNodeTelemetrySheet(context, name, isCisoMode);
                        }
                      });
                    },
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 16),
                      height: 270,
                      decoration: BoxDecoration(
                        color: AppTheme.secondaryDark,
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(color: AppTheme.borderSubtle),
                      ),
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(12),
                        child: AnimatedBuilder(
                          animation: _pulseController,
                          builder: (context, child) {
                            return CustomPaint(
                              size: canvasSize,
                              painter: MeshGraphPainter(
                                edges: state.edges,
                                pulseProgress: _pulseController.value,
                                nodePositions: nodes,
                              ),
                            );
                          },
                        ),
                      ),
                    ),
                  );
                },
              ),

              const SizedBox(height: 12),

              // Topology Legend
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: Wrap(
                  spacing: 12,
                  runSpacing: 8,
                  alignment: WrapAlignment.center,
                  children: [
                    _LegendBadge(color: AppTheme.accentSuccess, label: cisoNotifier.translate('Normal mTLS', isCisoMode)),
                    _LegendBadge(color: AppTheme.accentWarning, label: cisoNotifier.translate('Degraded Trust', isCisoMode)),
                    _LegendBadge(color: AppTheme.accentDanger, label: cisoNotifier.translate('Lateral Block (Pulsing)', isCisoMode)),
                  ],
                ),
              ),

              const SizedBox(height: 16),

              // Attack Simulation Card
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16),
                child: GlassCard(
                  borderColor: AppTheme.borderSubtle,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const Icon(Icons.play_circle_fill_outlined, color: AppTheme.tertiaryCyan, size: 18),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              cisoNotifier.translate('Breach Scenario Simulation', isCisoMode),
                              style: const TextStyle(
                                color: AppTheme.textPrimary,
                                fontWeight: FontWeight.w600,
                                fontSize: 14,
                              ),
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Simulate a lateral movement attack (payments-service ➔ shadow-db) to demonstrate graph topology detection live.',
                        style: Theme.of(context).textTheme.bodyMedium,
                      ),
                      const SizedBox(height: 12),
                      CyberButton(
                        label: cisoNotifier.translate('Run Attack Simulation', isCisoMode),
                        icon: Icons.flash_on,
                        variant: CyberButtonVariant.danger,
                        isLoading: state.isLoading,
                        onPressed: () {
                          HapticFeedback.heavyImpact();
                          ref.read(alarmStateProvider.notifier).trigger403Alarm(
                            sourceService: 'payments-service',
                            targetService: 'shadow-db',
                            reason: 'BLOCKED: Structurally unreachable lateral movement attempt detected (anomaly: 0.95)',
                          );
                          ref.read(notificationStateProvider.notifier).triggerDemoAlert(
                            sourceService: 'payments-service',
                            targetService: 'shadow-db',
                            incidentId: 'attack-sim-001',
                          );
                          notifier.triggerAttackSimulation();
                        },
                      ),
                    ],
                  ),
                ),
              ),

              const SizedBox(height: 8),

              // Observed Edges List Header
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                child: Text(
                  cisoNotifier.translate('OBSERVED SERVICE CALL EDGES (${state.edges.length})', isCisoMode),
                  style: Theme.of(context).textTheme.labelSmall,
                ),
              ),

              ...state.edges.map((MeshCallEdge edge) => GestureDetector(
                    onTap: () {
                      if (!edge.isBaselineEdge || edge.status == 'blocked') {
                        HapticFeedback.heavyImpact();
                        if (widget.onNavigateTab != null) {
                          widget.onNavigateTab!(1); // Navigate to Incidents tab
                        }
                      }
                    },
                    child: GlassCard(
                      padding: const EdgeInsets.all(12),
                      borderColor: edge.isBaselineEdge ? AppTheme.borderSubtle : AppTheme.accentDanger,
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child: Row(
                              children: [
                                Icon(
                                  edge.isBaselineEdge ? Icons.swap_horiz : Icons.warning_amber_rounded,
                                  color: edge.isBaselineEdge ? AppTheme.tertiaryCyan : AppTheme.accentDanger,
                                  size: 18,
                                ),
                                const SizedBox(width: 10),
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        '${edge.source} ➔ ${edge.dest}',
                                        style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                                              fontWeight: FontWeight.w600,
                                              fontSize: 13,
                                            ),
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        edge.isBaselineEdge
                                            ? 'Baseline mTLS edge • ${edge.callCount} calls'
                                            : cisoNotifier.translate('Critical: Novel Edge detected! Tap to open incident.', isCisoMode),
                                        style: TextStyle(
                                          color: edge.isBaselineEdge ? AppTheme.textMuted : AppTheme.accentDanger,
                                          fontSize: 11,
                                        ),
                                        overflow: TextOverflow.ellipsis,
                                      ),
                                    ],
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(width: 8),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                            decoration: BoxDecoration(
                              color: (edge.isBaselineEdge ? AppTheme.accentSuccess : AppTheme.accentDanger).withValues(alpha: 0.12),
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              edge.isBaselineEdge ? 'NORMAL' : 'BLOCKED',
                              style: TextStyle(
                                color: edge.isBaselineEdge ? AppTheme.accentSuccess : AppTheme.accentDanger,
                                fontSize: 10,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  )),
            ],
          ),
        ),
      ),
    );
  }
}

class _MetricGaugeItem extends StatelessWidget {
  final String label;
  final String value;
  final String subtitle;
  final Color valueColor;

  const _MetricGaugeItem({
    required this.label,
    required this.value,
    required this.subtitle,
    required this.valueColor,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(
          label,
          style: const TextStyle(color: AppTheme.textMuted, fontSize: 9, fontWeight: FontWeight.bold),
          overflow: TextOverflow.ellipsis,
        ),
        const SizedBox(height: 4),
        Text(
          value,
          style: TextStyle(color: valueColor, fontSize: 16, fontWeight: FontWeight.w700),
        ),
        const SizedBox(height: 2),
        Text(
          subtitle,
          style: const TextStyle(color: AppTheme.textMuted, fontSize: 10),
          overflow: TextOverflow.ellipsis,
        ),
      ],
    );
  }
}

class _LegendBadge extends StatelessWidget {
  final Color color;
  final String label;

  const _LegendBadge({required this.color, required this.label});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Container(
          width: 8,
          height: 8,
          decoration: BoxDecoration(
            color: color,
            shape: BoxShape.circle,
            boxShadow: [
              BoxShadow(color: color.withValues(alpha: 0.6), blurRadius: 4, spreadRadius: 1),
            ],
          ),
        ),
        const SizedBox(width: 6),
        Text(label, style: const TextStyle(color: AppTheme.textSecondary, fontSize: 11, fontWeight: FontWeight.w500)),
      ],
    );
  }
}

class MeshGraphPainter extends CustomPainter {
  final List<MeshCallEdge> edges;
  final double pulseProgress;
  final Map<String, Offset> nodePositions;

  MeshGraphPainter({
    required this.edges,
    required this.pulseProgress,
    required this.nodePositions,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);

    // Draw background grid lines
    final gridPaint = Paint()
      ..color = AppTheme.borderSubtle.withValues(alpha: 0.15)
      ..strokeWidth = 1;

    for (double i = 0; i < size.width; i += 24) {
      canvas.drawLine(Offset(i, 0), Offset(i, size.height), gridPaint);
    }
    for (double i = 0; i < size.height; i += 24) {
      canvas.drawLine(Offset(0, i), Offset(size.width, i), gridPaint);
    }

    // Draw call graph edges
    for (final edge in edges) {
      final srcPos = nodePositions[edge.source] ?? center;
      final dstPos = nodePositions[edge.dest] ?? center;

      final isNovel = !edge.isBaselineEdge;
      Color edgeColor = AppTheme.accentSuccess; // Emerald
      if (isNovel || edge.status == 'blocked') {
        edgeColor = AppTheme.accentDanger; // Red
      } else if (edge.status == 'flagged') {
        edgeColor = AppTheme.accentWarning; // Amber
      }

      final edgePaint = Paint()
        ..color = isNovel ? edgeColor.withValues(alpha: 0.6 + pulseProgress * 0.4) : edgeColor.withValues(alpha: 0.5)
        ..strokeWidth = isNovel ? (2.0 + pulseProgress * 1.2) : 1.5
        ..style = PaintingStyle.stroke;

      canvas.drawLine(srcPos, dstPos, edgePaint);

      // Pulsing glow for red edges
      if (isNovel) {
        final redGlowPaint = Paint()
          ..color = AppTheme.accentDanger.withValues(alpha: 0.25 * pulseProgress)
          ..strokeWidth = 5.0 + pulseProgress * 4.0
          ..style = PaintingStyle.stroke;
        canvas.drawLine(srcPos, dstPos, redGlowPaint);
      }

      // Directional indicator dot
      final midPoint = Offset((srcPos.dx + dstPos.dx) / 2, (srcPos.dy + dstPos.dy) / 2);
      final arrowPaint = Paint()..color = edgeColor;
      canvas.drawCircle(midPoint, isNovel ? (3.5 + pulseProgress * 1.5) : 2.5, arrowPaint);
    }

    // Draw Nodes
    final nodeBgPaint = Paint()..color = AppTheme.secondaryDark;
    final textPainter = TextPainter(textDirection: TextDirection.ltr);

    nodePositions.forEach((name, pos) {
      final isQuarantined = name == 'shadow-db';
      final isFlagged = name == 'payments-service';

      Color borderCol = AppTheme.tertiaryCyan;
      if (isQuarantined) borderCol = AppTheme.accentDanger;
      if (isFlagged) borderCol = AppTheme.accentWarning;

      final nodeBorderPaint = Paint()
        ..color = borderCol
        ..strokeWidth = 2.0
        ..style = PaintingStyle.stroke;

      // Draw node circle
      canvas.drawCircle(pos, 13, nodeBgPaint);
      canvas.drawCircle(pos, 13, nodeBorderPaint);

      // Draw subtle halo for flagged/quarantined nodes
      if (isQuarantined || isFlagged) {
        final glowPaint = Paint()
          ..color = borderCol.withValues(alpha: 0.2 + pulseProgress * 0.2)
          ..strokeWidth = 3.0 + pulseProgress * 2.0
          ..style = PaintingStyle.stroke;
        canvas.drawCircle(pos, 17, glowPaint);
      }

      // Format short label for visual clarity
      String displayName = name;
      if (name.endsWith('-service')) displayName = name.replaceAll('-service', '-svc');
      if (name.endsWith('-worker')) displayName = name.replaceAll('-worker', '-wrk');

      textPainter.text = TextSpan(
        text: displayName,
        style: TextStyle(
          color: isQuarantined ? AppTheme.accentDanger : AppTheme.textPrimary,
          fontSize: 9.5,
          fontWeight: FontWeight.w600,
        ),
      );
      textPainter.layout();

      // Clamp text position so it stays within canvas horizontal bounds
      double textX = pos.dx - (textPainter.width / 2);
      if (textX < 4) textX = 4;
      if (textX + textPainter.width > size.width - 4) textX = size.width - textPainter.width - 4;

      textPainter.paint(canvas, Offset(textX, pos.dy + 15));
    });
  }

  @override
  bool shouldRepaint(covariant MeshGraphPainter oldDelegate) =>
      oldDelegate.pulseProgress != pulseProgress ||
      oldDelegate.edges != edges ||
      oldDelegate.nodePositions != nodePositions;
}
