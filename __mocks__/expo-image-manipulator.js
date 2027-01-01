// Redução falsa: devolve o mesmo nome de arquivo com "-menor".
export const SaveFormat = { JPEG: 'jpeg' };
export const saveAsync = jest.fn();
export const ImageManipulator = {
  manipulate: jest.fn((uri) => ({
    renderAsync: async () => ({
      saveAsync: async (options) => {
        saveAsync(options);
        return { uri: uri.replace('.jpg', '-menor.jpg'), width: 1200, height: 1600 };
      },
    }),
  })),
};
