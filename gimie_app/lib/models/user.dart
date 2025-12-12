class User {
  final String id;
  final String name;
  final String username;
  final String avatarUrl;
  final int pastesCount;
  final int followersCount;
  final int followsCount;
  final bool isOnline;
  final bool isMe;

  User({
    required this.id,
    required this.name,
    required this.username,
    required this.avatarUrl,
    this.pastesCount = 0,
    this.followersCount = 0,
    this.followsCount = 0,
    this.isOnline = false,
    this.isMe = false,
  });

  factory User.fromJson(Map<String, dynamic> json) {
    return User(
      id: json['id'] ?? '',
      name: json['name'] ?? '',
      username: json['username'] ?? '',
      avatarUrl: json['avatarUrl'] ?? '',
      pastesCount: json['pastesCount'] ?? 0,
      followersCount: json['followersCount'] ?? 0,
      followsCount: json['followsCount'] ?? 0,
      isOnline: json['isOnline'] ?? false,
      isMe: json['isMe'] ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'name': name,
      'username': username,
      'avatarUrl': avatarUrl,
      'pastesCount': pastesCount,
      'followersCount': followersCount,
      'followsCount': followsCount,
      'isOnline': isOnline,
      'isMe': isMe,
    };
  }
}

