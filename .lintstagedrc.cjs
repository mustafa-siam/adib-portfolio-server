module.exports = {
  '*.{js,jsx,ts,tsx}': (filenames) => {
    const commands = [];
    const quotedFiles = filenames.map((f) => `"${f}"`).join(' ');

    // Only run eslint if it's installed
    try {
      require.resolve('eslint');
      commands.push(`eslint --fix ${quotedFiles}`);
    } catch (e) {
      console.warn('⚠️  ESLint not found, skipping...');
    }

    // Only run prettier if it's installed
    try {
      require.resolve('prettier');
      commands.push(`prettier --write ${quotedFiles}`);
    } catch (e) {
      console.warn('⚠️  Prettier not found, skipping...');
    }

    return commands;
  },
  '*.{json,md,yml,yaml,css,scss}': (filenames) => {
    const quotedFiles = filenames.map((f) => `"${f}"`).join(' ');

    // Only run prettier if it's installed
    try {
      require.resolve('prettier');
      return `prettier --write ${quotedFiles}`;
    } catch (e) {
      console.warn('⚠️  Prettier not found, skipping...');
      return [];
    }
  },
};