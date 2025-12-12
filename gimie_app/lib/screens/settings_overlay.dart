import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:gimie/theme/app_theme.dart';

class SettingsOverlay extends StatelessWidget {
  const SettingsOverlay({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black.withOpacity(0.5),
      body: SafeArea(
        child: Stack(
          children: [
            // Overlay de fundo
            GestureDetector(
              onTap: () => context.go('/profile/1'),
              child: Container(color: Colors.transparent),
            ),
            // Painel de configurações
            Align(
              alignment: Alignment.centerRight,
              child: Container(
                width: MediaQuery.of(context).size.width * 0.75,
                height: double.infinity,
                decoration: const BoxDecoration(
                  color: AppTheme.primary,
                  borderRadius: BorderRadius.only(
                    topLeft: Radius.circular(28),
                    bottomLeft: Radius.circular(28),
                  ),
                ),
                child: Column(
                  children: [
                    // Header
                    Padding(
                      padding: const EdgeInsets.all(24),
                      child: Row(
                        children: [
                          IconButton(
                            icon: const Icon(
                              Icons.arrow_back,
                              color: AppTheme.white,
                            ),
                            onPressed: () => context.go('/profile/1'),
                          ),
                          const Expanded(
                            child: Text(
                              'Configuração e métricas',
                              style: TextStyle(
                                color: AppTheme.white,
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    // Campo de busca
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 24),
                      child: Container(
                        decoration: BoxDecoration(
                          color: AppTheme.white.withOpacity(0.2),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: const TextField(
                          decoration: InputDecoration(
                            hintText: 'Pesquisar',
                            hintStyle: TextStyle(color: AppTheme.textLight),
                            prefixIcon: Icon(
                              Icons.search,
                              color: AppTheme.textLight,
                            ),
                            border: InputBorder.none,
                            contentPadding: EdgeInsets.symmetric(
                              horizontal: 16,
                              vertical: 12,
                            ),
                          ),
                          style: TextStyle(color: AppTheme.white),
                        ),
                      ),
                    ),
                    const SizedBox(height: 24),
                    // Lista de itens
                    Expanded(
                      child: ListView(
                        children: [
                          _buildMenuItem('Wished items', Icons.favorite_border),
                          _buildDivider(),
                          _buildMenuItem('Shoped Items', Icons.shopping_bag),
                          _buildDivider(),
                          _buildMenuItem('Wallet (Premium only)', Icons.account_balance_wallet),
                          _buildDivider(),
                          _buildMenuItem('Edit Profile', Icons.edit),
                          _buildDivider(),
                          _buildMenuItem('Change account', Icons.swap_horiz),
                        ],
                      ),
                    ),
                    // Botão Voltar
                    Padding(
                      padding: const EdgeInsets.all(24),
                      child: Container(
                        width: double.infinity,
                        decoration: BoxDecoration(
                          color: AppTheme.white,
                          borderRadius: BorderRadius.circular(24),
                          border: Border.all(
                            color: AppTheme.primary,
                            width: 2,
                          ),
                        ),
                        child: TextButton(
                          onPressed: () => context.go('/profile/1'),
                          child: const Text(
                            'Voltar',
                            style: TextStyle(
                              color: AppTheme.primary,
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildMenuItem(String title, IconData icon) {
    return ListTile(
      leading: Icon(icon, color: AppTheme.white),
      title: Text(
        title,
        style: const TextStyle(
          color: AppTheme.white,
          fontSize: 16,
        ),
      ),
      trailing: const Icon(
        Icons.chevron_right,
        color: AppTheme.white,
      ),
      onTap: () {
        // TODO: Implementar navegação para cada item
      },
    );
  }

  Widget _buildDivider() {
    return Divider(
      color: AppTheme.white.withOpacity(0.3),
      height: 1,
      thickness: 1,
      indent: 24,
      endIndent: 24,
    );
  }
}

