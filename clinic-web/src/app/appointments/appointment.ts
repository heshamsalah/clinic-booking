export interface NewAppointment {
  doctorId: number;
  patientId: number;
  startsAt: string;
}

export interface Appointment extends NewAppointment {
  id: number;
  patientName: string;
  patientPhone: string;
}
