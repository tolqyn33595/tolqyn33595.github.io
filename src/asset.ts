/** Resolve a file from `public/` under both localhost and a GitHub Pages project path. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
