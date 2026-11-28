import { cn } from "@/lib/cn";

function hash(seed: number, x: number, y: number): number {
  let value = seed + x * 374761393 + y * 668265263;
  value = (value ^ (value >> 13)) * 1274126177;
  return Math.abs(value ^ (value >> 16));
}

function inFinder(x: number, y: number, size: number): boolean | null {
  const zones = [
    { x: 0, y: 0 },
    { x: size - 7, y: 0 },
    { x: 0, y: size - 7 },
  ];
  for (const zone of zones) {
    const dx = x - zone.x;
    const dy = y - zone.y;
    if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) {
      const border = dx === 0 || dx === 6 || dy === 0 || dy === 6;
      const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
      return border || core;
    }
  }
  return null;
}

export function QrPattern({
  code,
  size = 21,
  className,
}: {
  code: string;
  size?: number;
  className?: string;
}) {
  let seed = 0;
  for (let i = 0; i < code.length; i += 1) {
    seed = (seed * 31 + code.charCodeAt(i)) % 100_000;
  }

  const cells: boolean[] = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const finder = inFinder(x, y, size);
      cells.push(finder ?? hash(seed, x, y) % 5 < 2);
    }
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-xl bg-white p-2 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]",
        className
      )}
    >
      <div
        className="grid gap-[1px]"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
      >
        {cells.map((filled, index) => (
          <div
            key={index}
            className={filled ? "aspect-square bg-obsidian" : "aspect-square"}
          />
        ))}
      </div>
    </div>
  );
}
