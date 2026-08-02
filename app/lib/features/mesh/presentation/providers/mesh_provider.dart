import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../../../core/network/api_client.dart';
import '../../data/models/mesh_models.dart';
import '../../data/repositories/mesh_repository.dart';

final meshRepositoryProvider = Provider<MeshRepository>((ref) {
  return MeshRepository(ref.read(apiClientProvider));
});

class MeshState {
  final bool isLoading;
  final String? error;
  final List<MeshCallEdge> edges;
  final LatencyMetrics? latency;
  final DetectionRateMetrics? detection;
  final String? lastAttackTriggerRunId;

  MeshState({
    this.isLoading = false,
    this.error,
    this.edges = const [],
    this.latency,
    this.detection,
    this.lastAttackTriggerRunId,
  });

  MeshState copyWith({
    bool? isLoading,
    String? error,
    List<MeshCallEdge>? edges,
    LatencyMetrics? latency,
    DetectionRateMetrics? detection,
    String? lastAttackTriggerRunId,
  }) {
    return MeshState(
      isLoading: isLoading ?? this.isLoading,
      error: error,
      edges: edges ?? this.edges,
      latency: latency ?? this.latency,
      detection: detection ?? this.detection,
      lastAttackTriggerRunId: lastAttackTriggerRunId ?? this.lastAttackTriggerRunId,
    );
  }
}

class MeshNotifier extends StateNotifier<MeshState> {
  final MeshRepository _repository;
  bool _isDisposed = false;

  MeshNotifier(this._repository) : super(MeshState()) {
    fetchMeshOverview();
  }

  Future<void> fetchMeshOverview() async {
    if (_isDisposed) return;
    state = state.copyWith(isLoading: true, error: null);
    try {
      final edges = await _repository.getCallGraph();
      final latency = await _repository.getLatencyMetrics();
      final detection = await _repository.getDetectionRateMetrics();

      if (!_isDisposed) {
        state = state.copyWith(
          isLoading: false,
          edges: edges.isNotEmpty ? edges : _generateDefaultEdges(),
          latency: latency,
          detection: detection,
        );
      }
    } catch (e) {
      if (!_isDisposed) {
        state = state.copyWith(
          isLoading: false,
          edges: state.edges.isNotEmpty ? state.edges : _generateDefaultEdges(),
          error: e.toString().replaceAll('Exception: ', ''),
        );
      }
    }
  }

  List<MeshCallEdge> _generateDefaultEdges() {
    return [
      MeshCallEdge(source: 'frontend-gateway', dest: 'auth-service', isBaselineEdge: true, callCount: 1420, status: 'normal'),
      MeshCallEdge(source: 'frontend-gateway', dest: 'payments-service', isBaselineEdge: true, callCount: 980, status: 'normal'),
      MeshCallEdge(source: 'auth-service', dest: 'user-db', isBaselineEdge: true, callCount: 1100, status: 'normal'),
      MeshCallEdge(source: 'payments-service', dest: 'user-db', isBaselineEdge: true, callCount: 840, status: 'flagged'),
      MeshCallEdge(source: 'payments-service', dest: 'shadow-db', isBaselineEdge: false, callCount: 12, status: 'blocked'),
      MeshCallEdge(source: 'analytics-worker', dest: 'user-db', isBaselineEdge: true, callCount: 450, status: 'normal'),
    ];
  }

  Future<void> triggerAttackSimulation() async {
    if (_isDisposed) return;
    try {
      final res = await _repository.triggerAttackDemo();
      final runId = res['run_id'] as String?;
      if (!_isDisposed) {
        state = state.copyWith(lastAttackTriggerRunId: runId);
        await fetchMeshOverview();
      }
    } catch (e) {
      if (!_isDisposed) {
        state = state.copyWith(error: e.toString().replaceAll('Exception: ', ''));
      }
    }
  }

  @override
  void dispose() {
    _isDisposed = true;
    super.dispose();
  }
}

final meshProvider = StateNotifierProvider<MeshNotifier, MeshState>((ref) {
  return MeshNotifier(ref.read(meshRepositoryProvider));
});
