import 'package:gimie/models/user.dart';
import 'package:gimie/models/message.dart';

class Conversation {
  final String id;
  final User user;
  final Message? lastMessage;
  final bool isRead;
  final DateTime? updatedAt;

  Conversation({
    required this.id,
    required this.user,
    this.lastMessage,
    this.isRead = false,
    this.updatedAt,
  });

  factory Conversation.fromJson(Map<String, dynamic> json) {
    return Conversation(
      id: json['id'] ?? '',
      user: User.fromJson(json['user'] ?? {}),
      lastMessage: json['lastMessage'] != null
          ? Message.fromJson(json['lastMessage'])
          : null,
      isRead: json['isRead'] ?? false,
      updatedAt: json['updatedAt'] != null
          ? DateTime.parse(json['updatedAt'])
          : null,
    );
  }
}

