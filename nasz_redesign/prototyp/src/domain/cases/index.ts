import type { CaseDef } from '../types';
import { martaUs } from './marta-us';
import { janVat } from './jan-vat';
import { ewaDowod } from './ewa-dowod';
import { kacperMandat } from './kacper-mandat';
import { zuzannaKrk } from './zuzanna-krk';
import { bartekPkk } from './bartek-pkk';

export const CASES: Record<string, CaseDef> = {
  [martaUs.id]: martaUs,
  [janVat.id]: janVat,
  [ewaDowod.id]: ewaDowod,
  [kacperMandat.id]: kacperMandat,
  [zuzannaKrk.id]: zuzannaKrk,
  [bartekPkk.id]: bartekPkk,
};
