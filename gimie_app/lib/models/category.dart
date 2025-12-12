class Category {
  final String id;
  final String name;
  final String imageUrl;
  final int wishesCount;

  Category({
    required this.id,
    required this.name,
    required this.imageUrl,
    this.wishesCount = 0,
  });

  factory Category.fromJson(Map<String, dynamic> json) {
    return Category(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      imageUrl: json['imageUrl'] ?? '',
      wishesCount: json['wishesCount'] ?? 0,
    );
  }
}

