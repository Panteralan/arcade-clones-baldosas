# marcar clon como usado

Marca un clon como **usado** (sí) o **sin usar** (no).

* Con **sí**, el clon ya no da "primera vez".
* Con **no**, se puede volver a usar. Sirve, por ejemplo, para una palanca que se puede subir y bajar, o para un cofre que se vuelve a llenar.

## Ejemplo

La palanca sube y baja cada vez que se toca, pero espera a que el jugador se aleje antes de volver a contar.

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertir(sprites.dungeon.buttonOrange, SpriteKind.Palanca, sprites.dungeon.floorLight0)
sprites.onOverlap(SpriteKind.Player, SpriteKind.Palanca, function (sprite, otherSprite) {
    if (clones.primeraVez(otherSprite)) {
        clones.cambiarImagen(otherSprite, sprites.dungeon.buttonOrangeDepressed)
        pause(1000)
        clones.cambiarImagen(otherSprite, sprites.dungeon.buttonOrange)
        clones.marcarUsado(otherSprite, false)
    }
})
```
