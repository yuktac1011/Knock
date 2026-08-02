import '../../../../shared/widgets/status_pill.dart';

class ServiceIdentityModel {
  final String serviceId;
  final String name;
  final String publicKey;
  final String? svid;
  final String status; // active, flagged, quarantined, revoked
  final String registeredAt;
  final Map<String, dynamic> metadataInfo;
  final double trustScore;

  ServiceIdentityModel({
    required this.serviceId,
    required this.name,
    required this.publicKey,
    this.svid,
    required this.status,
    required this.registeredAt,
    required this.metadataInfo,
    this.trustScore = 1.0,
  });

  String get spiffeId => 'spiffe://nulltrust/ns/prod/sa/$name';
  int get svidExpirySeconds => status == 'quarantined' ? 0 : 42;
  
  StatusType get statusType {
    if (status == 'quarantined') return StatusType.quarantined;
    if (status == 'flagged') return StatusType.flagged;
    return StatusType.active;
  }

  factory ServiceIdentityModel.fromJson(Map<String, dynamic> json) {
    return ServiceIdentityModel(
      serviceId: json['service_id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      publicKey: json['public_key']?.toString() ?? '',
      svid: json['svid']?.toString() ?? json['expires_at']?.toString(),
      status: json['status']?.toString().toLowerCase() ?? 'active',
      registeredAt: json['registered_at']?.toString() ?? '',
      metadataInfo: Map<String, dynamic>.from(json['metadata_info'] ?? {}),
      trustScore: (json['trust_score'] as num?)?.toDouble() ?? 1.0,
    );
  }

  ServiceIdentityModel copyWith({double? trustScore, String? status}) {
    return ServiceIdentityModel(
      serviceId: serviceId,
      name: name,
      publicKey: publicKey,
      svid: svid,
      status: status ?? this.status,
      registeredAt: registeredAt,
      metadataInfo: metadataInfo,
      trustScore: trustScore ?? this.trustScore,
    );
  }
}

class TrustScoreModel {
  final String serviceId;
  final double currentScore;
  final String lastUpdatedAt;
  final int decayEvents;

  TrustScoreModel({
    required this.serviceId,
    required this.currentScore,
    required this.lastUpdatedAt,
    required this.decayEvents,
  });

  factory TrustScoreModel.fromJson(Map<String, dynamic> json) {
    return TrustScoreModel(
      serviceId: json['service_id']?.toString() ?? '',
      currentScore: (json['current_score'] as num?)?.toDouble() ?? 1.0,
      lastUpdatedAt: json['last_updated_at']?.toString() ?? '',
      decayEvents: (json['decay_events'] as num?)?.toInt() ?? 0,
    );
  }
}
