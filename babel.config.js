module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          extensions: ['.tsx', '.ts', '.js', '.json'],
          alias: {
            '@components': './src/components',
            '@screens': './src/screens',
            '@services': './src/services',
            '@store': './src/store',
            '@styles': './src/styles',
            '@utils': './src/utils',
            '@hooks': './src/hooks',
            '@navigation': './src/navigation'
          }
        }
      ],
      'react-native-reanimated/plugin'
    ]
  };
};
