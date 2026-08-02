import 'package:flutter_riverpod/flutter_riverpod.dart';

final cisoModeProvider = StateNotifierProvider<CisoModeNotifier, bool>((ref) {
  return CisoModeNotifier();
});

class CisoModeNotifier extends StateNotifier<bool> {
  CisoModeNotifier() : super(false);

  void toggle() {
    state = !state;
  }

  void setMode(bool enabled) {
    state = enabled;
  }

  String translate(String text, bool isCisoMode) {
    if (!isCisoMode) return text;

    final Map<String, String> dictionary = {
      'SPIFFE ID': 'Service Identity',
      'spiffe://nulltrust/ns/prod/sa/': 'identity:',
      'SVID': 'Security Token',
      'SVID IDENTITY:': 'SECURITY TOKEN:',
      'mTLS': 'Encrypted Connection',
      'Rego Policy': 'Security Rule',
      'REGO POLICY SOURCE:': 'SECURITY RULE SPECIFICATION:',
      'Novel Edge': 'Unauthorized Access Path',
      'Baseline mTLS Edge': 'Authorized Encrypted Path',
      'Novel Lateral Edge': 'Suspicious Access Path',
      'Anomalous Edge': 'Suspicious Access Attempt',
      'Anomaly Score': 'Risk Score',
      'ANOMALY SCORE': 'RISK SCORE',
      'Cryptographic Policy Engine': 'Security Rules Engine',
      'POLICY RULESETS': 'SECURITY RULES',
      'De-Privileged Identity Issuance': 'Zero-Trust Key System',
      'De-Privileged CA': 'Zero-Trust Security Key',
      'Service Identity Registry': 'Microservice Security Directory',
      'REGISTERED SERVICES': 'PROTECTED MICROSERVICES',
      'Mesh Topology': 'Microservice Security Network',
      'SERVICE CALL GRAPH TOPOLOGY': 'NETWORK TRAFFIC TOPOLOGY',
      'OBSERVED SERVICE CALL EDGES': 'OBSERVED NETWORK CONNECTIONS',
      'P95 LATENCY': 'RESPONSE TIME',
      'DETECTION RATE': 'SECURITY ACCURACY',
      'FALSE POSITIVE': 'FALSE ALERTS',
      'Breach Scenario Simulation': 'Security Test Scenario',
      'Test Breach Resistance': 'Test Security Defense',
      'Test Unauthorized Issuance': 'Test Unauthorized Access',
    };

    String result = text;
    dictionary.forEach((key, value) {
      result = result.replaceAll(key, value);
    });

    return result;
  }
}
