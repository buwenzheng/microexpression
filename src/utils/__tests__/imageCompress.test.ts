import { describe, it, expect } from 'vitest';
import { estimateDataUrlBytes, fitWithinBounds } from '../imageCompress';

describe('imageCompress utilities', () => {
  it('scales oversized portrait and landscape images within bounds while preserving aspect ratio', () => {
    // 2400x3200 portrait -> scales down cleanly to 480x640
    expect(fitWithinBounds(2400, 3200, 480, 640)).toEqual({ width: 480, height: 640 });
    // 1920x1080 landscape -> constrained by maxWidth=480 -> 480x270
    expect(fitWithinBounds(1920, 1080, 480, 640)).toEqual({ width: 480, height: 270 });
  });

  it('never upscales images already smaller than the target bounds', () => {
    expect(fitWithinBounds(320, 400, 480, 640)).toEqual({ width: 320, height: 400 });
  });

  it('estimates decoded payload byte size from base64 data URLs accurately', () => {
    // "hello" (5 bytes) in base64 is "aGVsbG8=" (8 chars with 1 padding =)
    expect(estimateDataUrlBytes('data:text/plain;base64,aGVsbG8=')).toBe(5);
    // "hi" (2 bytes) in base64 is "aGk=" (4 chars with 1 padding =)
    expect(estimateDataUrlBytes('data:text/plain;base64,aGk=')).toBe(2);
    // "a" (1 byte) in base64 is "YQ==" (4 chars with 2 padding ==)
    expect(estimateDataUrlBytes('data:text/plain;base64,YQ==')).toBe(1);
  });
});
