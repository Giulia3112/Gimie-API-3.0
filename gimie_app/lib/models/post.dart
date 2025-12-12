import 'package:gimie/models/user.dart';

class Post {
  final String id;
  final User user;
  final String imageUrl;
  final String? caption;
  final DateTime createdAt;
  final int likesCount;
  final int commentsCount;

  Post({
    required this.id,
    required this.user,
    required this.imageUrl,
    this.caption,
    required this.createdAt,
    this.likesCount = 0,
    this.commentsCount = 0,
  });

  factory Post.fromJson(Map<String, dynamic> json) {
    return Post(
      id: json['id'] ?? '',
      user: User.fromJson(json['user'] ?? {}),
      imageUrl: json['imageUrl'] ?? '',
      caption: json['caption'],
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : DateTime.now(),
      likesCount: json['likesCount'] ?? 0,
      commentsCount: json['commentsCount'] ?? 0,
    );
  }
}

