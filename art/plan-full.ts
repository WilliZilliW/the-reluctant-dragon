import { planFor } from './scene';

/** Full: fine hatching under many layers of colour, light and air up to the edges. */
export const plan = planFor({
  id: 'full',
  style:
    'a richly finished English storybook watercolour of about 1900: fine sepia pen lines and hatching under many glowing transparent layers of colour, soft edges in the distance, visible paper grain and brush marks, painted up to the edges',
  light: 'warm low golden light of the setting sun from the left, long soft violet shadows, mist in the vale',
  paper: '#e9e2d0',
  // Whoever paints takes the next one for each painting that has been turned down. So this is the fourth again, whose light and sky are good.
  seeds: { downs: 2 },
});
