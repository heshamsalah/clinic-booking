import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { NewPatient, Patient } from './patient';

@Injectable({ providedIn: 'root' })
export class PatientService {
  private readonly http = inject(HttpClient);

  getPatients(): Observable<Patient[]> {
    return this.http.get<Patient[]>('/api/patients');
  }

  addPatient(patient: NewPatient): Observable<Patient> {
    return this.http.post<Patient>('/api/patients', patient);
  }

  removePatient(id: number): Observable<void> {
    return this.http.delete<void>(`/api/patients/${id}`);
  }
}
