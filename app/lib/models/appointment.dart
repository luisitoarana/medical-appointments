/// Valid status values for an appointment
enum AppointmentStatus {
  pendiente,
  confirmada,
  cancelada,
  completada;

  String get label {
    switch (this) {
      case AppointmentStatus.pendiente:
        return 'Pendiente';
      case AppointmentStatus.confirmada:
        return 'Confirmada';
      case AppointmentStatus.cancelada:
        return 'Cancelada';
      case AppointmentStatus.completada:
        return 'Completada';
    }
  }

  static AppointmentStatus fromString(String value) {
    return AppointmentStatus.values.firstWhere(
      (e) => e.name == value,
      orElse: () => AppointmentStatus.pendiente,
    );
  }
}

/// Appointment entity returned by the API
class Appointment {
  final String id;
  final String patientName;
  final String doctorName;
  final String appointmentDate;
  final String reason;
  final AppointmentStatus status;
  final String createdAt;
  final String? doctorId;
  final String? specialtyId;
  final int? durationMinutes;
  final String? cancellationReason;

  const Appointment({
    required this.id,
    required this.patientName,
    required this.doctorName,
    required this.appointmentDate,
    required this.reason,
    required this.status,
    required this.createdAt,
    this.doctorId,
    this.specialtyId,
    this.durationMinutes,
    this.cancellationReason,
  });

  factory Appointment.fromJson(Map<String, dynamic> json) => Appointment(
        id: json['id'] as String,
        patientName: json['patientName'] as String,
        doctorName: json['doctorName'] as String,
        appointmentDate: json['appointmentDate'] as String,
        reason: json['reason'] as String,
        status: AppointmentStatus.fromString(json['status'] as String),
        createdAt: json['createdAt'] as String,
        doctorId: json['doctorId'] as String?,
        specialtyId: json['specialtyId'] as String?,
        durationMinutes: json['durationMinutes'] as int?,
        cancellationReason: json['cancellationReason'] as String?,
      );

  Map<String, dynamic> toJson() => {
        'patientName': patientName,
        'doctorName': doctorName,
        'appointmentDate': appointmentDate,
        'reason': reason,
        'status': status.name,
        if (doctorId != null) 'doctorId': doctorId,
        if (specialtyId != null) 'specialtyId': specialtyId,
        if (durationMinutes != null) 'durationMinutes': durationMinutes,
      };

  Appointment copyWith({AppointmentStatus? status}) => Appointment(
        id: id,
        patientName: patientName,
        doctorName: doctorName,
        appointmentDate: appointmentDate,
        reason: reason,
        status: status ?? this.status,
        createdAt: createdAt,
        doctorId: doctorId,
        specialtyId: specialtyId,
        durationMinutes: durationMinutes,
        cancellationReason: cancellationReason,
      );
}
