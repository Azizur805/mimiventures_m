module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.devtool = 'source-map'; // Avoid eval-source-map
      return webpackConfig;
    },
  },
};