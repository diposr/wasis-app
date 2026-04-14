// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add any custom config here
config.resolver.blockList = [
  /\.claude\/.*/,
  /\.agents\/.*/,
];

config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = config;
