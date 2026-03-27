class Specialty {
  final String id;
  final String name;
  final String color;
  final String icon;

  const Specialty({
    required this.id,
    required this.name,
    required this.color,
    required this.icon,
  });

  factory Specialty.fromJson(Map<String, dynamic> json) => Specialty(
        id: json['id'] as String,
        name: json['name'] as String,
        color: json['color'] as String,
        icon: json['icon'] as String,
      );
}
