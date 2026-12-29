export interface NewAppointment {
  doctorId: number;
  patientId: number;
  startsAt: string;
}

export interface Appointment extends NewAppointment {
  id: number;
  patientName: string;
  patientCountry: string;
  patientPhone: string;
  isCancelled: boolean;
  hasAttended: boolean;
}

export interface ClinicHours {
  times: string[];
  openDays: number[];
  slotMinutes: number;
  lastDay: string;
}
