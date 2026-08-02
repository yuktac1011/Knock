import '../../../../core/constants/api_constants.dart';
import '../../../../core/network/api_client.dart';
import '../models/policy_model.dart';

class PolicyRepository {
  final ApiClient _apiClient;

  PolicyRepository(this._apiClient);

  Future<List<PolicyModel>> getPolicies() async {
    final response = await _apiClient.get(ApiConstants.policies);
    final List data = response.data;
    return data.map((e) => PolicyModel.fromJson(e)).toList();
  }

  Future<PolicySimulationModel> simulatePolicy(String policyId) async {
    final response = await _apiClient.post(ApiConstants.simulatePolicy(policyId));
    return PolicySimulationModel.fromJson(response.data);
  }

  Future<PolicyModel> activatePolicy({
    required String policyId,
    required String signature,
    required String publicKey,
  }) async {
    final response = await _apiClient.post(
      ApiConstants.activatePolicy(policyId),
      data: {'ed25519_signature': signature},
      queryParameters: {'public_key': publicKey},
    );
    return PolicyModel.fromJson(response.data);
  }

  Future<Map<String, dynamic>> generateKeyAndSign(String regoSource) async {
    final response = await _apiClient.post(
      ApiConstants.generateKeysAndSign,
      data: {'rego_source': regoSource},
    );
    return response.data as Map<String, dynamic>;
  }
}
