# es la primera vez que se usa

Da **verdadero solo la primera vez** que se pregunta por ese clon. Desde ahí, el clon queda **usado** y da falso.

Ponelo en un **si** dentro del evento en el que el jugador toca o interactúa con el clon. Así, cosas como **abrir un cofre** o **tirar de una palanca** pasan **una sola vez**, aunque el jugador lo siga tocando.

## Ejemplo

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertir(sprites.dungeon.chestClosed, SpriteKind.Cofre, sprites.dungeon.floorLight0)
sprites.onOverlap(SpriteKind.Player, SpriteKind.Cofre, function (sprite, otherSprite) {
    if (clones.primeraVez(otherSprite)) {
        clones.cambiarImagen(otherSprite, sprites.dungeon.chestOpen)
        info.changeScoreBy(10)
    }
})
```

## Para tener en cuenta

* **Cada clon lleva su propia cuenta**: abrir un cofre no "gasta" los otros cofres.
* **Se recuerda** al salir del mapa y volver (si está activado **recordar clones de cada mapa**, que viene activado).
* Sirve para tocar (superposición), para el botón A de Interact, o para los dos.
* También funciona con sprites comunes (que no son clones), mientras existan.
* Para que se pueda volver a usar, usá **marcar clon como usado** con **no**.
