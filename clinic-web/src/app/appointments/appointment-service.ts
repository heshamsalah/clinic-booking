import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { Appointment, NewAppointment } from './appointment';

@Injectable({ providedIn: 'root' })
export class AppointmentService {
  private readonly http = inject(HttpClient);

  getForDoctor(doctorId: number, date: string): Observable<Appointment[]> {
    return this.http.get<Appointment[]>('/api/appointments', { params: { doctorId, date } });
  }

  getForDoctors(doctorIds: number[], date: string): Observable<Appointment[]> {
    return forkJoin(doctorIds.map((doctorId) => this.getForDoctor(doctorId, date))).pipe(
      map((lists) => lists.flat().sort((a, b) => a.startsAt.localeCompare(b.startsAt))),
    );
  }

  book(appointment: NewAppointment): Observable<Appointment> {
    return this.http.post<Appointment>('/api/appointments', appointment);
  }

  cancel(id: number): Observable<void> {
    return this.http.delete<void>(`/api/appointments/${id}`);
  }
}
