const slotRows = [
  { y: 322, left: 142, count: 8, gap: 46 },
  { y: 374, left: 152, count: 8, gap: 43.5 },
  { y: 426, left: 162, count: 8, gap: 41 },
];

function CoffeeBag() {
  return (
    <g transform="rotate(-5 220 200)">
      <path d="M150 96h132l10 220H140z" fill="#3d0b20" />
      <path d="M248 96h34l10 220h-50z" fill="#2a0615" />
      <path d="M146 70h140v30H146z" fill="#5a1733" />
      <path d="M146 92h140v8H146z" fill="#2a0615" />
      <rect x="164" y="136" width="96" height="92" rx="6" fill="#fffafa" />
      <ellipse cx="212" cy="174" rx="19" ry="25" transform="rotate(28 212 174)" fill="#cf2a15" />
      <path d="M203 153c14 12 2 28 18 42" fill="none" stroke="#fffafa" strokeWidth="4" strokeLinecap="round" />
      <path d="M184 212h56" stroke="#3d0b20" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Mug() {
  return (
    <g transform="rotate(4 365 220)">
      <path d="M414 186c52-8 54 70 0 66" fill="none" stroke="#f2d9de" strokeWidth="17" strokeLinecap="round" />
      <path d="M310 154h108v130c0 20-12 30-30 30h-48c-18 0-30-10-30-30z" fill="#fffafa" />
      <path d="M388 154h30v130c0 20-12 30-30 30z" fill="#f2d9de" />
      <ellipse cx="364" cy="154" rx="54" ry="13" fill="#e4bcc6" />
      <path d="M310 206h108v20H310z" fill="#cf2a15" />
      <path d="M388 206h30v20h-30z" fill="#a51d0c" />
    </g>
  );
}

function FilterPack() {
  return (
    <g transform="rotate(9 480 200)">
      <path d="M436 122h94v190h-94z" fill="#ffd9a8" />
      <path d="M508 122h22v190h-22z" fill="#efbd80" />
      <path d="M436 122l12-16h94l-12 16z" fill="#fff0db" />
      <path d="M530 122l12-16v190l-12 16z" fill="#dda565" />
      <path d="M450 152h48l-15 44h-18z" fill="#fffafa" />
      <path d="M458 212h34" stroke="#3d0b20" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
}

function Basket() {
  return (
    <g>
      <path d="M106 284h428l-46 196a22 22 0 0 1-22 17H174a22 22 0 0 1-22-17z" fill="#cf2a15" />
      <path d="M462 284h72l-46 196a22 22 0 0 1-22 17h-46z" fill="#a51d0c" />
      {slotRows.flatMap(({ y, left, count, gap }) =>
        Array.from({ length: count }, (_, index) => (
          <rect key={`${y}-${index}`} x={left + index * gap} y={y} width="22" height="34" rx="8" fill="#7c1407" />
        )),
      )}
      <rect x="84" y="258" width="472" height="42" rx="14" fill="#e6452f" />
      <path d="M84 284h472v2a14 14 0 0 1-14 14H98a14 14 0 0 1-14-14z" fill="#b32210" />
    </g>
  );
}

export function BasketIllustration() {
  return (
    <svg
      viewBox="40 20 560 500"
      role="img"
      aria-label="A red shopping basket holding a bag of coffee, a mug and a pack of paper filters"
      className="h-auto w-full"
    >
      <ellipse cx="336" cy="496" rx="236" ry="18" fill="#dd7896" />
      <path d="M112 266C120 -18 520 -18 528 266" fill="none" stroke="#7c1407" strokeWidth="18" strokeLinecap="round" />
      <FilterPack />
      <CoffeeBag />
      <Mug />
      <Basket />
    </svg>
  );
}
