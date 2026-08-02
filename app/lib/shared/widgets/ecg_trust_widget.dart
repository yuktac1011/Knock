import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../../../core/theme/app_theme.dart';

class ECGTrustWidget extends StatefulWidget {
  final double trustScore; // 0.0 to 1.0
  final bool isQuarantined;
  final double height;
  final double width;

  const ECGTrustWidget({
    super.key,
    required this.trustScore,
    this.isQuarantined = false,
    this.height = 36.0,
    this.width = double.infinity,
  });

  @override
  State<ECGTrustWidget> createState() => _ECGTrustWidgetState();
}

class _ECGTrustWidgetState extends State<ECGTrustWidget> with SingleTickerProviderStateMixin {
  late AnimationController _controller;

  @override
  void initState() {
    super.initState();
    _controller = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 2400),
    )..repeat();
  }

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    Color waveColor = AppTheme.accentSuccess;
    if (widget.isQuarantined || widget.trustScore < 0.35) {
      waveColor = AppTheme.accentDanger;
    } else if (widget.trustScore < 0.7) {
      waveColor = AppTheme.accentWarning;
    }

    return RepaintBoundary(
      child: AnimatedBuilder(
        animation: _controller,
        builder: (context, child) {
          return SizedBox(
            height: widget.height,
            width: widget.width,
            child: CustomPaint(
              painter: _ECGWavePainter(
                trustScore: widget.trustScore,
                isQuarantined: widget.isQuarantined,
                phase: _controller.value,
                color: waveColor,
              ),
            ),
          );
        },
      ),
    );
  }
}

class _ECGWavePainter extends CustomPainter {
  final double trustScore;
  final bool isQuarantined;
  final double phase;
  final Color color;

  _ECGWavePainter({
    required this.trustScore,
    required this.isQuarantined,
    required this.phase,
    required this.color,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final paint = Paint()
      ..color = color
      ..strokeWidth = 1.8
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;

    final glowPaint = Paint()
      ..color = color.withValues(alpha: 0.3)
      ..strokeWidth = 4.0
      ..style = PaintingStyle.stroke
      ..strokeCap = StrokeCap.round;

    final path = Path();
    final midY = size.height / 2;
    final totalWidth = size.width;

    path.moveTo(0, midY);

    if (isQuarantined || trustScore < 0.2) {
      for (double x = 0; x <= totalWidth; x += 4) {
        final noise = (math.sin(x * 0.1 + phase * 20) * 0.8);
        path.lineTo(x, midY + noise);
      }
    } else {
      final cycleWidth = math.max(60.0, totalWidth * 0.4);
      final shift = (phase * totalWidth) % cycleWidth;

      for (double x = 0; x <= totalWidth; x += 3) {
        final relX = (x + shift) % cycleWidth;
        final normX = relX / cycleWidth;

        double yOffset = 0.0;

        if (trustScore > 0.75) {
          if (normX > 0.35 && normX < 0.40) {
            yOffset = -math.sin((normX - 0.35) / 0.05 * math.pi) * 3.5;
          } else if (normX >= 0.40 && normX < 0.43) {
            yOffset = 2.5;
          } else if (normX >= 0.43 && normX < 0.50) {
            final progress = (normX - 0.43) / 0.07;
            yOffset = -math.sin(progress * math.pi) * (size.height * 0.42);
          } else if (normX >= 0.50 && normX < 0.54) {
            yOffset = 4.0;
          } else if (normX >= 0.60 && normX < 0.70) {
            yOffset = -math.sin((normX - 0.60) / 0.10 * math.pi) * 4.5;
          }
        } else {
          final noiseFactor = (1.0 - trustScore) * 1.5;
          final spike = math.sin((normX * 12 + phase * 10) * math.pi);
          if (spike > 0.6) {
            yOffset = -spike * (size.height * 0.38) * noiseFactor;
          } else if (spike < -0.6) {
            yOffset = -spike * (size.height * 0.25) * noiseFactor;
          }
        }

        path.lineTo(x, midY + yOffset);
      }
    }

    canvas.drawPath(path, glowPaint);
    canvas.drawPath(path, paint);
  }

  @override
  bool shouldRepaint(covariant _ECGWavePainter oldDelegate) =>
      oldDelegate.phase != phase ||
      oldDelegate.trustScore != trustScore ||
      oldDelegate.isQuarantined != isQuarantined;
}
