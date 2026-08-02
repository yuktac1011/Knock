import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

class AlarmModel {
  final String title;
  final String reason;
  final String sourceService;
  final String targetService;
  final int statusCode;
  final String timestamp;

  AlarmModel({
    required this.title,
    required this.reason,
    required this.sourceService,
    required this.targetService,
    this.statusCode = 403,
    required this.timestamp,
  });
}

final alarmStateProvider = StateNotifierProvider<AlarmNotifier, AlarmModel?>((ref) {
  return AlarmNotifier();
});

class AlarmNotifier extends StateNotifier<AlarmModel?> {
  AlarmNotifier() : super(null);

  void trigger403Alarm({
    String? reason,
    String? sourceService,
    String? targetService,
  }) {
    HapticFeedback.heavyImpact();
    Future.delayed(const Duration(milliseconds: 150), () => HapticFeedback.heavyImpact());

    state = AlarmModel(
      title: '🚨 SECURITY ALARM: HTTP 403 ACCESS DENIED',
      reason: reason ?? 'Blocked: request originated from unrecognized geo-region + payload 3.2σ outside baseline',
      sourceService: sourceService ?? 'payments-service',
      targetService: targetService ?? 'shadow-db',
      statusCode: 403,
      timestamp: DateTime.now().toIso8601String(),
    );
  }

  void dismissAlarm() {
    state = null;
  }
}
