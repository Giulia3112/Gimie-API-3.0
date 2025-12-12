import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:gimie/models/product.dart';

class ApiService {
  // URL da API em produção (Railway)
  static const String baseUrl = 'https://web-production-3495.up.railway.app/api';
  
  // URLs alternativas para desenvolvimento local:
  // Para emulador Android: 'http://10.0.2.2:3000/api'
  // Para iOS Simulator: 'http://localhost:3000/api'
  // Para dispositivo físico: 'http://SEU_IP_LOCAL:3000/api'

  Future<List<Product>> getProducts() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/links'));
      
      if (response.statusCode == 200) {
        final List<dynamic> data = json.decode(response.body);
        return data.map((json) => Product.fromJson(json)).toList();
      } else {
        throw Exception('Failed to load products');
      }
    } catch (e) {
      print('Error fetching products: $e');
      rethrow;
    }
  }

  Future<Product> addProduct(String url) async {
    try {
      final response = await http.post(
        Uri.parse('$baseUrl/links'),
        headers: {'Content-Type': 'application/json'},
        body: json.encode({'url': url}),
      );

      if (response.statusCode == 201 || response.statusCode == 200) {
        return Product.fromJson(json.decode(response.body));
      } else {
        throw Exception('Failed to add product');
      }
    } catch (e) {
      print('Error adding product: $e');
      rethrow;
    }
  }

  Future<Product?> getProductById(int id) async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/links/$id'));
      
      if (response.statusCode == 200) {
        return Product.fromJson(json.decode(response.body));
      } else {
        return null;
      }
    } catch (e) {
      print('Error fetching product: $e');
      return null;
    }
  }

  Future<List<Map<String, dynamic>>> getSupportedCurrencies() async {
    try {
      final response = await http.get(Uri.parse('$baseUrl/moedas'));
      
      if (response.statusCode == 200) {
        return List<Map<String, dynamic>>.from(json.decode(response.body));
      } else {
        return [];
      }
    } catch (e) {
      print('Error fetching currencies: $e');
      return [];
    }
  }
}

