<?php
/**
 * Rangparia Vision - Brand Vector SVG Generator
 * Generates crisp, authentic luxury vector SVGs for all 25 catalog brands.
 */

$dir = __DIR__ . '/../assets/images/brands';
if (!is_dir($dir)) {
    mkdir($dir, 0755, true);
}

$logos = [
    'ray-ban' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g transform="translate(10, 5)">
    <path d="M12 42 C18 42, 22 38, 25 32 C28 26, 29 18, 24 12 C18 6, 8 10, 4 18 C0 26, 2 36, 8 41 L2 49 L14 47 Z" fill="#E31B23" opacity="0.12"/>
    <text x="100" y="44" font-family="'Playfair Display', Georgia, serif" font-weight="900" font-style="italic" font-size="34" fill="#E31B23" text-anchor="middle" letter-spacing="-1">Ray·Ban</text>
    <path d="M48 49 Q100 55 152 49" stroke="#E31B23" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    <text x="100" y="60" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8" fill="#7D7570" text-anchor="middle" letter-spacing="3">GENUINE SINCE 1937</text>
  </g>
</svg>
SVG,

    'armani-exchange' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="32" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="28" letter-spacing="4">A | X</text>
    <text x="110" y="48" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="11" letter-spacing="4.5">ARMANI EXCHANGE</text>
    <line x1="60" y1="56" x2="160" y2="56" stroke="#C7A98A" stroke-width="1.2" />
  </g>
</svg>
SVG,

    'emporio-armani' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <!-- Stylized Eagle Monogram -->
    <path d="M96 16 L110 8 L124 16 L120 22 L110 18 L100 22 Z" fill="#4A1827"/>
    <path d="M104 22 L110 26 L116 22 L110 20 Z" fill="#C7A98A"/>
    <text x="110" y="42" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="19" letter-spacing="4">EMPORIO ARMANI</text>
    <text x="110" y="55" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="3">MILANO</text>
  </g>
</svg>
SVG,

    'stepper' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <path d="M98 14 Q110 6 122 14 Q110 10 98 14 Z" fill="#4A1827"/>
    <path d="M102 18 Q110 13 118 18 Q110 15 102 18 Z" fill="#C7A98A"/>
    <text x="110" y="40" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="22" letter-spacing="3.5">STEPPER</text>
    <text x="110" y="53" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="9" fill="#7D7570" letter-spacing="3">GERMAN EYEWEAR</text>
  </g>
</svg>
SVG,

    'henry-jullien' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <circle cx="110" cy="14" r="5" fill="none" stroke="#C7A98A" stroke-width="1.2"/>
    <path d="M108 14 L112 14" stroke="#C7A98A" stroke-width="1.2"/>
    <text x="110" y="38" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="20" letter-spacing="2">HENRY JULLIEN</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8.5" fill="#7D7570" letter-spacing="3">PARIS · DEPUIS 1921</text>
  </g>
</svg>
SVG,

    'puma' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A">
    <!-- Leaping Puma Silhouette -->
    <path d="M142 16 C146 13, 154 11, 160 14 C158 17, 154 18, 150 17 C155 20, 162 21, 166 18 C163 22, 156 25, 148 23 C142 22, 137 25, 134 30 L132 26 C134 22, 137 19, 142 16 Z" fill="#1A1A1A"/>
    <text x="96" y="44" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-style="italic" font-size="30" letter-spacing="1" text-anchor="middle">PUMA</text>
    <text x="96" y="56" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8" fill="#7D7570" letter-spacing="3" text-anchor="middle">EYEWEAR</text>
  </g>
</svg>
SVG,

    'opium' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="38" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="26" letter-spacing="8">OPIUM</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8.5" fill="#7D7570" letter-spacing="4">EYEWEAR</text>
  </g>
</svg>
SVG,

    'david-jones' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="36" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="22" letter-spacing="3">DAVID JONES</text>
    <line x1="70" y1="42" x2="150" y2="42" stroke="#C7A98A" stroke-width="1"/>
    <text x="110" y="53" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="3">CLASSIC COLLECTION</text>
  </g>
</svg>
SVG,

    'royal-enfield' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <path d="M90 14 L110 8 L130 14 L126 18 L110 13 L94 18 Z" fill="#C7A98A"/>
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="16" letter-spacing="2.5">ROYAL ENFIELD</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8" fill="#4A1827" letter-spacing="3">RIDING OPTICS</text>
  </g>
</svg>
SVG,

    'zeiss' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g transform="translate(42, 10)">
    <rect x="0" y="0" width="50" height="50" rx="8" fill="#004B93"/>
    <text x="25" y="34" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="13" fill="#FFFFFF" text-anchor="middle" letter-spacing="0.5">ZEISS</text>
  </g>
  <g transform="translate(100, 15)">
    <text x="0" y="24" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="20" fill="#004B93" letter-spacing="1">ZEISS</text>
    <text x="0" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="2">GERMAN PRECISION</text>
  </g>
</svg>
SVG,

    'hoya' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#0066B2" text-anchor="middle">
    <path d="M85 16 Q110 8 135 16" stroke="#0066B2" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <text x="110" y="42" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" letter-spacing="3">HOYA</text>
    <text x="110" y="55" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8.5" fill="#7D7570" letter-spacing="2.5">VISION CARE · JAPAN</text>
  </g>
</svg>
SVG,

    'essilor' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-style="italic" font-size="26" fill="#0077C8" letter-spacing="0.5">essilor</text>
    <text x="110" y="53" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="9" fill="#1A1A1A" letter-spacing="2">SEEING THE WORLD BETTER</text>
  </g>
</svg>
SVG,

    'the-lens-theory' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <circle cx="103" cy="16" r="6" fill="none" stroke="#4A1827" stroke-width="1.8"/>
    <circle cx="117" cy="16" r="6" fill="none" stroke="#C7A98A" stroke-width="1.8"/>
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="16" letter-spacing="2.5">THE LENS THEORY</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="2">HIGH DEFINITION OPTICS</text>
  </g>
</svg>
SVG,

    'nova' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g text-anchor="middle">
    <path d="M102 12 L110 4 L118 12 L110 20 Z" fill="#0088CC"/>
    <text x="110" y="42" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" fill="#1A1A1A" letter-spacing="3">NOVA</text>
    <text x="110" y="55" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8" fill="#0088CC" letter-spacing="2">DIGITAL LENSES</text>
  </g>
</svg>
SVG,

    'rodenstock' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <circle cx="110" cy="14" r="7" fill="none" stroke="#E30613" stroke-width="2"/>
    <text x="110" y="18" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="10" fill="#E30613">R</text>
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="18" letter-spacing="3">RODENSTOCK</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="2.5">GERMANY · B.I.G. EXACT</text>
  </g>
</svg>
SVG,

    'vogue' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="39" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="32" letter-spacing="2">VOgUE</text>
    <text x="110" y="53" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8.5" fill="#4A1827" letter-spacing="4">EYEWEAR</text>
  </g>
</svg>
SVG,

    'carrera' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <line x1="55" y1="14" x2="165" y2="14" stroke="#E31B23" stroke-width="2.5"/>
    <text x="110" y="42" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-style="italic" font-size="26" letter-spacing="3">CARRERA</text>
    <text x="110" y="55" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8" fill="#7D7570" letter-spacing="3">SINCE 1956</text>
  </g>
</svg>
SVG,

    'calvin-klein' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="36" font-family="'Plus Jakarta Sans', sans-serif" font-weight="500" font-size="23" letter-spacing="0.5">Calvin Klein</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8.5" fill="#7D7570" letter-spacing="3.5">EYEWEAR</text>
  </g>
</svg>
SVG,

    'fastrack' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <path d="M100 12 L110 6 L120 12 L114 16 L110 14 L106 16 Z" fill="#E31B23"/>
    <text x="110" y="40" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="24" letter-spacing="1.5">fastrack</text>
    <text x="110" y="54" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8" fill="#7D7570" letter-spacing="3">MOVE ON</text>
  </g>
</svg>
SVG,

    'titan' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <path d="M104 12 L110 6 L116 12 L110 18 Z" fill="#C7A98A"/>
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="22" letter-spacing="4">TITAN</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="9" fill="#4A1827" letter-spacing="3">EYE +</text>
  </g>
</svg>
SVG,

    'esprit' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#E31B23" text-anchor="middle">
    <text x="110" y="42" font-family="'Plus Jakarta Sans', sans-serif" font-weight="900" font-size="28" letter-spacing="3">ESPRIT</text>
    <text x="110" y="55" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="3">CALIFORNIA</text>
  </g>
</svg>
SVG,

    'k-and-d' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="26" letter-spacing="3">K &amp; D</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8.5" fill="#7D7570" letter-spacing="3">JUNIOR &amp; URBAN</text>
  </g>
</svg>
SVG,

    'laurel-dale' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <path d="M102 12 Q110 6 118 12 Q110 9 102 12 Z" fill="#C7A98A"/>
    <text x="110" y="38" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="21" letter-spacing="3">LAUREL DALE</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="3">BESPOKE OPTICS</text>
  </g>
</svg>
SVG,

    'page-4' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="38" font-family="'Plus Jakarta Sans', sans-serif" font-weight="800" font-size="23" letter-spacing="4">PAGE 4</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="8.5" fill="#4A1827" letter-spacing="3">DESIGNER ACETATE</text>
  </g>
</svg>
SVG,

    'kynams' => <<<SVG
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 70" width="100%" height="100%">
  <g fill="#1A1A1A" text-anchor="middle">
    <text x="110" y="38" font-family="'Cormorant Garamond', Georgia, serif" font-weight="700" font-size="22" letter-spacing="4">KYNAMS</text>
    <text x="110" y="52" font-family="'Plus Jakarta Sans', sans-serif" font-weight="600" font-size="8" fill="#7D7570" letter-spacing="3">HAND-FINISHED</text>
  </g>
</svg>
SVG,
];

foreach ($logos as $slug => $svg) {
    $file = $dir . '/' . $slug . '.svg';
    file_put_contents($file, trim($svg) . PHP_EOL);
    echo "Generated: $file\n";
}

echo "All 25 brand SVGs generated successfully.\n";
