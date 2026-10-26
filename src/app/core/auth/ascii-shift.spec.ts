import { describe, it, expect } from 'vitest';
import { asciiShift } from './ascii-shift';

// The API compares the received value against the stored column verbatim, and
// the web client sends the password already shifted. Every client must apply
// the same shift or no account can authenticate.
describe('asciiShift', () => {
  it('shifts printable ascii up by 128', () => {
    expect(asciiShift('123')).toBe('\u00b1\u00b2\u00b3');
  });

  it('is its own inverse', () => {
    expect(asciiShift(asciiShift('Fercas3007*'))).toBe('Fercas3007*');
  });

  it('leaves no printable character in the output', () => {
    const shifted = asciiShift('Fercas3007*');
    expect(shifted.length).toBe(11);
    for (const char of shifted) {
      expect(char.charCodeAt(0)).toBeGreaterThanOrEqual(128);
    }
  });

  it('handles an empty value', () => {
    expect(asciiShift('')).toBe('');
  });

  it('round-trips the exact shape the backend compares', () => {
    // 177 - 128 = 49 = '1', 178 - 128 = 50 = '2', 179 - 128 = 51 = '3'
    expect(asciiShift('\u00b1\u00b2\u00b3')).toBe('123');
  });
});
