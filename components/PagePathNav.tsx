export function PagePathNav({ title }: { title: string }) {
  return (
    <nav className="mb-6 text-sm text-muted-foreground" aria-label="Current page">
      <span className="font-medium text-foreground">{title}</span>
    </nav>
  );
}
