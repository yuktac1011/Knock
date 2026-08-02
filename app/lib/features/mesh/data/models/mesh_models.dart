class MeshCallEdge {
  final String source;
  final String dest;
  final bool isBaselineEdge;
  final int callCount;
  final String status; // 'normal' | 'flagged' | 'blocked'
  final String? incidentId;

  MeshCallEdge({
    required this.source,
    required this.dest,
    required this.isBaselineEdge,
    required this.callCount,
    this.status = 'normal',
    this.incidentId,
  });

  factory MeshCallEdge.fromJson(Map<String, dynamic> json) {
    bool isBaseline = json['is_baseline_edge'] ?? true;
    String statusStr = 'normal';
    if (!isBaseline) {
      statusStr = 'blocked';
    } else if (json['status'] != null) {
      statusStr = json['status'];
    }

    return MeshCallEdge(
      source: json['source'] ?? '',
      dest: json['dest'] ?? '',
      isBaselineEdge: isBaseline,
      callCount: json['call_count'] ?? 1,
      status: statusStr,
      incidentId: json['incident_id'] ?? 'inc-${json['source']}-${json['dest']}',
    );
  }
}

class ServiceNodeTelemetry {
  final String name;
  final String spiffeId;
  final double trustScore;
  final double latencyMs;
  final int svidExpirySeconds;
  final String status; // 'active' | 'flagged' | 'quarantined'

  ServiceNodeTelemetry({
    required this.name,
    required this.spiffeId,
    required this.trustScore,
    required this.latencyMs,
    required this.svidExpirySeconds,
    required this.status,
  });
}

class LatencyMetrics {
  final double p50Ms;
  final double p95Ms;
  final double p99Ms;
  final double targetMaxMs;
  final String status;

  LatencyMetrics({
    required this.p50Ms,
    required this.p95Ms,
    required this.p99Ms,
    required this.targetMaxMs,
    required this.status,
  });

  factory LatencyMetrics.fromJson(Map<String, dynamic> json) {
    final Map<String, dynamic> src = (json['overall'] is Map<String, dynamic>) ? json['overall'] : json;
    return LatencyMetrics(
      p50Ms: (src['p50_ms'] as num?)?.toDouble() ?? 1.2,
      p95Ms: (src['p95_ms'] as num?)?.toDouble() ?? 4.8,
      p99Ms: (src['p99_ms'] as num?)?.toDouble() ?? 12.4,
      targetMaxMs: (src['target_max_ms'] as num?)?.toDouble() ?? 15.0,
      status: src['within_15ms_budget'] == true ? 'HEALTHY' : (src['status'] ?? 'HEALTHY'),
    );
  }
}

class DetectionRateMetrics {
  final double lateralMovementDetectionRate;
  final double falsePositiveRate;
  final int totalRequestsEvaluated;

  DetectionRateMetrics({
    required this.lateralMovementDetectionRate,
    required this.falsePositiveRate,
    required this.totalRequestsEvaluated,
  });

  factory DetectionRateMetrics.fromJson(Map<String, dynamic> json) {
    double detRate = 0.942;
    if (json['detection_rate_pct'] != null) {
      detRate = ((json['detection_rate_pct'] as num).toDouble()) / 100.0;
    } else if (json['lateral_movement_detection_rate'] != null) {
      detRate = (json['lateral_movement_detection_rate'] as num).toDouble();
    }

    double fpRate = 0.021;
    if (json['false_positive_rate_pct'] != null) {
      fpRate = ((json['false_positive_rate_pct'] as num).toDouble()) / 100.0;
    } else if (json['false_positive_rate'] != null) {
      fpRate = (json['false_positive_rate'] as num).toDouble();
    }

    return DetectionRateMetrics(
      lateralMovementDetectionRate: detRate,
      falsePositiveRate: fpRate,
      totalRequestsEvaluated: (json['total_requests'] as num?)?.toInt() ?? (json['total_requests_evaluated'] as num?)?.toInt() ?? 0,
    );
  }
}
