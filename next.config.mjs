export default {
  devIndicators: false,
  async rewrites() {
    return {
      fallback: [
        { source: "/", destination: "/web-build/index.html" },
        { source: "/:slug*", destination: "/web-build/shell.html" },
      ],
    };
  },
};
