import type { Persona, PersonaId } from '../types';
import { marta } from './marta';
import { jan } from './jan';
import { ewa } from './ewa';
import { kacper } from './kacper';

export const PERSONAS: Record<PersonaId, Persona> = { marta, jan, ewa, kacper };
export const PERSONA_ORDER: PersonaId[] = ['marta', 'jan', 'ewa', 'kacper'];
