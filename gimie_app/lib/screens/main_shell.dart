import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:gimie/theme/app_theme.dart';

class MainShell extends StatefulWidget {
  final Widget child;

  const MainShell({super.key, required this.child});

  @override
  State<MainShell> createState() => _MainShellState();
}

class _MainShellState extends State<MainShell> {
  int _currentIndex = 0;

  void _onTabTapped(int index) {
    setState(() {
      _currentIndex = index;
    });

    switch (index) {
      case 0:
        context.go('/feed');
        break;
      case 1:
        context.go('/messages');
        break;
      case 2:
        _showFabModal();
        break;
      case 3:
        context.go('/favorites');
        break;
      case 4:
        context.go('/profile/1'); // ID do usuário atual
        break;
    }
  }

  void _showFabModal() {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        decoration: const BoxDecoration(
          color: AppTheme.white,
          borderRadius: BorderRadius.vertical(top: Radius.circular(28)),
        ),
        padding: const EdgeInsets.all(24),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            ListTile(
              leading: const Icon(Icons.add_photo_alternate, color: AppTheme.primary),
              title: const Text('New Post'),
              onTap: () {
                Navigator.pop(context);
                // TODO: Implementar criação de post
              },
            ),
            ListTile(
              leading: const Icon(Icons.bookmark_add, color: AppTheme.primary),
              title: const Text('New Paste/Wish'),
              onTap: () {
                Navigator.pop(context);
                // TODO: Implementar criação de paste/wish
              },
            ),
          ],
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final currentPath = GoRouterState.of(context).uri.path;

    // Determinar índice baseado na rota atual
    int activeIndex = 0;
    if (currentPath.startsWith('/feed')) {
      activeIndex = 0;
    } else if (currentPath.startsWith('/messages')) {
      activeIndex = 1;
    } else if (currentPath.startsWith('/favorites')) {
      activeIndex = 3;
    } else if (currentPath.startsWith('/profile')) {
      activeIndex = 4;
    }

    return Scaffold(
      body: widget.child,
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: AppTheme.white,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.05),
              blurRadius: 10,
              offset: const Offset(0, -2),
            ),
          ],
        ),
        child: SafeArea(
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: [
              _buildNavItem(Icons.home, activeIndex == 0, () => _onTabTapped(0)),
              _buildNavItem(Icons.chat_bubble_outline, activeIndex == 1, () => _onTabTapped(1)),
              _buildFabButton(),
              _buildNavItem(Icons.favorite_border, activeIndex == 3, () => _onTabTapped(3)),
              _buildNavItem(Icons.person_outline, activeIndex == 4, () => _onTabTapped(4)),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(IconData icon, bool isActive, VoidCallback onTap) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(12),
        child: Icon(
          icon,
          color: isActive ? AppTheme.primary : AppTheme.textLight,
          size: 24,
        ),
      ),
    );
  }

  Widget _buildFabButton() {
    return GestureDetector(
      onTap: () => _onTabTapped(2),
      child: Container(
        width: 56,
        height: 56,
        decoration: BoxDecoration(
          color: AppTheme.primary,
          borderRadius: BorderRadius.circular(16),
          boxShadow: [
            BoxShadow(
              color: AppTheme.primary.withOpacity(0.3),
              blurRadius: 8,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: const Icon(
          Icons.add,
          color: AppTheme.white,
          size: 28,
        ),
      ),
    );
  }
}

