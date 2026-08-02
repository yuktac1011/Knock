import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

/// NullTrust Design System — Enterprise Engineering & Security Operations Theme
class AppTheme {
  // Background Tokens
  static const Color primaryDark = Color(0xFF0D1117);    // Application background
  static const Color secondaryDark = Color(0xFF161B22);  // Surface / Cards
  static const Color elevatedDark = Color(0xFF1F2937);   // Dialogs / Sheets
  static const Color borderSubtle = Color(0xFF30363D);   // Dividers / Borders

  // Semantic Colors
  static const Color tertiaryCyan = Color(0xFF00B8D9);   // Primary Active (#00B8D9)
  static const Color accentSuccess = Color(0xFF2DA44E);  // Healthy / Verified (#2DA44E)
  static const Color accentWarning = Color(0xFFD29922);  // Degradation / Attention (#D29922)
  static const Color accentDanger = Color(0xFFF85149);   // Incident / Quarantined (#F85149)

  // Typography Text Tokens
  static const Color textPrimary = Color(0xFFF0F6FC);    // Primary Text
  static const Color textSecondary = Color(0xFFC9D1D9);  // Secondary Text
  static const Color textMuted = Color(0xFF8B949E);      // Muted / Labels
  static const Color textDisabled = Color(0xFF6E7681);   // Disabled Text

  // Backward compatibility alias for tertiaryCyan
  static const Color neutralLight = textPrimary;
  static const Color neutralSlate = textMuted;

  static ThemeData get darkTheme {
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      scaffoldBackgroundColor: primaryDark,
      primaryColor: tertiaryCyan,
      colorScheme: const ColorScheme.dark(
        primary: tertiaryCyan,
        secondary: secondaryDark,
        surface: secondaryDark,
        error: accentDanger,
        onPrimary: primaryDark,
        onSecondary: textPrimary,
        onSurface: textPrimary,
        onError: Colors.white,
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: secondaryDark,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: false,
        iconTheme: const IconThemeData(color: textPrimary, size: 20),
        titleTextStyle: GoogleFonts.spaceGrotesk(
          color: textPrimary,
          fontSize: 18,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.2,
        ),
      ),
      bottomNavigationBarTheme: const BottomNavigationBarThemeData(
        backgroundColor: secondaryDark,
        selectedItemColor: tertiaryCyan,
        unselectedItemColor: textMuted,
        type: BottomNavigationBarType.fixed,
        elevation: 0,
      ),
      textTheme: TextTheme(
        displayLarge: GoogleFonts.spaceGrotesk(
          fontSize: 32,
          fontWeight: FontWeight.w700,
          color: textPrimary,
        ),
        headlineMedium: GoogleFonts.spaceGrotesk(
          fontSize: 20,
          fontWeight: FontWeight.w600,
          color: textPrimary,
        ),
        titleLarge: GoogleFonts.spaceGrotesk(
          fontSize: 16,
          fontWeight: FontWeight.w600,
          color: textPrimary,
        ),
        bodyLarge: GoogleFonts.inter(
          fontSize: 15,
          fontWeight: FontWeight.w400,
          color: textPrimary,
        ),
        bodyMedium: GoogleFonts.inter(
          fontSize: 13,
          fontWeight: FontWeight.w400,
          color: textSecondary,
        ),
        bodySmall: GoogleFonts.inter(
          fontSize: 12,
          fontWeight: FontWeight.w400,
          color: textMuted,
        ),
        labelSmall: GoogleFonts.jetBrainsMono(
          fontSize: 11,
          fontWeight: FontWeight.w500,
          color: tertiaryCyan,
          letterSpacing: 0.5,
        ),
      ),
    );
  }
}
