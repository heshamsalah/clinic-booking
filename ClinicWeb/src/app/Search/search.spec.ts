import { Doctor } from '../Doctors/doctor';
import { Patient } from '../Patients/patient';
import { findDoctors, findPatients, hasEveryWord, initialsOf } from './search';

const DOCTORS: Doctor[] = [
  {
    id: 1,
    name: 'Dr. Sara Ahmed',
    nameArabic: 'د. سارة أحمد',
    specialty: 'Dentist',
    specialtyArabic: 'أسنان',
  },
  {
    id: 2,
    name: 'Dr. Omar Khalid',
    nameArabic: 'د. عمر خالد',
    specialty: 'Dermatologist',
    specialtyArabic: 'جلدية',
  },
];

const PATIENTS = [
  { id: 1, fullName: 'Fatima Al-Mutairi', country: 'KW', phone: '51234567' },
  { id: 2, fullName: 'Rahul Mathew', country: 'IN', phone: '9876543210' },
] as Patient[];

const ids = (items: { id: number }[]) => items.map((item) => item.id);

describe('search', () => {
  it.each([
    ['sara', [1]],
    ['ahmed sara', [1]],
    ['derma', [2]],
    ['ساره احمد', [1]],
    ['', [1, 2]],
    ['nobody', []],
  ])('finds doctors by name or profession: "%s"', (search, expected) => {
    expect(ids(findDoctors(DOCTORS, search))).toEqual(expected);
  });

  it.each([
    ['mutairi fatima', [1]],
    ['5123', [1]],
    ['+965 5123 4567', [1]],
    ['0096551234567', [1]],
    ['٥١٢٣', [1]],
    ['+91', [2]],
    ['999', []],
  ])('finds patients by name or phone: "%s"', (search, expected) => {
    expect(ids(findPatients(PATIENTS, search))).toEqual(expected);
  });

  it('finds a phone typed with a plus and spaces', () => {
    expect(hasEveryWord('Maha 96590302184 Dr. Sara', '+965 9030 2184')).toBe(true);
    expect(hasEveryWord('Maha 96590302184 Dr. Sara', '+966 9030')).toBe(false);
  });

  it('makes initials without the title', () => {
    expect(initialsOf('Dr. Sara Ahmed')).toBe('S A');
    expect(initialsOf('د. سارة أحمد')).toBe('س أ');
  });
});
