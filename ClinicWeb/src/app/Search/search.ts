import { Doctor } from '../Doctors/doctor';
import { dialCodeOf } from '../Patients/countries';
import { Patient } from '../Patients/patient';
import { toLatinDigits } from '../Shared/digits';

export function findDoctors(doctors: Doctor[], search: string): Doctor[] {
  return doctors.filter((doctor) =>
    hasEveryWord(
      `${doctor.name} ${doctor.nameArabic} ${doctor.specialty} ${doctor.specialtyArabic}`,
      search,
    ),
  );
}

export function findPatients(patients: Patient[], search: string): Patient[] {
  const digits = toLatinDigits(search)
    .replace(/[\s+-]/g, '')
    .replace(/^00/, '');

  if (/^\d+$/.test(digits)) {
    return patients.filter((patient) =>
      `${dialCodeOf(patient.country)}${patient.phone}`.includes(digits),
    );
  }

  return patients.filter((patient) => hasEveryWord(patient.fullName, search));
}

export function initialsOf(name: string): string {
  return name
    .replace(/^(Dr|د)\. /, '')
    .split(' ')
    .slice(0, 2)
    .map((word) => word[0])
    .join(' ');
}

export function hasEveryWord(text: string, search: string): boolean {
  const simpleText = simplify(text);
  return simplify(search)
    .split(/\s+/)
    .every((word) => simpleText.includes(word));
}

function simplify(text: string): string {
  return toLatinDigits(text)
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\+/g, '')
    .trim();
}
