// Modos de color de Storybook, como los modos Light y Dark de la colección Primitivos de Figma.
export const TEMAS = { claro: 'light', oscuro: 'dark' } as const;
export type Tema = keyof typeof TEMAS;
