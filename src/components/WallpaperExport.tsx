const SIZE_OPTIONS = [
  { size: "portrait", label: "Celular (1080×1920)" },
  { size: "landscape", label: "Desktop (1920×1080)" },
  { size: "square", label: "Quadrado (1080×1080)" },
] as const;

export function WallpaperExport({
  imageUrl,
  name,
  color,
}: {
  imageUrl: string;
  name: string;
  color: string;
}) {
  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-steam-text-bright">Exportar como wallpaper</h2>
      <p className="mb-2 text-xs text-steam-text-muted">
        Gera uma imagem pra baixar e definir manualmente como papel de parede — um PWA não consegue
        trocar o papel de parede do sistema sozinho.
      </p>
      <div className="flex flex-wrap gap-2">
        {SIZE_OPTIONS.map((option) => {
          const params = new URLSearchParams({
            image: imageUrl,
            name,
            color,
            size: option.size,
          });
          return (
            <a
              key={option.size}
              href={`/api/wallpaper?${params.toString()}`}
              download
              className="rounded-md border border-steam-border bg-steam-card px-3 py-2 text-xs font-medium text-steam-text hover:border-steam-accent hover:text-steam-accent"
            >
              {option.label}
            </a>
          );
        })}
      </div>
    </div>
  );
}
