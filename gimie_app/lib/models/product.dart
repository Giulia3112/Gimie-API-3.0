class Product {
  final int? id;
  final String nome;
  final String preco;
  final double? precoValor;
  final String? moeda;
  final String? moedaNome;
  final String? moedaSimbolo;
  final String imagem;
  final String url;
  final DateTime? createdAt;

  Product({
    this.id,
    required this.nome,
    required this.preco,
    this.precoValor,
    this.moeda,
    this.moedaNome,
    this.moedaSimbolo,
    required this.imagem,
    required this.url,
    this.createdAt,
  });

  factory Product.fromJson(Map<String, dynamic> json) {
    return Product(
      id: json['id'],
      nome: json['nome'] ?? '',
      preco: json['preco'] ?? '--',
      precoValor: json['preco_valor']?.toDouble(),
      moeda: json['moeda'],
      moedaNome: json['moeda_nome'],
      moedaSimbolo: json['moeda_simbolo'],
      imagem: json['imagem'] ?? '',
      url: json['url'] ?? '',
      createdAt: json['created_at'] != null
          ? DateTime.parse(json['created_at'])
          : null,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'nome': nome,
      'preco': preco,
      'preco_valor': precoValor,
      'moeda': moeda,
      'moeda_nome': moedaNome,
      'moeda_simbolo': moedaSimbolo,
      'imagem': imagem,
      'url': url,
      'created_at': createdAt?.toIso8601String(),
    };
  }
}

