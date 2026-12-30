export const [filmUrl] = Object.values(
  import.meta.glob<string>("./media/jcac-film.{mp4,webm}", {
    eager: true,
    query: "?url",
    import: "default",
  }),
);
