import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/theme/app_theme.dart';

enum CyberButtonVariant { primary, danger, warning, outline }

class CyberButton extends StatelessWidget {
  final String label;
  final IconData? icon;
  final VoidCallback? onPressed;
  final bool isLoading;
  final CyberButtonVariant variant;

  const CyberButton({
    super.key,
    required this.label,
    this.icon,
    this.onPressed,
    this.isLoading = false,
    this.variant = CyberButtonVariant.primary,
  });

  @override
  Widget build(BuildContext context) {
    Color bg;
    Color fg;
    Color border;

    switch (variant) {
      case CyberButtonVariant.danger:
        bg = AppTheme.accentDanger;
        fg = Colors.white;
        border = AppTheme.accentDanger;
        break;
      case CyberButtonVariant.warning:
        bg = AppTheme.accentWarning;
        fg = AppTheme.primaryDark;
        border = AppTheme.accentWarning;
        break;
      case CyberButtonVariant.outline:
        bg = AppTheme.secondaryDark;
        fg = AppTheme.textPrimary;
        border = AppTheme.borderSubtle;
        break;
      case CyberButtonVariant.primary:
        bg = AppTheme.tertiaryCyan;
        fg = AppTheme.primaryDark;
        border = AppTheme.tertiaryCyan;
        break;
    }

    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: isLoading || onPressed == null
            ? null
            : () {
                HapticFeedback.lightImpact();
                onPressed!();
              },
        borderRadius: BorderRadius.circular(6),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 120),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
            color: onPressed == null ? bg.withValues(alpha: 0.4) : bg,
            borderRadius: BorderRadius.circular(6),
            border: Border.all(color: border, width: 1),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              if (isLoading)
                SizedBox(
                  width: 14,
                  height: 14,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation<Color>(fg),
                  ),
                )
              else ...[
                if (icon != null) ...[
                  Icon(icon, size: 15, color: fg),
                  const SizedBox(width: 6),
                ],
                Flexible(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      color: fg,
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 0.2,
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}
