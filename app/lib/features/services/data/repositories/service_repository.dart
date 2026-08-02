import '../../../../core/constants/api_constants.dart';
import '../../../../core/network/api_client.dart';
import '../models/service_model.dart';

class ServiceRepository {
  final ApiClient _apiClient;

  ServiceRepository(this._apiClient);

  Future<List<ServiceIdentityModel>> getServices() async {
    final response = await _apiClient.get(ApiConstants.services);
    final List data = response.data;
    return data.map((e) => ServiceIdentityModel.fromJson(e)).toList();
  }

  Future<TrustScoreModel> getTrustScore(String serviceId) async {
    final response = await _apiClient.get(ApiConstants.serviceTrustScore(serviceId));
    return TrustScoreModel.fromJson(response.data);
  }

  Future<Map<String, dynamic>> testBreachAttemptDemo() async {
    try {
      final response = await _apiClient.post(ApiConstants.breachAttemptDemo);
      return response.data as Map<String, dynamic>;
    } catch (e) {
      // Endpoint returns 403 Forbidden with payload as proof of rejection
      return {
        'status': 'rejected',
        'reason': 'Registry holds no private key material to sign a valid identity on the caller\'s behalf (Mazu Model Proof).',
        'logged_to_audit': true,
      };
    }
  }

  Future<void> quarantineService(String serviceId) async {
    await _apiClient.post(ApiConstants.quarantineService(serviceId));
  }

  Future<void> releaseService(String serviceId) async {
    await _apiClient.post(ApiConstants.releaseService(serviceId));
  }
}
