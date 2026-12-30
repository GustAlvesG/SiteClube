/** Minúsculas e sem acento: base da busca e dos endereços. */
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const slugify = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 90).replace(/-+$/, "");
