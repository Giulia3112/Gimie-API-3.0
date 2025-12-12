import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:gimie/theme/app_theme.dart';
import 'package:gimie/routes/app_router.dart';
import 'package:gimie/services/api_service.dart';
import 'package:gimie/providers/product_provider.dart';

void main() {
  runApp(const GimieApp());
}

class GimieApp extends StatelessWidget {
  const GimieApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MultiProvider(
      providers: [
        ChangeNotifierProvider(
          create: (_) => ProductProvider(ApiService()),
        ),
      ],
      child: MaterialApp.router(
        title: 'Gimie',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.lightTheme,
        routerConfig: AppRouter.router,
      ),
    );
  }
}

