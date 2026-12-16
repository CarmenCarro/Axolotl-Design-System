// Sustituye a @testing-library/user-event dentro del lector virtual de Guidepup.
//
// Al arrancar, el lector llama a userEvent.setup(), que prepara el documento con su propia copia de
// user-event. Esa copia se cruza con la de Storybook (storybook/test) y React deja de ver lo que se
// escribe en los campos: onChange no se llama. Las historias mueven el foco con el userEvent de
// Storybook y el lector solo escucha, así que el suyo no hace falta.
// Lo aplica el alias de .storybook/main.ts. Nadie más importa @testing-library/user-event.
const sinUso = () => {
  throw new Error('El lector virtual no pulsa teclas: usa el userEvent de storybook/test y lector.paso().');
};

export const userEvent = {
  setup: () => ({ click: sinUso, keyboard: sinUso, type: sinUso, pointer: sinUso }),
};

export default userEvent;
