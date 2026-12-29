export interface NewPatient {
  firstName: string;
  secondName: string;
  lastName: string;
  country: string;
  phone: string;
  dateOfBirth: string;
}

export interface Patient extends NewPatient {
  id: number;
  fullName: string;
}
