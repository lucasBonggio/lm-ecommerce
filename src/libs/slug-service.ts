export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function generarSlugUnico(
  texto: string,
  existeSlug: (slug: string) => Promise<boolean>
): Promise<string> {
  const baseSlug = slugify(texto);
  let slug = baseSlug;
  let contador = 2;

  while (await existeSlug(slug)) {
    slug = `${baseSlug}-${contador}`;
    contador++;
  }

  return slug;
}
