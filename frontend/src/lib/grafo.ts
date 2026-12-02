/** Posicionamento dos vértices para desenhar a rota em SVG. */

export interface NoDoGrafo {
  chave: string
  rotulo: string
  latitude?: number | null
  longitude?: number | null
}

export interface NoPosicionado extends NoDoGrafo {
  x: number
  y: number
}

export interface Area {
  largura: number
  altura: number
  margem: number
}

export type TipoDeLayout = 'geografico' | 'circular'

export interface Layout {
  tipo: TipoDeLayout
  nos: NoPosicionado[]
}

const temCoordenada = (no: NoDoGrafo): no is NoDoGrafo & { latitude: number; longitude: number } =>
  typeof no.latitude === 'number' && typeof no.longitude === 'number'

/**
 * Usa latitude/longitude quando todos os vértices têm coordenadas distintas;
 * caso contrário distribui os vértices em círculo, na ordem recebida.
 */
export function calcularLayout(nos: readonly NoDoGrafo[], area: Area): Layout {
  return layoutGeografico(nos, area) ?? layoutCircular(nos, area)
}

export function layoutCircular(nos: readonly NoDoGrafo[], area: Area): Layout {
  const cx = area.largura / 2
  const cy = area.altura / 2
  const raio = Math.max(0, Math.min(area.largura, area.altura) / 2 - area.margem)
  return {
    tipo: 'circular',
    nos: nos.map((no, i) => {
      // Começa no topo e segue no sentido horário.
      const angulo = -Math.PI / 2 + (2 * Math.PI * i) / Math.max(1, nos.length)
      return { ...no, x: cx + raio * Math.cos(angulo), y: cy + raio * Math.sin(angulo) }
    }),
  }
}

export function layoutGeografico(nos: readonly NoDoGrafo[], area: Area): Layout | null {
  if (nos.length < 2 || !nos.every(temCoordenada)) return null

  // Projeção equiretangular: suficiente para a escala de uma cidade/região.
  const latMedia = nos.reduce((soma, no) => soma + no.latitude, 0) / nos.length
  const fatorLon = Math.cos((latMedia * Math.PI) / 180)
  const pontos = nos.map((no) => ({ no, px: no.longitude * fatorLon, py: -no.latitude }))

  const xs = pontos.map((p) => p.px)
  const ys = pontos.map((p) => p.py)
  const minX = Math.min(...xs)
  const minY = Math.min(...ys)
  const extensaoX = Math.max(...xs) - minX
  const extensaoY = Math.max(...ys) - minY
  if (extensaoX === 0 && extensaoY === 0) return null

  const utilX = area.largura - 2 * area.margem
  const utilY = area.altura - 2 * area.margem
  const escala = Math.min(
    extensaoX > 0 ? utilX / extensaoX : Number.POSITIVE_INFINITY,
    extensaoY > 0 ? utilY / extensaoY : Number.POSITIVE_INFINITY,
  )
  const sobraX = (utilX - extensaoX * escala) / 2
  const sobraY = (utilY - extensaoY * escala) / 2

  return {
    tipo: 'geografico',
    nos: pontos.map(({ no, px, py }) => ({
      ...no,
      x: area.margem + sobraX + (px - minX) * escala,
      y: area.margem + sobraY + (py - minY) * escala,
    })),
  }
}
