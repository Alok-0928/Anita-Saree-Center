export const colourNames = ['Pink', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple'] as const;
export type ColourName = (typeof colourNames)[number];

export const colourSwatches: Record<ColourName, string> = {
  Pink: '#d84a83',
  Orange: '#ee7b30',
  Yellow: '#d9a114',
  Green: '#5d9b7c',
  Blue: '#8fb2dc',
  Purple: '#9d7da3',
};
