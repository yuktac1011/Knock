import '../../../../core/constants/api_constants.dart';
import '../../../../core/network/api_client.dart';
import '../models/incident_model.dart';

class IncidentRepository {
  final ApiClient _apiClient;

  IncidentRepository(this._apiClient);

  Future<List<IncidentModel>> getIncidents({String? status}) async {
    final response = await _apiClient.get(
      ApiConstants.incidents,
      queryParameters: status != null ? {'status': status} : null,
    );
    final List data = response.data;
    return data.map((e) => IncidentModel.fromJson(e)).toList();
  }

  Future<IncidentModel> takeMobileAction({
    required String incidentId,
    required String action,
    required bool biometricVerified,
  }) async {
    final response = await _apiClient.post(
      ApiConstants.incidentAction(incidentId),
      data: {
        'action': action,
        'biometric_verified': biometricVerified,
      },
    );

    return IncidentModel.fromJson(response.data);
  }
}
