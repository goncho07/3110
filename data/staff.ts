import { Staff } from '@/types';

export const staff: Staff[] = [
  {
    dni: '10203040',
    name: 'MORALES, ANGEL G.',
    area: 'Dirección',
    role: 'Director',
    avatarUrl: 'https://i.pravatar.cc/150?u=10203040',
    category: 'Director',
    status: 'Activo',
    sede: 'Norte',
    tags: [],
  },
  {
    dni: '20304050',
    name: 'GARCIA, ANA',
    area: 'Matemática',
    role: 'Docente Secundaria',
    avatarUrl: 'https://i.pravatar.cc/150?u=20304050',
    category: 'Docente',
    status: 'Activo',
    sede: 'Norte',
    tags: ['Coordinador'],
    notesProgress: 95,
    attendancePercentage: 99
  },
  {
    dni: '30405060',
    name: 'PEREZ, JUAN',
    area: 'Comunicación',
    role: 'Docente Primaria',
    avatarUrl: 'https://i.pravatar.cc/150?u=30405060',
    category: 'Docente',
    status: 'Activo',
    sede: 'Norte',
    tags: [],
    notesProgress: 88,
    attendancePercentage: 97
  },
  {
    dni: '40506070',
    name: 'RAMOS, LUISA',
    area: 'Secretaría Académica',
    role: 'Administrativo',
    avatarUrl: 'https://i.pravatar.cc/150?u=40506070',
    category: 'Administrativo',
    status: 'Activo',
    sede: 'Norte',
    tags: [],
  }
];
