// Hoe lang is de videokaart bezig met een beeld? Dat kan alleen de videokaart zelf zeggen, en alleen als de browser het toestaat. Anders blijft ms null
export class KaartKlok {
  constructor(gl) { this.gl = gl; this.x = gl.getExtension?.('EXT_disjoint_timer_query_webgl2') || null; this.L = []; this.ms = null; this.q = null; }
  voor() { if (!this.x || this.q || this.L.length > 4) return; const { gl } = this; this.q = gl.createQuery(); gl.beginQuery(this.x.TIME_ELAPSED_EXT, this.q); }
  na() { const { gl, x, L } = this; if (!x) return; if (this.q) { gl.endQuery(x.TIME_ELAPSED_EXT); L.push(this.q); this.q = null; } const stuk = gl.getParameter(x.GPU_DISJOINT_EXT); while (L.length && gl.getQueryParameter(L[0], gl.QUERY_RESULT_AVAILABLE)) { const q = L.shift(); if (!stuk) { const v = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; this.ms = this.ms === null ? v : this.ms + (v - this.ms) * .1; } gl.deleteQuery(q); } }
}
