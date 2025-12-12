import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'package:gimie/theme/app_theme.dart';

class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});

  @override
  State<LoginScreen> createState() => _LoginScreenState();
}

class _LoginScreenState extends State<LoginScreen> {
  final _formKey = GlobalKey<FormState>();
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();
  bool _obscurePassword = true;
  bool _isLoading = false;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _handleLogin() async {
    if (_formKey.currentState!.validate()) {
      setState(() {
        _isLoading = true;
      });

      // Simular login (substituir por lógica real depois)
      await Future.delayed(const Duration(seconds: 1));

      if (mounted) {
        setState(() {
          _isLoading = false;
        });
        // Navegar para feed após login
        context.go('/feed');
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.background,
      body: SafeArea(
        child: Stack(
          children: [
            SingleChildScrollView(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 40),
                child: Form(
                  key: _formKey,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                  const SizedBox(height: 40),
                  // Logo no topo
                  _buildLogo(),
                  const SizedBox(height: 40),
                  // Título "Gimie"
                  Text(
                    'Gimie',
                    style: Theme.of(context).textTheme.displayLarge?.copyWith(
                          color: AppTheme.primary,
                          fontWeight: FontWeight.bold,
                          fontSize: 48,
                        ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 16),
                  // Subtítulo
                  Text(
                    'Connecting people through common wishes',
                    style: Theme.of(context).textTheme.bodyLarge?.copyWith(
                          color: AppTheme.primary,
                          fontSize: 16,
                        ),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 60),
                  // Campo de Email
                  TextFormField(
                    controller: _emailController,
                    keyboardType: TextInputType.emailAddress,
                    decoration: const InputDecoration(
                      labelText: 'Email',
                      hintText: 'seu@email.com',
                      prefixIcon: Icon(Icons.email_outlined),
                    ),
                    validator: (value) {
                      if (value == null || value.isEmpty) {
                        return 'Por favor, insira seu email';
                      }
                      if (!value.contains('@')) {
                        return 'Email inválido';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 24),
                  // Campo de Senha
                  TextFormField(
                    controller: _passwordController,
                    obscureText: _obscurePassword,
                    decoration: InputDecoration(
                      labelText: 'Senha',
                      hintText: '••••••••',
                      prefixIcon: const Icon(Icons.lock_outlined),
                      suffixIcon: IconButton(
                        icon: Icon(
                          _obscurePassword
                              ? Icons.visibility_outlined
                              : Icons.visibility_off_outlined,
                        ),
                        onPressed: () {
                          setState(() {
                            _obscurePassword = !_obscurePassword;
                          });
                        },
                      ),
                    ),
                    validator: (value) {
                      if (value == null || value.isEmpty) {
                        return 'Por favor, insira sua senha';
                      }
                      if (value.length < 6) {
                        return 'Senha deve ter pelo menos 6 caracteres';
                      }
                      return null;
                    },
                  ),
                  const SizedBox(height: 16),
                  // Esqueceu a senha
                  Align(
                    alignment: Alignment.centerRight,
                    child: TextButton(
                      onPressed: () {
                        // TODO: Implementar recuperação de senha
                      },
                      child: Text(
                        'Esqueceu a senha?',
                        style: TextStyle(
                          color: AppTheme.primary,
                          fontSize: 14,
                        ),
                      ),
                    ),
                  ),
                  const Spacer(),
                  // Botão de Login (usando asset Next_page.svg) - canto inferior direito
                  Padding(
                    padding: const EdgeInsets.only(right: 24, bottom: 24),
                    child: Align(
                      alignment: Alignment.centerRight,
                      child: _buildNextButton(
                        onPressed: _isLoading ? null : _handleLogin,
                      ),
                    ),
                  ),
                  if (_isLoading)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 16),
                      child: const Center(
                        child: CircularProgressIndicator(
                          valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primary),
                        ),
                      ),
                    ),
                  const SizedBox(height: 24),
                  // Divisor
                  Row(
                    children: [
                      Expanded(child: Divider(color: AppTheme.grayMedium)),
                      Padding(
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        child: Text(
                          'ou',
                          style: TextStyle(
                            color: AppTheme.textSecondary,
                            fontSize: 14,
                          ),
                        ),
                      ),
                      Expanded(child: Divider(color: AppTheme.grayMedium)),
                    ],
                  ),
                  const SizedBox(height: 24),
                  // Botão Criar Conta
                  TextButton(
                    onPressed: () {
                      // TODO: Navegar para tela de cadastro
                      // context.go('/signup');
                    },
                    child: RichText(
                      textAlign: TextAlign.center,
                      text: TextSpan(
                        style: TextStyle(
                          color: AppTheme.textSecondary,
                          fontSize: 14,
                        ),
                        children: [
                          const TextSpan(text: 'Não tem uma conta? '),
                          TextSpan(
                            text: 'Criar conta',
                            style: TextStyle(
                              color: AppTheme.primary,
                              fontWeight: FontWeight.w600,
                            ),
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
            // Botão Next fixo no canto inferior direito
            Positioned(
              bottom: 24,
              right: 24,
              child: _buildNextButton(
                onPressed: _isLoading ? null : _handleLogin,
              ),
            ),
            // Loading indicator
            if (_isLoading)
              Positioned(
                bottom: 100,
                left: 0,
                right: 0,
                child: const Center(
                  child: CircularProgressIndicator(
                    valueColor: AlwaysStoppedAnimation<Color>(AppTheme.primary),
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }

  Widget _buildLogo() {
    return Center(
      child: SvgPicture.asset(
        'assets/images/top_screen_logo_raspberry.svg',
        width: 120,
        height: 120,
        fit: BoxFit.contain,
        placeholderBuilder: (context) => Image.asset(
          'assets/images/top_screen_logo_raspberry.png',
          width: 120,
          height: 120,
          fit: BoxFit.contain,
          errorBuilder: (context, error, stackTrace) {
            return Container(
              width: 120,
              height: 120,
              decoration: BoxDecoration(
                color: AppTheme.primary.withOpacity(0.1),
                shape: BoxShape.circle,
              ),
            );
          },
        ),
      ),
    );
  }

  Widget _buildNextButton({
    required VoidCallback? onPressed,
  }) {
    return GestureDetector(
      onTap: onPressed,
      child: SvgPicture.asset(
        'assets/images/Next_page.svg',
        width: 140,
        height: 60,
        fit: BoxFit.contain,
        colorFilter: onPressed == null
            ? ColorFilter.mode(
                AppTheme.grayMedium,
                BlendMode.srcIn,
              )
            : null,
        placeholderBuilder: (context) => Container(
          padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
          decoration: BoxDecoration(
            color: onPressed != null ? AppTheme.primary : AppTheme.grayMedium,
            borderRadius: BorderRadius.circular(30),
            border: Border.all(
              color: (onPressed != null
                      ? AppTheme.primary
                      : AppTheme.grayMedium)
                  .withOpacity(0.3),
              width: 1,
            ),
          ),
          child: const Text(
            'Entrar →',
            style: TextStyle(
              color: AppTheme.white,
              fontSize: 16,
              fontWeight: FontWeight.w600,
            ),
          ),
        ),
        errorBuilder: (context, error, stackTrace) {
          // Fallback se SVG não carregar
          return Container(
            padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
            decoration: BoxDecoration(
              color: onPressed != null ? AppTheme.primary : AppTheme.grayMedium,
              borderRadius: BorderRadius.circular(30),
              border: Border.all(
                color: (onPressed != null
                        ? AppTheme.primary
                        : AppTheme.grayMedium)
                    .withOpacity(0.3),
                width: 1,
              ),
            ),
            child: const Text(
              'Entrar →',
              style: TextStyle(
                color: AppTheme.white,
                fontSize: 16,
                fontWeight: FontWeight.w600,
              ),
            ),
          );
        },
      ),
    );
  }
}

