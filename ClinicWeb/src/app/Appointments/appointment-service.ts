import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Appointment, ClinicHours, NewAppointment } from './appointment';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly http = inject(HttpClient);

  getHours(): Observable<ClinicHours> {
    return this.http.get<ClinicHours>('/api/appointments/hours');
  }

  getAll(from: string, to: string): Observable<Appointment[]> {
    return this.http.get<Appointment[]>('/api/appointments/all', { params: { from, to } });
  }

  book(appointment: NewAppointment): Observable<Appointment> {
    return this.http.post<Appointment>('/api/appointments', appointment);
  }

  setAttended(id: number, hasAttended: boolean): Observable<void> {
    return this.http.put<void>(`/api/appointments/${id}/attended`, hasAttended);
  }

  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`/api/appointments/${id}`);
  }
}
