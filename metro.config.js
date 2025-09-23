const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for additional file extensions
config.resolver.assetExts.push(
  // Veritas-specific assets
  'pem',
  'p12',
  'key',
  'crt',
  'der'
);

// Add support for blockchain-related modules
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

// Optimize for React Native performance
config.transformer.minifierConfig = {
  mangle: {
    keep_fnames: true,
  },
  output: {
    ascii_only: true,
    quote_style: 3,
    wrap_iife: true,
  },
  sourceMap: {
    includeSources: false,
  },
  toplevel: false,
  compress: {
    reduce_funcs: false,
  },
};

module.exports = config;
