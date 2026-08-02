import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/providers/alarm_provider.dart';
import 'core/providers/ciso_mode_provider.dart';
import 'core/theme/app_theme.dart';
import 'features/incidents/data/models/incident_model.dart';
import 'features/incidents/presentation/providers/incident_provider.dart';
import 'features/incidents/presentation/screens/incidents_screen.dart';
import 'features/mesh/presentation/screens/mesh_screen.dart';
import 'features/policies/presentation/screens/policies_screen.dart';
import 'features/services/presentation/screens/services_screen.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const ProviderScope(child: KnockApp()));
}

class KnockApp extends StatelessWidget {
  const KnockApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Knock',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.darkTheme,
      home: const MainNavigationShell(),
    );
  }
}

class MainNavigationShell extends ConsumerStatefulWidget {
  const MainNavigationShell({super.key});

  @override
  ConsumerState<MainNavigationShell> createState() => _MainNavigationShellState();
}

class _MainNavigationShellState extends ConsumerState<MainNavigationShell> {
  int _currentIndex = 0;

  void _onNavigateTab(int index) {
    setState(() {
      _currentIndex = index;
    });
  }

  @override
  Widget build(BuildContext context) {
    final incidentState = ref.watch(incidentProvider);
    final isCisoMode = ref.watch(cisoModeProvider);
    final cisoNotifier = ref.read(cisoModeProvider.notifier);
    final alarmState = ref.watch(alarmStateProvider);
    final openIncidentsCount = incidentState.incidents.where((IncidentModel i) => i.status.toLowerCase() == 'open').length;

    final List<Widget> screens = [
      MeshScreen(onNavigateTab: _onNavigateTab),
      const IncidentsScreen(),
      const ServicesScreen(),
      const PoliciesScreen(),
    ];

    return Scaffold(
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(48),
        child: Container(
          color: AppTheme.secondaryDark,
          padding: const EdgeInsets.symmetric(horizontal: 12),
          child: SafeArea(
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Container(
                      width: 8,
                      height: 8,
                      decoration: const BoxDecoration(
                        color: AppTheme.accentSuccess,
                        shape: BoxShape.circle,
                        boxShadow: [
                          BoxShadow(color: AppTheme.accentSuccess, blurRadius: 6, spreadRadius: 1),
                        ],
                      ),
                    ),
                    const SizedBox(width: 8),
                    const Text(
                      'KNOCK',
                      style: TextStyle(
                        color: AppTheme.textPrimary,
                        fontSize: 13,
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.2,
                      ),
                    ),
                    const SizedBox(width: 6),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                      decoration: BoxDecoration(
                        color: AppTheme.tertiaryCyan.withValues(alpha: 0.15),
                        borderRadius: BorderRadius.circular(4),
                        border: Border.all(color: AppTheme.tertiaryCyan.withValues(alpha: 0.4)),
                      ),
                      child: const Text(
                        'ZERO-TRUST',
                        style: TextStyle(color: AppTheme.tertiaryCyan, fontSize: 9, fontWeight: FontWeight.bold),
                      ),
                    ),
                  ],
                ),

                // Sleek CISO / Tech Mode Toggle Pill
                InkWell(
                  onTap: () => cisoNotifier.toggle(),
                  borderRadius: BorderRadius.circular(20),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: isCisoMode ? AppTheme.accentSuccess.withValues(alpha: 0.15) : AppTheme.primaryDark,
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(
                        color: isCisoMode ? AppTheme.accentSuccess : AppTheme.borderSubtle,
                      ),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          isCisoMode ? '👔 CISO' : '💻 TECH',
                          style: TextStyle(
                            color: isCisoMode ? AppTheme.accentSuccess : AppTheme.textSecondary,
                            fontSize: 10,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                        const SizedBox(width: 4),
                        Icon(
                          isCisoMode ? Icons.toggle_on : Icons.toggle_off_outlined,
                          color: isCisoMode ? AppTheme.accentSuccess : AppTheme.textMuted,
                          size: 18,
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
      body: Column(
        children: [
          // 403 Security Alarm System Banner
          if (alarmState != null)
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: AppTheme.accentDanger.withValues(alpha: 0.22),
                border: const Border(bottom: BorderSide(color: AppTheme.accentDanger, width: 2)),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      const Icon(Icons.alarm_on, color: AppTheme.accentDanger, size: 20),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          alarmState.title,
                          style: const TextStyle(color: AppTheme.accentDanger, fontWeight: FontWeight.bold, fontSize: 13),
                        ),
                      ),
                      IconButton(
                        icon: const Icon(Icons.close, color: AppTheme.textMuted, size: 18),
                        onPressed: () => ref.read(alarmStateProvider.notifier).dismissAlarm(),
                      ),
                    ],
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${alarmState.sourceService} ➔ ${alarmState.targetService}',
                    style: const TextStyle(color: AppTheme.tertiaryCyan, fontSize: 11, fontWeight: FontWeight.bold, fontFamily: 'JetBrains Mono'),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    'Explainable Denial Reason: ${alarmState.reason}',
                    style: const TextStyle(color: AppTheme.textPrimary, fontSize: 11),
                  ),
                  const SizedBox(height: 10),
                  Row(
                    children: [
                      ElevatedButton.icon(
                        style: ElevatedButton.styleFrom(
                          backgroundColor: AppTheme.accentDanger,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.bold),
                        ),
                        icon: const Icon(Icons.shield, size: 14),
                        label: const Text('TRIAGE INCIDENT'),
                        onPressed: () {
                          ref.read(alarmStateProvider.notifier).dismissAlarm();
                          _onNavigateTab(1); // Deep link to Incidents tab
                        },
                      ),
                      const SizedBox(width: 8),
                      OutlinedButton(
                        style: OutlinedButton.styleFrom(
                          foregroundColor: AppTheme.textSecondary,
                          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                          side: const BorderSide(color: AppTheme.borderSubtle),
                          textStyle: const TextStyle(fontSize: 11),
                        ),
                        onPressed: () => ref.read(alarmStateProvider.notifier).dismissAlarm(),
                        child: const Text('DISMISS ALARM'),
                      ),
                    ],
                  ),
                ],
              ),
            ),

          Expanded(
            child: IndexedStack(
              index: _currentIndex,
              children: screens,
            ),
          ),
        ],
      ),
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _currentIndex,
        type: BottomNavigationBarType.fixed,
        backgroundColor: AppTheme.secondaryDark,
        selectedItemColor: AppTheme.tertiaryCyan,
        unselectedItemColor: AppTheme.textMuted,
        selectedFontSize: 11,
        unselectedFontSize: 11,
        onTap: (index) {
          setState(() {
            _currentIndex = index;
          });
        },
        items: [
          const BottomNavigationBarItem(
            icon: Icon(Icons.hub_outlined),
            activeIcon: Icon(Icons.hub, color: AppTheme.tertiaryCyan),
            label: 'Mesh',
          ),
          BottomNavigationBarItem(
            icon: Badge(
              isLabelVisible: openIncidentsCount > 0,
              label: Text('$openIncidentsCount'),
              backgroundColor: AppTheme.accentDanger,
              child: const Icon(Icons.shield_outlined),
            ),
            activeIcon: Badge(
              isLabelVisible: openIncidentsCount > 0,
              label: Text('$openIncidentsCount'),
              backgroundColor: AppTheme.accentDanger,
              child: const Icon(Icons.shield, color: AppTheme.tertiaryCyan),
            ),
            label: 'Incidents',
          ),
          const BottomNavigationBarItem(
            icon: Icon(Icons.badge_outlined),
            activeIcon: Icon(Icons.badge, color: AppTheme.tertiaryCyan),
            label: 'Services',
          ),
          const BottomNavigationBarItem(
            icon: Icon(Icons.verified_outlined),
            activeIcon: Icon(Icons.verified, color: AppTheme.tertiaryCyan),
            label: 'Policies',
          ),
        ],
      ),
    );
  }
}
