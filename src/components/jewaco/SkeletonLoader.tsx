export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-border">
      <div className="aspect-square bg-gray-100 animate-pulse" />
      <div className="p-2.5 space-y-2">
        <div className="h-3 bg-gray-100 rounded animate-pulse w-2/3" />
        <div className="h-4 bg-gray-100 rounded animate-pulse" />
        <div className="h-4 bg-gray-100 rounded animate-pulse w-1/2" />
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="mx-4 rounded-2xl overflow-hidden bg-gray-100 animate-pulse" style={{ height: 180 }} />
  );
}

export function SectionCardSkeleton() {
  return (
    <div className="w-32 h-20 rounded-2xl bg-gray-100 animate-pulse shrink-0" />
  );
}
