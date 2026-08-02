import 'dart:async';
import 'package:dio/dio.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../constants/api_constants.dart';
import '../network/api_client.dart';

class PushNotificationModel {
  final String title;
  final String body;
  final String incidentId;
  final String sourceService;
  final String targetService;
  final String timestamp;
  final String reason;

  PushNotificationModel({
    required this.title,
    required this.body,
    required this.incidentId,
    required this.sourceService,
    required this.targetService,
    required this.timestamp,
    this.reason = 'Blocked by Zero-Trust Policy Engine',
  });
}

final notificationStateProvider = StateNotifierProvider<NotificationNotifier, PushNotificationModel?>((ref) {
  final apiClient = ref.read(apiClientProvider);
  return NotificationNotifier(apiClient);
});

class NotificationNotifier extends StateNotifier<PushNotificationModel?> {
  final ApiClient _apiClient;
  Timer? _pollingTimer;
  String? _lastNotifiedEventId;
  bool _isDisposed = false;

  NotificationNotifier(this._apiClient) : super(null) {
    startDatabaseNotificationPolling();
  }

  void startDatabaseNotificationPolling() {
    _pollingTimer?.cancel();
    fetchDatabaseNotifications();
    // 20-second interval to avoid continuous request flooding
    _pollingTimer = Timer.periodic(const Duration(seconds: 20), (_) {
      fetchDatabaseNotifications();
    });
  }

  Future<void> fetchDatabaseNotifications() async {
    if (_isDisposed) return;
    try {
      final response = await _apiClient.get(
        ApiConstants.incidents,
        queryParameters: {'status': 'open'},
        options: Options(extra: {'silent': true}),
      );

      if (_isDisposed) return;

      if (response.data is List && (response.data as List).isNotEmpty) {
        final latestIncident = (response.data as List).first;
        final incidentId = (latestIncident['incident_id'] ?? '').toString();

        if (incidentId.isNotEmpty && incidentId != _lastNotifiedEventId) {
          _lastNotifiedEventId = incidentId;
          HapticFeedback.heavyImpact();

          final actionsTaken = List<String>.from(latestIncident['actions_taken'] ?? []);
          final reasonStr = actionsTaken.isNotEmpty ? actionsTaken.first : 'Blocked by Zero-Trust Policy Engine';

          if (!_isDisposed) {
            state = PushNotificationModel(
              title: '🚨 DATABASE SECURITY ALERT',
              body: 'Incident #${incidentId.length > 8 ? incidentId.substring(0, 8) : incidentId} — $reasonStr',
              incidentId: incidentId,
              sourceService: 'payments-service',
              targetService: 'shadow-db',
              timestamp: latestIncident['opened_at'] ?? DateTime.now().toIso8601String(),
              reason: reasonStr,
            );
          }
        }
      } else {
        final eventsRes = await _apiClient.get(
          ApiConstants.events,
          queryParameters: {'decision': 'BLOCK', 'limit': 5},
          options: Options(extra: {'silent': true}),
        );

        if (_isDisposed) return;

        if (eventsRes.data is List && (eventsRes.data as List).isNotEmpty) {
          final latestEvent = (eventsRes.data as List).first;
          final eventId = (latestEvent['event_id'] ?? '').toString();

          if (eventId.isNotEmpty && eventId != _lastNotifiedEventId) {
            _lastNotifiedEventId = eventId;
            HapticFeedback.heavyImpact();

            final reasonStr = latestEvent['reason'] ?? 'BLOCKED: Lateral movement attempt detected';
            if (!_isDisposed) {
              state = PushNotificationModel(
                title: '🚨 LIVE DATABASE BLOCK ALERT',
                body: '$reasonStr. Tap to respond.',
                incidentId: eventId,
                sourceService: latestEvent['source_service_id'] ?? 'payments-service',
                targetService: latestEvent['dest_service_id'] ?? 'shadow-db',
                timestamp: latestEvent['timestamp'] ?? DateTime.now().toIso8601String(),
                reason: reasonStr,
              );
            }
          }
        }
      }
    } catch (_) {
      // Catch network polling exceptions silently
    }
  }

  void triggerDemoAlert({
    required String sourceService,
    required String targetService,
    required String incidentId,
  }) {
    if (_isDisposed) return;
    HapticFeedback.heavyImpact();
    state = PushNotificationModel(
      title: '🚨 CRITICAL SECURITY ALERT',
      body: '$sourceService tried to reach $targetService — blocked. Tap to respond.',
      incidentId: incidentId,
      sourceService: sourceService,
      targetService: targetService,
      timestamp: DateTime.now().toIso8601String(),
    );
  }

  void clearAlert() {
    if (_isDisposed) return;
    state = null;
  }

  @override
  void dispose() {
    _isDisposed = true;
    _pollingTimer?.cancel();
    super.dispose();
  }
}
