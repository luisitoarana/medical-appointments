import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/appointment.dart';
import '../models/specialty.dart';
import '../models/doctor.dart';
import 'auth_service.dart';

/// Handles all HTTP calls to the appointments API
class ApiService {
  final String baseUrl;
  final AuthService authService;

  ApiService({required this.baseUrl, required this.authService});

  // ── Helpers ──────────────────────────────────────────────────────────────

  Future<Map<String, String>> _headers() async {
    final token = await authService.getToken();
    return {
      'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  /// Throws a readable exception from an error response body
  void _throwIfError(http.Response response) {
    if (response.statusCode >= 200 && response.statusCode < 300) return;

    String message = 'Error ${response.statusCode}';
    try {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      message = (body['message'] as String?) ?? message;
    } catch (_) {}
    throw Exception(message);
  }

  // ── Appointments CRUD ────────────────────────────────────────────────────

  /// GET /appointments
  Future<List<Appointment>> getAll() async {
    final response = await http.get(
      Uri.parse('$baseUrl/appointments'),
      headers: await _headers(),
    );
    _throwIfError(response);
    final list = jsonDecode(response.body) as List<dynamic>;
    return list
        .map((e) => Appointment.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  /// GET /appointments/:id
  Future<Appointment> getById(String id) async {
    final response = await http.get(
      Uri.parse('$baseUrl/appointments/$id'),
      headers: await _headers(),
    );
    _throwIfError(response);
    return Appointment.fromJson(
        jsonDecode(response.body) as Map<String, dynamic>);
  }

  /// POST /appointments
  Future<Appointment> create({
    required String patientName,
    required String doctorName,
    required String appointmentDate,
    required String reason,
    String? doctorId,
    String? specialtyId,
    int? durationMinutes,
  }) async {
    final response = await http.post(
      Uri.parse('$baseUrl/appointments'),
      headers: await _headers(),
      body: jsonEncode({
        'patientName': patientName,
        'doctorName': doctorName,
        'appointmentDate': appointmentDate,
        'reason': reason,
        if (doctorId != null) 'doctorId': doctorId,
        if (specialtyId != null) 'specialtyId': specialtyId,
        if (durationMinutes != null) 'durationMinutes': durationMinutes,
      }),
    );
    _throwIfError(response);
    return Appointment.fromJson(
        jsonDecode(response.body) as Map<String, dynamic>);
  }

  // ── Specialties ──────────────────────────────────────────────────────────

  /// GET /specialties
  Future<List<Specialty>> getSpecialties() async {
    final response = await http.get(
      Uri.parse('$baseUrl/specialties'),
      headers: await _headers(),
    );
    _throwIfError(response);
    final list = jsonDecode(response.body) as List<dynamic>;
    return list
        .map((e) => Specialty.fromJson(e as Map<String, dynamic>))
        .toList();
  }

  // ── Doctors ──────────────────────────────────────────────────────────────

  /// GET /doctors
  Future<List<Doctor>> getDoctors({String? specialtyId}) async {
    final response = await http.get(
      Uri.parse('$baseUrl/doctors'),
      headers: await _headers(),
    );
    _throwIfError(response);
    final list = jsonDecode(response.body) as List<dynamic>;
    final doctors = list
        .map((e) => Doctor.fromJson(e as Map<String, dynamic>))
        .toList();
    if (specialtyId != null) {
      return doctors.where((d) => d.specialtyId == specialtyId).toList();
    }
    return doctors;
  }

  /// GET /doctors/:id/slots?date=YYYY-MM-DD
  Future<List<String>> getSlots(String doctorId, String date) async {
    final response = await http.get(
      Uri.parse('$baseUrl/doctors/$doctorId/slots?date=$date'),
      headers: await _headers(),
    );
    _throwIfError(response);
    final body = jsonDecode(response.body) as Map<String, dynamic>;
    final slots = body['slots'] as List<dynamic>;
    return slots.map((s) => s as String).toList();
  }

  /// PUT /appointments/:id
  Future<Appointment> update({
    required String id,
    required String patientName,
    required String doctorName,
    required String appointmentDate,
    required String reason,
    required AppointmentStatus status,
  }) async {
    final response = await http.put(
      Uri.parse('$baseUrl/appointments/$id'),
      headers: await _headers(),
      body: jsonEncode({
        'patientName': patientName,
        'doctorName': doctorName,
        'appointmentDate': appointmentDate,
        'reason': reason,
        'status': status.name,
      }),
    );
    _throwIfError(response);
    return Appointment.fromJson(
        jsonDecode(response.body) as Map<String, dynamic>);
  }

  /// PATCH /appointments/:id/status
  Future<Appointment> updateStatus(String id, AppointmentStatus status) async {
    final response = await http.patch(
      Uri.parse('$baseUrl/appointments/$id/status'),
      headers: await _headers(),
      body: jsonEncode({'status': status.name}),
    );
    _throwIfError(response);
    return Appointment.fromJson(
        jsonDecode(response.body) as Map<String, dynamic>);
  }

  /// DELETE /appointments/:id
  Future<void> delete(String id) async {
    final response = await http.delete(
      Uri.parse('$baseUrl/appointments/$id'),
      headers: await _headers(),
    );
    _throwIfError(response);
  }
}
