class ApiConstants {
  // Production Application Endpoint on Render
  static const String prodBaseUrl = 'https://knock-i102.onrender.com/v1';
  static const String localAndroidBaseUrl = 'http://10.0.2.2:8000/v1';
  static const String localDesktopBaseUrl = 'http://localhost:8000/v1';

  // Primary API Base URL (Render Endpoint)
  static String get baseUrl {
    return prodBaseUrl;
  }

  // Endpoints
  static const String services = '/services';
  static const String registerService = '/services/register';
  static String quarantineService(String serviceId) => '/services/$serviceId/quarantine';
  static String releaseService(String serviceId) => '/services/$serviceId/release';
  static String serviceTrustScore(String serviceId) => '/services/$serviceId/trust-score';
  static const String breachAttemptDemo = '/demo/breach-attempt';
  static const String triggerAttackDemo = '/demo/breach-attempt';

  static const String incidents = '/incidents';
  static String incidentAction(String incidentId) => '/incidents/$incidentId/action';
  static String mobileIncidentAction(String incidentId) => '/incidents/$incidentId/mobile-action';

  static const String meshCallGraph = '/mesh/call-graph';
  static const String events = '/events';
  static const String ingestEvent = '/events/ingest';

  static const String policies = '/policies';
  static String simulatePolicy(String policyId) => '/policies/$policyId/simulate';
  static String activatePolicy(String policyId) => '/policies/$policyId/activate';
  static const String generateKeysAndSign = '/policies/generate-keys-and-sign';

  static const String metricsLatency = '/metrics/latency';
  static const String metricsDetectionRate = '/metrics/detection-rate';
  static const String registerDevice = '/devices/register';
}
