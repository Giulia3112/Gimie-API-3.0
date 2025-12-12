import 'package:gimie/models/user.dart';
import 'package:gimie/models/post.dart';
import 'package:gimie/models/conversation.dart';
import 'package:gimie/models/message.dart';
import 'package:gimie/models/category.dart';
import 'package:gimie/models/product.dart';

class MockData {
  // Usuário atual (mockado)
  static final User currentUser = User(
    id: '1',
    name: 'Giulia Alvares',
    username: 'giuliaalvares',
    avatarUrl: 'https://i.pravatar.cc/150?img=12',
    pastesCount: 35,
    followersCount: 1552,
    followsCount: 128,
    isOnline: true,
    isMe: true,
  );

  // Usuários mockados
  static final List<User> users = [
    currentUser,
    User(
      id: '2',
      name: 'Bruna Alvares',
      username: 'brunaalvares',
      avatarUrl: 'https://i.pravatar.cc/150?img=12',
      pastesCount: 28,
      followersCount: 892,
      followsCount: 156,
    ),
    User(
      id: '3',
      name: 'Masi Ramezanzade',
      username: 'masi',
      avatarUrl: 'https://i.pravatar.cc/150?img=47',
      isOnline: true,
    ),
    User(
      id: '4',
      name: 'Jakob Curtis',
      username: 'jakob',
      avatarUrl: 'https://i.pravatar.cc/150?img=33',
    ),
    User(
      id: '5',
      name: 'Abram Levin',
      username: 'abram',
      avatarUrl: 'https://i.pravatar.cc/150?img=15',
    ),
  ];

  // Posts mockados
  static final List<Post> posts = [
    Post(
      id: '1',
      user: users[1],
      imageUrl: 'https://picsum.photos/400/500?random=1',
      caption: 'New puffer jacket!',
      createdAt: DateTime.now().subtract(const Duration(hours: 2)),
      likesCount: 124,
      commentsCount: 12,
    ),
    Post(
      id: '2',
      user: currentUser,
      imageUrl: 'https://picsum.photos/400/500?random=2',
      caption: 'Art gallery visit',
      createdAt: DateTime.now().subtract(const Duration(hours: 5)),
      likesCount: 89,
      commentsCount: 7,
    ),
    Post(
      id: '3',
      user: users[1],
      imageUrl: 'https://picsum.photos/400/500?random=3',
      createdAt: DateTime.now().subtract(const Duration(days: 1)),
      likesCount: 256,
      commentsCount: 34,
    ),
  ];

  // Conversas mockadas
  static final List<Conversation> conversations = [
    Conversation(
      id: '1',
      user: users[2],
      lastMessage: Message(
        id: '1',
        sender: users[2],
        text: 'Hey, how\'s it goin?',
        createdAt: DateTime.now().subtract(const Duration(minutes: 30)),
        isMe: false,
      ),
      isRead: false,
      updatedAt: DateTime.now().subtract(const Duration(minutes: 30)),
    ),
    Conversation(
      id: '2',
      user: users[3],
      lastMessage: Message(
        id: '2',
        sender: users[3],
        text: 'Yo, are you going to the Jake\'s wedding?',
        createdAt: DateTime.now().subtract(const Duration(hours: 2)),
        isMe: false,
      ),
      isRead: true,
      updatedAt: DateTime.now().subtract(const Duration(hours: 2)),
    ),
    Conversation(
      id: '3',
      user: users[4],
      lastMessage: Message(
        id: '3',
        sender: users[4],
        text: 'Amir said we\'d be staying over for a while... but ...',
        createdAt: DateTime.now().subtract(const Duration(hours: 5)),
        isMe: false,
      ),
      isRead: false,
      updatedAt: DateTime.now().subtract(const Duration(hours: 5)),
    ),
  ];

  // Mensagens mockadas para chat
  static List<Message> getMessagesForConversation(String conversationId) {
    if (conversationId == '1') {
      return [
        Message(
          id: '1',
          sender: users[2],
          text: 'we r goin to c the lions',
          createdAt: DateTime.now().subtract(const Duration(minutes: 45)),
          isMe: false,
        ),
        Message(
          id: '2',
          sender: users[2],
          text: 'they are doing a feed thing event at the zoo..',
          createdAt: DateTime.now().subtract(const Duration(minutes: 44)),
          isMe: false,
        ),
        Message(
          id: '3',
          sender: currentUser,
          text: 'when?',
          createdAt: DateTime.now().subtract(const Duration(minutes: 40)),
          isMe: true,
        ),
        Message(
          id: '4',
          sender: currentUser,
          text: 'see the lions or sea lions? also, is mac there with u??',
          createdAt: DateTime.now().subtract(const Duration(minutes: 39)),
          isMe: true,
        ),
      ];
    }
    return [];
  }

  // Categorias mockadas
  static final List<Category> categories = [
    Category(
      id: '1',
      name: 'Computers',
      imageUrl: 'https://picsum.photos/300/300?random=10',
      wishesCount: 128,
    ),
    Category(
      id: '2',
      name: 'Black T\'s',
      imageUrl: 'https://picsum.photos/300/300?random=11',
      wishesCount: 47,
    ),
    Category(
      id: '3',
      name: 'Books',
      imageUrl: 'https://picsum.photos/300/300?random=12',
      wishesCount: 432,
    ),
    Category(
      id: '4',
      name: 'Electronics',
      imageUrl: 'https://picsum.photos/300/300?random=13',
      wishesCount: 89,
    ),
  ];

  // Produtos mockados (serão substituídos pelos da API)
  static final List<Product> mockProducts = [
    Product(
      id: 1,
      nome: 'Computer PC1',
      preco: '\$ 1,500.00',
      precoValor: 1500.0,
      moeda: 'USD',
      moedaSimbolo: '\$',
      imagem: 'https://picsum.photos/300/300?random=20',
      url: 'https://example.com/product1',
    ),
    Product(
      id: 2,
      nome: 'Laptop Pro',
      preco: 'R\$ 3.999,90',
      precoValor: 3999.90,
      moeda: 'BRL',
      moedaSimbolo: 'R\$',
      imagem: 'https://picsum.photos/300/300?random=21',
      url: 'https://example.com/product2',
    ),
    Product(
      id: 3,
      nome: 'Smartphone X',
      preco: '€ 899,99',
      precoValor: 899.99,
      moeda: 'EUR',
      moedaSimbolo: '€',
      imagem: 'https://picsum.photos/300/300?random=22',
      url: 'https://example.com/product3',
    ),
  ];
}

