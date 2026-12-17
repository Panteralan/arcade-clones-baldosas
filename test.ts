// Prueba: un mapa con baldosas de moneda (amarillas) y de enemigo (rojas)
// que se convierten solas en sprites. Este archivo no se incluye en los proyectos.

namespace SpriteKind {
    export const Moneda = SpriteKind.create()
}

function cuadrado(color: number, borde: number): Image {
    const img = image.create(16, 16)
    img.fill(color)
    img.drawRect(0, 0, 16, 16, borde)
    return img
}

const tileVacio = image.create(16, 16)
const tilePiso = cuadrado(7, 6)
const tileMuro = cuadrado(13, 14)
const tileMoneda = cuadrado(5, 4)
const tileEnemigo = cuadrado(2, 3)
const imagenEnemigo = cuadrado(10, 12)

// '.' piso, '#' muro, 'm' moneda, 'e' enemigo
function crearMapa(filas: string[]): tiles.TileMapData {
    const alto = filas.length
    const ancho = filas[0].length
    const datos = control.createBuffer(4 + ancho * alto)
    datos.setNumber(NumberFormat.UInt16LE, 0, ancho)
    datos.setNumber(NumberFormat.UInt16LE, 2, alto)
    const muros = image.create(ancho, alto)
    for (let f = 0; f < alto; f++) {
        for (let c = 0; c < ancho; c++) {
            const ch = filas[f].charAt(c)
            let tile = 1
            if (ch == "#") {
                tile = 2
                muros.setPixel(c, f, 2)
            } else if (ch == "m") {
                tile = 3
            } else if (ch == "e") {
                tile = 4
            }
            datos.setUint8(4 + c + f * ancho, tile)
        }
    }
    return tiles.createTilemap(datos, muros, [tileVacio, tilePiso, tileMuro, tileMoneda, tileEnemigo], TileScale.Sixteen)
}

tiles.setCurrentTilemap(crearMapa([
    "############",
    "#..m....m..#",
    "#..........#",
    "#.e......e.#",
    "#....m.....#",
    "#..........#",
    "#.m..e...m.#",
    "############"
]))

const jugador = sprites.create(cuadrado(9, 8), SpriteKind.Player)
controller.moveSprite(jugador)
scene.cameraFollowSprite(jugador)
tiles.placeOnTile(jugador, tiles.getTileLocation(5, 2))

// las monedas usan la imagen de su baldosa; los enemigos, otra imagen
clones.convertir(tileMoneda, SpriteKind.Moneda, tilePiso)
clones.convertirConImagen(tileEnemigo, imagenEnemigo, SpriteKind.Enemy, tilePiso)

clones.alCrear(SpriteKind.Enemy, function (clon) {
    clon.vx = 30
    clon.setBounceOnWall(true)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Moneda, function (j, moneda) {
    moneda.destroy()
    info.changeScoreBy(1)
})

sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (j, enemigo) {
    info.changeLifeBy(-1)
    enemigo.destroy()
})

info.setLife(3)
