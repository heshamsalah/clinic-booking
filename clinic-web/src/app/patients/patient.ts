export interface NewPatient {
  fullName: string;
  phone: string;
  dateOfBirth: string;
}

export interface Patient extends NewPatient {
  id: number;
}
