# animar clon

Le da una animación a **un clon solo**, sin cambiar a los demás de su tipo. Ideal para cuando el jugador hace algo con él.

Podés elegir cómo se anima:

* **una vez y quedarse en el último cuadro**: para un cofre que se abre o una palanca que se baja. Queda así.
* **repitiéndose**: la animación sigue para siempre (por ejemplo, un cristal que empieza a brillar).

Lo que elijas **se recuerda**: si el jugador sale del mapa y vuelve, el cofre sigue abierto.

## Ejemplo

Al tocar un cofre, se abre (una sola vez).

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertir(sprites.dungeon.chestClosed, SpriteKind.Cofre, sprites.dungeon.floorLight0)
sprites.onOverlap(SpriteKind.Player, SpriteKind.Cofre, function (sprite, otherSprite) {
    if (clones.primeraVez(otherSprite)) {
        clones.animarClon(otherSprite, [sprites.dungeon.chestClosed, sprites.dungeon.chestOpen], 200, clones.ModoAnimacion.UnaVez)
        info.changeScoreBy(10)
    }
})
```

## Para tener en cuenta

* Funciona igual dentro de **al interactuar con sprite de tipo** (de Interact, con el botón A).
* Si la animación tiene un solo cuadro, es lo mismo que **cambiar imagen del clon**.
