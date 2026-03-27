import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import '../models/specialty.dart';
import '../models/doctor.dart';
import '../services/api_service.dart';

/// 4-step wizard: Especialidad → Doctor → Fecha → Horario + Motivo
class FormScreen extends StatefulWidget {
  final ApiService apiService;

  const FormScreen({super.key, required this.apiService});

  @override
  State<FormScreen> createState() => _FormScreenState();
}

class _FormScreenState extends State<FormScreen> {
  int _step = 0; // 0-3

  // Step 1 — Specialty
  List<Specialty> _specialties = [];
  Specialty? _selectedSpecialty;

  // Step 2 — Doctor
  List<Doctor> _doctors = [];
  Doctor? _selectedDoctor;

  // Step 3 — Date
  DateTime? _selectedDate;

  // Step 4 — Slot + Reason
  List<String> _slots = [];
  String? _selectedSlot;
  final _patientCtrl = TextEditingController();
  final _reasonCtrl = TextEditingController();
  final _formKey = GlobalKey<FormState>();

  bool _loading = false;
  String? _error;

  static const _indigo = Color(0xFF4F46E5);

  // ── Step titles & subtitles ───────────────────────────────────────────────

  static const _stepTitles = [
    'Especialidad',
    'Doctor',
    'Fecha',
    'Detalle de la cita',
  ];
  static const _stepSubs = [
    'Selecciona el área médica',
    'Elige tu médico',
    'Escoge el día',
    'Elige horario y motivo',
  ];

  // ── Data loaders ─────────────────────────────────────────────────────────

  Future<void> _loadSpecialties() async {
    setState(() { _loading = true; _error = null; });
    try {
      final data = await widget.apiService.getSpecialties();
      setState(() => _specialties = data);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _loadDoctors() async {
    setState(() { _loading = true; _error = null; _doctors = []; });
    try {
      final data = await widget.apiService.getDoctors(
        specialtyId: _selectedSpecialty?.id,
      );
      setState(() => _doctors = data);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      setState(() => _loading = false);
    }
  }

  Future<void> _loadSlots() async {
    if (_selectedDoctor == null || _selectedDate == null) return;
    final dateStr = DateFormat('yyyy-MM-dd').format(_selectedDate!);
    setState(() { _loading = true; _error = null; _slots = []; _selectedSlot = null; });
    try {
      final data = await widget.apiService.getSlots(_selectedDoctor!.id, dateStr);
      setState(() => _slots = data);
      if (data.isEmpty) {
        setState(() => _error = 'No hay horarios disponibles para este día.');
      }
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      setState(() => _loading = false);
    }
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  @override
  void initState() {
    super.initState();
    _loadSpecialties();
  }

  void _next() {
    setState(() { _error = null; });
    switch (_step) {
      case 0:
        if (_selectedSpecialty == null) {
          setState(() => _error = 'Selecciona una especialidad.');
          return;
        }
        _loadDoctors();
        setState(() => _step = 1);
      case 1:
        if (_selectedDoctor == null) {
          setState(() => _error = 'Selecciona un doctor.');
          return;
        }
        setState(() => _step = 2);
      case 2:
        if (_selectedDate == null) {
          setState(() => _error = 'Selecciona una fecha.');
          return;
        }
        _loadSlots();
        setState(() => _step = 3);
      case 3:
        _submit();
    }
  }

  void _back() {
    if (_step == 0) {
      Navigator.of(context).pop();
      return;
    }
    setState(() { _step--; _error = null; });
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    if (_selectedSlot == null) {
      setState(() => _error = 'Selecciona un horario disponible.');
      return;
    }

    final date = _selectedDate!;
    final parts = _selectedSlot!.split(':');
    final dt = DateTime(
      date.year, date.month, date.day,
      int.parse(parts[0]), int.parse(parts[1]),
    );

    setState(() { _loading = true; _error = null; });
    try {
      await widget.apiService.create(
        patientName: _patientCtrl.text.trim(),
        doctorName: _selectedDoctor!.name,
        appointmentDate: dt.toUtc().toIso8601String(),
        reason: _reasonCtrl.text.trim(),
        doctorId: _selectedDoctor!.id,
        specialtyId: _selectedSpecialty!.id,
        durationMinutes: _selectedDoctor!.slotDurationMinutes,
      );
      if (!mounted) return;
      Navigator.of(context).pop(true);
    } catch (e) {
      setState(() => _error = e.toString().replaceFirst('Exception: ', ''));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  // ── Date picker ───────────────────────────────────────────────────────────

  Future<void> _pickDate() async {
    final now = DateTime.now();
    final picked = await showDatePicker(
      context: context,
      initialDate: _selectedDate ?? now,
      firstDate: now,
      lastDate: DateTime(now.year + 2),
      builder: (ctx, child) => Theme(
        data: Theme.of(ctx).copyWith(
          colorScheme: const ColorScheme.light(primary: _indigo),
        ),
        child: child!,
      ),
    );
    if (picked != null) setState(() => _selectedDate = picked);
  }

  // ── Build ─────────────────────────────────────────────────────────────────

  @override
  void dispose() {
    _patientCtrl.dispose();
    _reasonCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFFF9FAFB),
      appBar: AppBar(
        backgroundColor: Colors.white,
        elevation: 0,
        surfaceTintColor: Colors.transparent,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back_ios_new, size: 18, color: Color(0xFF374151)),
          onPressed: _back,
        ),
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              _stepTitles[_step],
              style: const TextStyle(
                color: Color(0xFF111827),
                fontWeight: FontWeight.bold,
                fontSize: 17,
              ),
            ),
            Text(
              _stepSubs[_step],
              style: const TextStyle(color: Color(0xFF9CA3AF), fontSize: 12),
            ),
          ],
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(5),
          child: _StepBar(step: _step, total: 4),
        ),
      ),
      body: Column(
        children: [
          // Error banner
          if (_error != null)
            Container(
              margin: const EdgeInsets.fromLTRB(16, 12, 16, 0),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: const Color(0xFFFEF2F2),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: const Color(0xFFFECACA)),
              ),
              child: Row(
                children: [
                  const Icon(Icons.error_outline, color: Color(0xFFDC2626), size: 16),
                  const SizedBox(width: 8),
                  Expanded(child: Text(_error!, style: const TextStyle(color: Color(0xFFDC2626), fontSize: 13))),
                ],
              ),
            ),

