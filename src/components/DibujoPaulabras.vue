<template>
  <!-- Libro abierto del que salen letras, a tinta como la silla del logo. Solo adorna. -->
  <svg class="dibujo" viewBox="0 0 320 200" fill="none" aria-hidden="true" focusable="false">
    <g class="dibujo__letras">
      <text x="62" y="78" font-size="40" transform="rotate(-14 62 78)">a</text>
      <text x="112" y="50" font-size="46" class="dibujo__rojo" transform="rotate(8 112 50)">ñ</text>
      <text x="166" y="76" font-size="34" transform="rotate(-6 166 76)">é</text>
      <text x="196" y="44" font-size="42" class="dibujo__rojo" transform="rotate(12 196 44)">
        ¿
      </text>
      <text x="238" y="80" font-size="36" transform="rotate(10 238 80)">ll</text>
    </g>
    <g class="dibujo__libro">
      <!-- tapas -->
      <path
        d="M40 112 C38 134 37 156 37 178 C76 170 122 172 159 187 C197 171 243 169 284 177 C284 155 283 133 280 111"
      />
      <!-- hojas -->
      <path
        class="dibujo__hoja"
        d="M50 104 C86 95 128 99 160 118 C159 138 159 156 160 175 C126 160 88 157 48 165 C47 144 48 124 50 104 Z"
      />
      <path
        class="dibujo__hoja"
        d="M160 118 C191 98 234 94 271 103 C273 124 273 144 272 164 C233 156 193 159 160 175 C161 156 161 138 160 118 Z"
      />
      <!-- renglones -->
      <path
        class="dibujo__fino"
        d="M65 119 C91 114 118 117 143 127 M64 134 C91 129 118 132 143 142 M64 149 C82 146 100 146 118 151"
      />
      <path
        class="dibujo__fino"
        d="M177 127 C201 117 229 114 256 118 M177 142 C201 132 229 129 257 133 M177 157 C192 151 207 147 224 146"
      />
    </g>
  </svg>
</template>

<style scoped>
.dibujo {
  display: block;
  width: clamp(180px, 40vw, 250px);
  height: auto;
}
.dibujo__libro path {
  stroke: var(--sn-tinta);
  stroke-width: 4.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.dibujo__libro .dibujo__hoja {
  fill: var(--sn-hoja);
}
.dibujo__libro .dibujo__fino {
  stroke-width: 2;
  stroke: var(--sn-tinta-suave);
}
.dibujo__letras {
  font-family: var(--sn-fuente-titulos);
  font-weight: 700;
  fill: var(--sn-tinta);
}
.dibujo__rojo {
  fill: var(--sn-burdeos);
}
</style>
