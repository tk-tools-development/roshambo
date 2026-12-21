// GitHub Pages serves a repo at /repo-name until a custom domain is set, then at /.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.BASE_PATH || '' },
});
