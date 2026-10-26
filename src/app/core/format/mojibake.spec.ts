import { describe, it, expect } from 'vitest';
import { repairMojibake } from './mojibake';

describe('repairMojibake', () => {
  it('repairs the double-encoded accents the dashboard returns', () => {
    expect(repairMojibake('Al d\u00c3\u00ada')).toBe('Al día');
    expect(repairMojibake('1-30 d\u00c3\u00adas')).toBe('1-30 días');
  });

  it('leaves correctly encoded text untouched', () => {
    expect(repairMojibake('Al día')).toBe('Al día');
    expect(repairMojibake('> 60 días')).toBe('> 60 días');
  });

  it('leaves plain ascii untouched', () => {
    expect(repairMojibake('COPNTRIBUYENTE')).toBe('COPNTRIBUYENTE');
  });

  // Idempotent, so it stays harmless after the backend is fixed.
  it('is stable when applied twice', () => {
    const once = repairMojibake('Al d\u00c3\u00ada');
    expect(repairMojibake(once)).toBe(once);
  });

  it('does not throw on undecodable bytes', () => {
    expect(() => repairMojibake('\u00c3')).not.toThrow();
  });
});
