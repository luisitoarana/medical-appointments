import 'package:flutter/material.dart';
import 'package:intl/date_symbol_data_local.dart';
import 'services/auth_service.dart';
import 'screens/login_screen.dart';
import 'screens/home_screen.dart';

/// Base URL for the backend API.
/// Android emulator → 10.0.2.2 (maps to host localhost)
/// Physical device  → use your machine's local IP, e.g. 192.168.x.x:3000
const String kApiBaseUrl = String.fromEnvironment(
  'API_URL',
  defaultValue: 'http://10.0.2.2:3000',
);

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await initializeDateFormatting('es', null);
  runApp(const MediCitasApp());
}

class MediCitasApp extends StatelessWidget {
  const MediCitasApp({super.key});

  @override
  Widget build(BuildContext context) {
    final authService = AuthService(baseUrl: kApiBaseUrl);

    return MaterialApp(
      title: 'MediCitas',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(
          seedColor: const Color(0xFF4F46E5),
          primary: const Color(0xFF4F46E5),
        ),
        fontFamily: 'sans-serif',
        useMaterial3: true,
      ),
      home: FutureBuilder<bool>(
        future: authService.isAuthenticated(),
        builder: (context, snap) {
          if (snap.connectionState == ConnectionState.waiting) {
            return const Scaffold(
              body: Center(
                child: CircularProgressIndicator(
                  color: Color(0xFF4F46E5),
                ),
              ),
            );
          }
          final authenticated = snap.data ?? false;
          if (authenticated) {
            return HomeScreen(authService: authService);
          }
          return LoginScreen(authService: authService);
        },
      ),
    );
  }
}
