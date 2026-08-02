import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:app/main.dart';

void main() {
  testWidgets('KnockApp smoke test', (WidgetTester tester) async {
    await tester.pumpWidget(const ProviderScope(child: KnockApp()));
    expect(find.byType(KnockApp), findsOneWidget);
  });
}
