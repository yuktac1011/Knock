import 'package:flutter/material.dart';
import '../../core/theme/app_theme.dart';

enum StatusType { active, flagged, quarantined, verified, simulated, draft }

class StatusPill extends StatelessWidget {
  final String label;
  final StatusType type;

  const StatusPill({
    super.key,
    required this.label,
    required this.type,
  });

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color fg;

    switch (type) {
      case StatusType.active:
      case StatusType.verified:
        bg = AppTheme.accentSuccess.withValues(alpha: 0.12);
        fg = AppTheme.accentSuccess;
        break;
      case StatusType.flagged:
      case StatusType.simulated:
        bg = AppTheme.accentWarning.withValues(alpha: 0.12);
        fg = AppTheme.accentWarning;
        break;
      case StatusType.quarantined:
        bg = AppTheme.accentDanger.withValues(alpha: 0.12);
        fg = AppTheme.accentDanger;
        break;
      case StatusType.draft:
        bg = AppTheme.textMuted.withValues(alpha: 0.12);
        fg = AppTheme.textMuted;
        break;
    }

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(6),
        border: Border.all(color: fg.withValues(alpha: 0.3), width: 1),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 5,
            height: 5,
            decoration: BoxDecoration(
              color: fg,
              shape: BoxShape.circle,
            ),
          ),
          const SizedBox(width: 5),
          Text(
            label.toUpperCase(),
            style: TextStyle(
              color: fg,
              fontSize: 10,
              fontWeight: FontWeight.w600,
              letterSpacing: 0.3,
            ),
          ),
        ],
      ),
    );
  }
}
