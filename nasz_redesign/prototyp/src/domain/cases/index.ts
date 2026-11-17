import type { CaseDef } from '../types';
import { martaUs } from './marta-us';
import { janVat } from './jan-vat';
import { ewaDowod } from './ewa-dowod';
import { kacperMandat } from './kacper-mandat';

export const CASES: Record<string, CaseDef> = {
  [martaUs.id]: martaUs,
  [janVat.id]: janVat,
  [ewaDowod.id]: ewaDowod,
  [kacperMandat.id]: kacperMandat,
};
