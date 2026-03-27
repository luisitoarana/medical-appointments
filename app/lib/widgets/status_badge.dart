import 'package:flutter/material.dart';
import '../models/appointment.dart';

/// Colored pill badge displaying the appointment status
class StatusBadge extends StatelessWidget {
  final AppointmentStatus status;

  const StatusBadge({super.key, required this.status});

  @override
  Widget build(BuildContext context) {
    final (label, bg, fg) = switch (status) {
      AppointmentStatus.pendiente => (
          'Pendiente',
          const Color(0xFFFEF3C7),
          const Color(0xFFB45309),
        ),
      AppointmentStatus.confirmada => (
          'Confirmada',
          const Color(0xFFD1FAE5),
          const Color(0xFF065F46),
        ),
      AppointmentStatus.cancelada => (
          'Cancelada',
          const Color(0xFFFEE2E2),
          const Color(0xFFB91C1C),
        ),
      AppointmentStatus.completada => (
          'Completada',
          const Color(0xFFCCFBF1),
          const Color(0xFF0F766E),
        ),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Container(
            width: 6,
            height: 6,
            decoration: BoxDecoration(color: fg, shape: BoxShape.circle),
          ),
          const SizedBox(width: 5),
          Text(
            label,
            style: TextStyle(
              color: fg,
              fontSize: 12,
              fontWeight: FontWeight.w600,
            ),
          ),
        ],
      ),
    );
  }
}
