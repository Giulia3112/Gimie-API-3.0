import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:gimie/screens/login_screen.dart';
import 'package:gimie/screens/onboarding_screen.dart';
import 'package:gimie/screens/main_shell.dart';
import 'package:gimie/screens/feed_screen.dart';
import 'package:gimie/screens/conversations_screen.dart';
import 'package:gimie/screens/chat_screen.dart';
import 'package:gimie/screens/profile_screen.dart';
import 'package:gimie/screens/settings_overlay.dart';
import 'package:gimie/screens/pastes_categories_screen.dart';
import 'package:gimie/screens/pastes_items_screen.dart';

class AppRouter {
  static final GoRouter router = GoRouter(
    initialLocation: '/login',
    routes: [
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/onboarding',
        builder: (context, state) => const OnboardingScreen(),
      ),
      ShellRoute(
        builder: (context, state, child) => MainShell(child: child),
        routes: [
          GoRoute(
            path: '/feed',
            builder: (context, state) => const FeedScreen(),
          ),
          GoRoute(
            path: '/messages',
            builder: (context, state) => const ConversationsScreen(),
          ),
          GoRoute(
            path: '/favorites',
            builder: (context, state) => const Scaffold(
              body: Center(child: Text('Favorites')),
            ),
          ),
          GoRoute(
            path: '/profile/:userId',
            builder: (context, state) {
              final userId = state.pathParameters['userId']!;
              return ProfileScreen(userId: userId);
            },
          ),
        ],
      ),
      GoRoute(
        path: '/chat/:conversationId',
        builder: (context, state) {
          final conversationId = state.pathParameters['conversationId']!;
          return ChatScreen(conversationId: conversationId);
        },
      ),
      GoRoute(
        path: '/settings',
        builder: (context, state) => const SettingsOverlay(),
      ),
      GoRoute(
        path: '/pastes',
        builder: (context, state) {
          final userId = state.uri.queryParameters['userId'];
          return PastesCategoriesScreen(userId: userId);
        },
      ),
      GoRoute(
        path: '/pastes/:categoryId',
        builder: (context, state) {
          final categoryId = state.pathParameters['categoryId']!;
          final userId = state.uri.queryParameters['userId'];
          return PastesItemsScreen(
            categoryId: categoryId,
            userId: userId,
          );
        },
      ),
    ],
  );
}

