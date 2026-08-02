class IncidentModel {
  final String incidentId;
  final String status;
  final String openedAt;
  final String sourceService;
  final String targetService;
  final double anomalyScore;
  final String reason;
  final List<String> triggeringEventIds;
  final List<String> actionsTaken;

  IncidentModel({
    required this.incidentId,
    required this.status,
    required this.openedAt,
    required this.sourceService,
    required this.targetService,
    required this.anomalyScore,
    required this.reason,
    required this.triggeringEventIds,
    required this.actionsTaken,
  });

  factory IncidentModel.fromJson(Map<String, dynamic> json) {
    String src = json['source_service'] ?? json['source'] ?? 'payments-service';
    String dst = json['target_service'] ?? json['dest_service'] ?? json['target'] ?? 'shadow-db';
    double score = (json['anomaly_score'] as num?)?.toDouble() ?? 0.88;
    String reasonStr = json['reason'] ?? 'BLOCKED: Structurally unreachable lateral movement attempt detected';

    return IncidentModel(
      incidentId: json['incident_id'] ?? '',
      status: json['status'] ?? 'open',
      openedAt: json['opened_at'] ?? DateTime.now().toIso8601String(),
      sourceService: src,
      targetService: dst,
      anomalyScore: score,
      reason: reasonStr,
      triggeringEventIds: List<String>.from(json['triggering_event_ids'] ?? []),
      actionsTaken: List<String>.from(json['actions_taken'] ?? []),
    );
  }
}