          // Step content
          Expanded(
            child: _loading && _step != 3
                ? const Center(child: CircularProgressIndicator(color: _indigo))
                : _buildStep(),
          ),

          // Bottom button
          _BottomBar(
            step: _step,
            onNext: _next,
            loading: _loading,
          ),
        ],
      ),
    );
  }

  Widget _buildStep() {
    switch (_step) {
      case 0: return _buildSpecialties();
      case 1: return _buildDoctors();
      case 2: return _buildDatePicker();
      case 3: return _buildDetail();
      default: return const SizedBox.shrink();
    }
  }

  // ── Step 0: Specialties ───────────────────────────────────────────────────

  Widget _buildSpecialties() {
    if (_specialties.isEmpty) {
      return const Center(child: Text('No hay especialidades disponibles.', style: TextStyle(color: Color(0xFF6B7280))));
    }
    return GridView.builder(
      padding: const EdgeInsets.all(16),
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 12,
        mainAxisSpacing: 12,
        childAspectRatio: 1.3,
      ),
      itemCount: _specialties.length,
      itemBuilder: (_, i) {
        final sp = _specialties[i];
        final selected = _selectedSpecialty?.id == sp.id;
        return GestureDetector(
          onTap: () => setState(() => _selectedSpecialty = sp),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 150),
            decoration: BoxDecoration(
              color: selected ? _indigo : Colors.white,
              borderRadius: BorderRadius.circular(16),
              border: Border.all(
                color: selected ? _indigo : const Color(0xFFE5E7EB),
                width: selected ? 2 : 1,
              ),
              boxShadow: selected
                  ? [BoxShadow(color: _indigo.withValues(alpha: 0.2), blurRadius: 8, offset: const Offset(0, 4))]
                  : [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 4)],
            ),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Text(sp.icon, style: const TextStyle(fontSize: 32)),
                const SizedBox(height: 8),
                Text(
                  sp.name,
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: selected ? Colors.white : const Color(0xFF374151),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }

  // ── Step 1: Doctors ───────────────────────────────────────────────────────

  Widget _buildDoctors() {
    if (_doctors.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(32),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(Icons.person_off_outlined, size: 48, color: Color(0xFFD1D5DB)),
              const SizedBox(height: 12),
              Text(
                'No hay doctores disponibles para ${_selectedSpecialty?.name ?? "esta especialidad"}.',
                textAlign: TextAlign.center,
                style: const TextStyle(color: Color(0xFF6B7280)),
              ),
            ],
          ),
        ),
      );
    }
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: _doctors.length,
      separatorBuilder: (_, __) => const SizedBox(height: 10),
      itemBuilder: (_, i) {
        final doc = _doctors[i];
        final selected = _selectedDoctor?.id == doc.id;
        return GestureDetector(
          onTap: () => setState(() => _selectedDoctor = doc),
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 150),
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: selected ? const Color(0xFFEEF2FF) : Colors.white,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: selected ? _indigo : const Color(0xFFE5E7EB),
                width: selected ? 2 : 1,
              ),
            ),
            child: Row(
              children: [
                CircleAvatar(
                  radius: 22,
                  backgroundColor: selected ? _indigo : const Color(0xFFE0E7FF),
                  child: Text(
                    doc.name.substring(0, 1).toUpperCase(),
                    style: TextStyle(
                      color: selected ? Colors.white : _indigo,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(doc.name, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15, color: Color(0xFF111827))),
                      const SizedBox(height: 2),
                      Text(doc.specialtyName, style: const TextStyle(fontSize: 12, color: Color(0xFF6B7280))),
                      const SizedBox(height: 2),
                      Text('Consultas de ${doc.slotDurationMinutes} min', style: const TextStyle(fontSize: 11, color: Color(0xFF9CA3AF))),
                    ],
                  ),
                ),
                if (selected)
                  const Icon(Icons.check_circle, color: _indigo, size: 20),
              ],
            ),
          ),
        );
      },
    );
  }

  // ── Step 2: Date picker ───────────────────────────────────────────────────

  Widget _buildDatePicker() {
    final dateStr = _selectedDate != null
        ? DateFormat("EEEE d 'de' MMMM yyyy", 'es').format(_selectedDate!)
        : null;

    return Padding(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text(
            'Selecciona el día de tu cita',
            style: TextStyle(fontSize: 15, fontWeight: FontWeight.w600, color: Color(0xFF374151)),
          ),
          const SizedBox(height: 20),
          GestureDetector(
            onTap: _pickDate,
            child: Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: _selectedDate != null ? const Color(0xFFEEF2FF) : Colors.white,
                borderRadius: BorderRadius.circular(16),
                border: Border.all(
                  color: _selectedDate != null ? _indigo : const Color(0xFFD1D5DB),
                  width: _selectedDate != null ? 2 : 1,
                ),
              ),
              child: Column(
                children: [
                  Icon(
                    Icons.calendar_month_outlined,
                    size: 48,
                    color: _selectedDate != null ? _indigo : const Color(0xFF9CA3AF),
                  ),
                  const SizedBox(height: 12),
                  Text(
                    dateStr ?? 'Toca para seleccionar fecha',
                    textAlign: TextAlign.center,
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: _selectedDate != null ? _indigo : const Color(0xFF9CA3AF),
                    ),
                  ),
                ],
              ),
            ),
          ),
          if (_selectedDate != null) ...[
            const SizedBox(height: 16),
            OutlinedButton.icon(
              onPressed: _pickDate,
              icon: const Icon(Icons.edit_calendar_outlined, size: 16),
              label: const Text('Cambiar fecha'),
              style: OutlinedButton.styleFrom(
                foregroundColor: _indigo,
                side: const BorderSide(color: _indigo),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
              ),
            ),
          ],
        ],
      ),
    );
  }

  // ── Step 3: Slot + Reason ─────────────────────────────────────────────────

  Widget _buildDetail() {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Slot grid
            const _Label('Horario disponible'),
            const SizedBox(height: 8),
            if (_loading)
              const Center(child: CircularProgressIndicator(color: _indigo))
            else if (_slots.isEmpty)
              const Text('Sin horarios disponibles.', style: TextStyle(color: Color(0xFF9CA3AF)))
            else
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: _slots.map((slot) {
                  final sel = _selectedSlot == slot;
                  return GestureDetector(
                    onTap: () => setState(() => _selectedSlot = slot),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 120),
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                      decoration: BoxDecoration(
                        color: sel ? _indigo : Colors.white,
                        borderRadius: BorderRadius.circular(10),
                        border: Border.all(
                          color: sel ? _indigo : const Color(0xFFD1D5DB),
                          width: sel ? 2 : 1,
                        ),
                      ),
                      child: Text(
                        slot,
                        style: TextStyle(
                          fontWeight: FontWeight.w600,
                          fontSize: 14,
                          color: sel ? Colors.white : const Color(0xFF374151),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),

            const SizedBox(height: 20),

            // Patient name
            const _Label('Tu nombre completo'),
            const SizedBox(height: 6),
            TextFormField(
              controller: _patientCtrl,
              decoration: _decor('Ej: María González'),
              validator: (v) => (v?.trim().isEmpty ?? true) ? 'Campo obligatorio' : null,
            ),

            const SizedBox(height: 16),

            // Reason
            const _Label('Motivo de la consulta'),
            const SizedBox(height: 6),
            TextFormField(
              controller: _reasonCtrl,
              maxLines: 3,
              decoration: _decor('Describe brevemente el motivo...'),
              validator: (v) => (v?.trim().isEmpty ?? true) ? 'Campo obligatorio' : null,
            ),

            const SizedBox(height: 20),

            // Summary card
            if (_selectedDoctor != null && _selectedDate != null && _selectedSlot != null)
              _SummaryCard(
                specialty: _selectedSpecialty?.name ?? '',
                doctor: _selectedDoctor!.name,
                date: DateFormat("d MMM yyyy", 'es').format(_selectedDate!),
                slot: _selectedSlot!,
              ),
          ],
        ),
      ),
    );
  }

  InputDecoration _decor(String hint) => InputDecoration(
    hintText: hint,
    hintStyle: const TextStyle(color: Color(0xFFD1D5DB), fontSize: 14),
    contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
    border: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFD1D5DB))),
    enabledBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFD1D5DB))),
    focusedBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: _indigo, width: 2)),
    errorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFEF4444))),
    focusedErrorBorder: OutlineInputBorder(borderRadius: BorderRadius.circular(12), borderSide: const BorderSide(color: Color(0xFFEF4444), width: 2)),
    filled: true,
    fillColor: const Color(0xFFFAFAFA),
  );
}

