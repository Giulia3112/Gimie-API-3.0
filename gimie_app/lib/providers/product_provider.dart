import 'package:flutter/foundation.dart';
import 'package:gimie/models/product.dart';
import 'package:gimie/services/api_service.dart';

class ProductProvider with ChangeNotifier {
  final ApiService _apiService;
  List<Product> _products = [];
  bool _isLoading = false;
  String? _error;

  ProductProvider(this._apiService);

  List<Product> get products => _products;
  bool get isLoading => _isLoading;
  String? get error => _error;

  Future<void> loadProducts() async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      _products = await _apiService.getProducts();
      _error = null;
    } catch (e) {
      _error = e.toString();
      _products = [];
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<Product?> addProduct(String url) async {
    _isLoading = true;
    _error = null;
    notifyListeners();

    try {
      final product = await _apiService.addProduct(url);
      _products.insert(0, product);
      _error = null;
      notifyListeners();
      return product;
    } catch (e) {
      _error = e.toString();
      notifyListeners();
      return null;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }
}

