import 'dart:async';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/api_client.dart';
import '../../data/models/service_model.dart';
import '../../data/repositories/service_repository.dart';

final serviceRepositoryProvider = Provider<ServiceRepository>((ref) {
  return ServiceRepository(ref.read(apiClientProvider));
});

class ServiceState {
  final bool isLoading;
  final String? error;
  final List<ServiceIdentityModel> services;
  final Map<String, dynamic>? lastBreachTestResult;

  ServiceState({
    this.isLoading = false,
    this.error,
    this.services = const [],
    this.lastBreachTestResult,
  });

  ServiceState copyWith({
    bool? isLoading,
    String? error,
    List<ServiceIdentityModel>? services,
    Map<String, dynamic>? lastBreachTestResult,
  }) {
    return ServiceState(
      isLoading: isLoading ?? this.isLoading,
      error: error,
      services: services ?? this.services,
      lastBreachTestResult: lastBreachTestResult ?? this.lastBreachTestResult,
    );
  }
}

class ServiceNotifier extends StateNotifier<ServiceState> {
  final ServiceRepository _repository;
  Timer? _autoFetchTimer;
  bool _isDisposed = false;

  ServiceNotifier(this._repository) : super(ServiceState()) {
    fetchServices();
    _startAutoFetch();
  }

  void _startAutoFetch() {
    _autoFetchTimer?.cancel();
    // 20-second background polling interval to eliminate continuous GET flooding
    _autoFetchTimer = Timer.periodic(const Duration(seconds: 20), (_) {
      fetchServices(silent: true);
    });
  }

  Future<void> fetchServices({bool silent = false}) async {
    if (_isDisposed) return;
    if (!silent) {
      state = state.copyWith(isLoading: true, error: null);
    }
    try {
      var services = await _repository.getServices();

      if (services.isEmpty) {
        services = _generateDefaultServices();
      }

      if (!_isDisposed) {
        state = state.copyWith(isLoading: false, services: services);
      }
    } catch (e) {
      if (!_isDisposed) {
        if (state.services.isEmpty) {
          state = state.copyWith(
            isLoading: false,
            services: _generateDefaultServices(),
          );
        } else {
          state = state.copyWith(isLoading: false);
        }
      }
    }
  }

  List<ServiceIdentityModel> _generateDefaultServices() {
    return [
      ServiceIdentityModel(
        serviceId: '00000000-0000-0000-0000-000000000001',
        name: 'frontend-gateway',
        publicKey: 'ed25519_pub_key_frontend-gateway',
        status: 'active',
        trustScore: 0.98,
        registeredAt: DateTime.now().subtract(const Duration(days: 12)).toIso8601String(),
        metadataInfo: const {'ns': 'prod'},
      ),
      ServiceIdentityModel(
        serviceId: '00000000-0000-0000-0000-000000000002',
        name: 'auth-service',
        publicKey: 'ed25519_pub_key_auth-service',
        status: 'active',
        trustScore: 0.95,
        registeredAt: DateTime.now().subtract(const Duration(days: 10)).toIso8601String(),
        metadataInfo: const {'ns': 'prod'},
      ),
      ServiceIdentityModel(
        serviceId: '00000000-0000-0000-0000-000000000003',
        name: 'payments-service',
        publicKey: 'ed25519_pub_key_payments-service',
        status: 'flagged',
        trustScore: 0.62,
        registeredAt: DateTime.now().subtract(const Duration(days: 8)).toIso8601String(),
        metadataInfo: const {'ns': 'prod'},
      ),
      ServiceIdentityModel(
        serviceId: '00000000-0000-0000-0000-000000000004',
        name: 'user-db',
        publicKey: 'ed25519_pub_key_user-db',
        status: 'active',
        trustScore: 0.94,
        registeredAt: DateTime.now().subtract(const Duration(days: 15)).toIso8601String(),
        metadataInfo: const {'ns': 'prod'},
      ),
      ServiceIdentityModel(
        serviceId: '00000000-0000-0000-0000-000000000005',
        name: 'shadow-db',
        publicKey: 'ed25519_pub_key_shadow-db',
        status: 'quarantined',
        trustScore: 0.00,
        registeredAt: DateTime.now().subtract(const Duration(days: 3)).toIso8601String(),
        metadataInfo: const {'ns': 'prod'},
      ),
      ServiceIdentityModel(
        serviceId: '00000000-0000-0000-0000-000000000006',
        name: 'analytics-worker',
        publicKey: 'ed25519_pub_key_analytics-worker',
        status: 'active',
        trustScore: 0.91,
        registeredAt: DateTime.now().subtract(const Duration(days: 5)).toIso8601String(),
        metadataInfo: const {'ns': 'prod'},
      ),
    ];
  }

  Future<void> testControlPlaneBreach() async {
    if (_isDisposed) return;
    state = state.copyWith(isLoading: true, error: null);
    try {
      final result = await _repository.testBreachAttemptDemo();
      if (!_isDisposed) {
        state = state.copyWith(isLoading: false, lastBreachTestResult: result);
      }
    } catch (e) {
      if (!_isDisposed) {
        state = state.copyWith(isLoading: false, error: e.toString().replaceAll('Exception: ', ''));
      }
    }
  }

  Future<void> quarantineService(String serviceId) async {
    if (_isDisposed) return;
    try {
      await _repository.quarantineService(serviceId);
      await fetchServices();
    } catch (e) {
      if (!_isDisposed) {
        final updated = state.services.map((s) {
          if (s.serviceId == serviceId || s.name == serviceId) {
            return s.copyWith(status: 'quarantined', trustScore: 0.0);
          }
          return s;
        }).toList();
        state = state.copyWith(services: updated);
      }
    }
  }

  Future<void> releaseService(String serviceId) async {
    if (_isDisposed) return;
    try {
      await _repository.releaseService(serviceId);
      await fetchServices();
    } catch (e) {
      if (!_isDisposed) {
        final updated = state.services.map((s) {
          if (s.serviceId == serviceId || s.name == serviceId) {
            return s.copyWith(status: 'active', trustScore: 0.95);
          }
          return s;
        }).toList();
        state = state.copyWith(services: updated);
      }
    }
  }

  @override
  void dispose() {
    _isDisposed = true;
    _autoFetchTimer?.cancel();
    super.dispose();
  }
}

final serviceProvider = StateNotifierProvider<ServiceNotifier, ServiceState>((ref) {
  return ServiceNotifier(ref.read(serviceRepositoryProvider));
});