// ── Helper widgets ────────────────────────────────────────────────────────────

class _Label extends StatelessWidget {
  final String text;
  const _Label(this.text);

  @override
  Widget build(BuildContext context) => Text(
    text,
    style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w600, color: Color(0xFF374151)),
  );
}

class _StepBar extends StatelessWidget {
  final int step;
  final int total;
  const _StepBar({required this.step, required this.total});

  @override
  Widget build(BuildContext context) {
    return Row(
      children: List.generate(total, (i) {
        final done = i <= step;
        return Expanded(
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 300),
            height: 4,
            margin: EdgeInsets.only(right: i < total - 1 ? 2 : 0),
            decoration: BoxDecoration(
              color: done ? const Color(0xFF4F46E5) : const Color(0xFFE5E7EB),
              borderRadius: BorderRadius.circular(2),
            ),
          ),
        );
      }),
    );
  }
}

class _BottomBar extends StatelessWidget {
  final int step;
  final VoidCallback onNext;
  final bool loading;
  const _BottomBar({required this.step, required this.onNext, required this.loading});

  @override
  Widget build(BuildContext context) {
    final labels = ['Siguiente', 'Siguiente', 'Ver horarios', 'Confirmar cita'];
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
      decoration: const BoxDecoration(
        color: Colors.white,
        border: Border(top: BorderSide(color: Color(0xFFE5E7EB))),
      ),
      child: SizedBox(
        width: double.infinity,
        child: ElevatedButton(
          onPressed: loading ? null : onNext,
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFF4F46E5),
            foregroundColor: Colors.white,
            padding: const EdgeInsets.symmetric(vertical: 16),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
            elevation: 0,
          ),
          child: loading
              ? const SizedBox(width: 20, height: 20, child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
              : Text(labels[step], style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 15)),
        ),
      ),
    );
  }
}

class _SummaryCard extends StatelessWidget {
  final String specialty;
  final String doctor;
  final String date;
  final String slot;
  const _SummaryCard({required this.specialty, required this.doctor, required this.date, required this.slot});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFFEEF2FF),
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: const Color(0xFFC7D2FE)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          const Text('Resumen de tu cita', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 13, color: Color(0xFF4338CA))),
          const SizedBox(height: 10),
          _Row(icon: Icons.medical_services_outlined, label: specialty),
          _Row(icon: Icons.person_outline, label: doctor),
          _Row(icon: Icons.calendar_today_outlined, label: '$date · $slot'),
        ],
      ),
    );
  }
}

class _Row extends StatelessWidget {
  final IconData icon;
  final String label;
  const _Row({required this.icon, required this.label});

  @override
  Widget build(BuildContext context) => Padding(
    padding: const EdgeInsets.only(bottom: 6),
    child: Row(
      children: [
        Icon(icon, size: 14, color: const Color(0xFF6366F1)),
        const SizedBox(width: 8),
        Expanded(child: Text(label, style: const TextStyle(fontSize: 13, color: Color(0xFF374151)))),
      ],
    ),
  );
}
