/** Every picture, hotspot and close-up uses this coordinate space. */
export const STAGE_WIDTH = 1920;
export const STAGE_HEIGHT = 1080;

export interface StageBox {
  left: number;
  top: number;
  width: number;
  height: number;
  /** Size of one stage unit in CSS pixels. */
  unit: number;
}

/** The largest 16:9 box that fits in the window, centred. */
export function fitStage(windowWidth: number, windowHeight: number): StageBox {
  const unit = Math.min(windowWidth / STAGE_WIDTH, windowHeight / STAGE_HEIGHT);
  const width = STAGE_WIDTH * unit;
  const height = STAGE_HEIGHT * unit;
  return {
    left: (windowWidth - width) / 2,
    top: (windowHeight - height) / 2,
    width,
    height,
    unit,
  };
}
