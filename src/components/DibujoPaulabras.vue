<template>
  <!-- Libro abierto del que sale una nube de palabras, a tinta como la silla del logo. Adorno. -->
  <svg class="dibujo" viewBox="20 8 320 300" fill="none" aria-hidden="true" focusable="false">
    <g class="dibujo__letras">
      <text x="174" y="130" font-size="74" class="dibujo__rojo" transform="rotate(-6 174 130)">
        ñ
      </text>
      <text x="92" y="112" font-size="56" transform="rotate(-14 92 112)">¿</text>
      <text x="272" y="100" font-size="56" class="dibujo__rojo" transform="rotate(12 272 100)">
        ?
      </text>
      <text x="116" y="64" font-size="23" transform="rotate(-9 116 64)">sobremesa</text>
      <text x="244" y="54" font-size="25" class="dibujo__rojo" transform="rotate(9 244 54)">
        ¡anda!
      </text>
      <text x="108" y="158" font-size="22" class="dibujo__rojo" transform="rotate(8 108 158)">
        ojalá
      </text>
      <text x="256" y="150" font-size="21" transform="rotate(-8 256 150)">duende</text>
      <text x="199" y="82" font-size="26" class="dibujo__azul" transform="rotate(10 199 82)">
        á
      </text>
      <text x="42" y="94" font-size="28" class="dibujo__rojo" transform="rotate(-18 42 94)">
        ll
      </text>
      <text x="316" y="122" font-size="25" class="dibujo__morado" transform="rotate(14 316 122)">
        rr
      </text>
      <text x="168" y="30" font-size="18" class="dibujo__suave" transform="rotate(-3 168 30)">
        madrugar
      </text>
      <text x="48" y="138" font-size="26" class="dibujo__morado" transform="rotate(10 48 138)">
        é
      </text>
      <text x="304" y="66" font-size="32" transform="rotate(16 304 66)">¡</text>
      <text x="216" y="176" font-size="18" class="dibujo__suave" transform="rotate(6 216 176)">
        vale
      </text>
      <text x="153" y="184" font-size="20" transform="rotate(-16 153 184)">a</text>
      <text x="180" y="204" font-size="18" class="dibujo__rojo" transform="rotate(9 180 204)">
        ü
      </text>
      <text x="232" y="98" font-size="19" class="dibujo__suave" transform="rotate(-6 232 98)">
        ch
      </text>
      <text x="134" y="98" font-size="18" class="dibujo__azul" transform="rotate(12 134 98)">
        tú
      </text>
    </g>
    <g class="dibujo__libro" transform="translate(20 114)">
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
  width: clamp(220px, 52vw, 300px);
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
  text-anchor: middle;
  dominant-baseline: central;
}
.dibujo__rojo {
  fill: var(--sn-burdeos);
}
.dibujo__suave {
  fill: var(--sn-tinta-suave);
}
.dibujo__azul {
  fill: var(--sn-sello-general);
}
.dibujo__morado {
  fill: var(--sn-sello-conversacion);
}
</style>
