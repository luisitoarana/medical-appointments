class Doctor {
  final String id;
  final String name;
  final String specialtyId;
  final String specialtyName;
  final int slotDurationMinutes;

  const Doctor({
    required this.id,
    required this.name,
    required this.specialtyId,
    required this.specialtyName,
    required this.slotDurationMinutes,
  });

  factory Doctor.fromJson(Map<String, dynamic> json) => Doctor(
        id: json['id'] as String,
        name: json['name'] as String,
        specialtyId: json['specialtyId'] as String,
        specialtyName: json['specialtyName'] as String,
        slotDurationMinutes: json['slotDurationMinutes'] as int,
      );
}
