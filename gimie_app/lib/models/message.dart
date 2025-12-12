import 'package:gimie/models/user.dart';

class Message {
  final String id;
  final User sender;
  final String text;
  final DateTime createdAt;
  final bool isMe;

  Message({
    required this.id,
    required this.sender,
    required this.text,
    required this.createdAt,
    this.isMe = false,
  });

  factory Message.fromJson(Map<String, dynamic> json) {
    return Message(
      id: json['id'] ?? '',
      sender: User.fromJson(json['sender'] ?? {}),
      text: json['text'] ?? '',
      createdAt: json['createdAt'] != null
          ? DateTime.parse(json['createdAt'])
          : DateTime.now(),
      isMe: json['isMe'] ?? false,
    );
  }
}

