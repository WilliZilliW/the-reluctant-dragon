import { describe, expect, it } from 'vitest';
import { fitStage } from '../view/stage-size';

describe('fitStage', () => {
  it('fills a 16:9 window exactly', () => {
    expect(fitStage(1920, 1080)).toEqual({ left: 0, top: 0, width: 1920, height: 1080, unit: 1 });
  });

  it('leaves bars at the sides of a wide window', () => {
    const box = fitStage(2400, 1080);
    expect(box.height).toBe(1080);
    expect(box.left).toBe(240);
  });

  it('leaves bars above and below a tall window', () => {
    const box = fitStage(960, 1000);
    expect(box.width).toBe(960);
    expect(box.top).toBe(230);
  });
});
