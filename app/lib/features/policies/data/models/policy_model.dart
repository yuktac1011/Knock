class PolicyModel {
  final String policyId;
  final String name;
  final String regoSource;
  final List<String> conditions;
  final int version;
  final String status; // draft, simulated, active
  final String? ed25519Signature;
  final bool signatureVerified;

  PolicyModel({
    required this.policyId,
    required this.name,
    required this.regoSource,
    required this.conditions,
    required this.version,
    required this.status,
    this.ed25519Signature,
    required this.signatureVerified,
  });

  factory PolicyModel.fromJson(Map<String, dynamic> json) {
    return PolicyModel(
      policyId: json['policy_id']?.toString() ?? '',
      name: json['name']?.toString() ?? '',
      regoSource: json['rego_source']?.toString() ?? '',
      conditions: List<String>.from(json['conditions'] ?? []),
      version: (json['version'] as num?)?.toInt() ?? 1,
      status: json['status']?.toString().toLowerCase() ?? 'draft',
      ed25519Signature: json['ed25519_signature']?.toString(),
      signatureVerified: json['signature_verified'] ?? false,
    );
  }
}

class PolicySimulationModel {
  final int wouldBlockCount;
  final int wouldFlagCount;
  final List<String> sampleBlockedEvents;

  PolicySimulationModel({
    required this.wouldBlockCount,
    required this.wouldFlagCount,
    required this.sampleBlockedEvents,
  });

  factory PolicySimulationModel.fromJson(Map<String, dynamic> json) {
    return PolicySimulationModel(
      wouldBlockCount: (json['would_block_count'] as num?)?.toInt() ?? 0,
      wouldFlagCount: (json['would_flag_count'] as num?)?.toInt() ?? 0,
      sampleBlockedEvents: List<String>.from(json['sample_blocked_events'] ?? []),
    );
  }
}
