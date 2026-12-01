import {describe,it,expect} from 'vitest';
import {emptyStore,parseMinimum,parseDates,validateStore} from '../src/model.ts';
describe('Vite project smoke tests',()=>{it('empty schema is valid',()=>expect(validateStore(emptyStore())).toEqual(emptyStore()));it('optional thresholds',()=>{expect(parseMinimum('')).toBeNull();expect(parseMinimum('500')).toBe(500)});it('closure date validation',()=>expect(()=>parseDates('2026-02-30')).toThrow())});
