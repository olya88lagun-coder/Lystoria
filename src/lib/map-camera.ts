export type MapCamera = { x: number; y: number; zoom: number }
export type MapFrame = { width: number; height: number }
const world: MapFrame = { width: 1000, height: 500 }
export function mapFrame(width: number, height: number): MapFrame {
  const ratio = Math.max(1, width) / Math.max(1, height)
  return {
    width: Math.min(1000, 500 * ratio),
    height: Math.min(500, 1000 / ratio),
  }
}
export function clampCamera(
  camera: MapCamera,
  frame: MapFrame = world
): MapCamera {
  const zoom = Math.min(4, Math.max(1, camera.zoom))
  return {
    zoom,
    x: Math.max(0, Math.min(1000 - frame.width / zoom, camera.x)),
    y: Math.max(0, Math.min(500 - frame.height / zoom, camera.y)),
  }
}
export function zoomCamera(
  camera: MapCamera,
  zoom: number,
  rx = 0.5,
  ry = 0.5,
  frame: MapFrame = world
): MapCamera {
  const nextZoom = Math.min(4, Math.max(1, zoom))
  return clampCamera(
    {
      zoom: nextZoom,
      x: camera.x + rx * (frame.width / camera.zoom - frame.width / nextZoom),
      y: camera.y + ry * (frame.height / camera.zoom - frame.height / nextZoom),
    },
    frame
  )
}
export function panCamera(
  camera: MapCamera,
  dx: number,
  dy: number,
  width: number,
  height: number,
  frame: MapFrame = world
): MapCamera {
  return clampCamera(
    {
      ...camera,
      x: camera.x - ((dx / width) * frame.width) / camera.zoom,
      y: camera.y - ((dy / height) * frame.height) / camera.zoom,
    },
    frame
  )
}
