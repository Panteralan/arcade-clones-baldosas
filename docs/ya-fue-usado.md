# ya fue usado

Da **verdadero** si ese clon **ya fue usado** (con **es la primera vez que se usa** o con **marcar clon como usado**). No lo cambia: solo pregunta.

## Ejemplo

Al interactuar con un cofre ya abierto, aparece un mensaje.

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
let jugador = sprites.create(sprites.builtin.coin0, SpriteKind.Player)
clones.convertir(sprites.dungeon.chestClosed, SpriteKind.Cofre, sprites.dungeon.floorLight0)
interact.activarConBotonA(jugador)
interact.alInteractuar(SpriteKind.Cofre, function (jugador, otro) {
    if (clones.yaFueUsado(otro)) {
        otro.sayText("Está vacío", 1000)
    } else {
        clones.marcarUsado(otro, true)
        clones.cambiarImagen(otro, sprites.dungeon.chestOpen)
    }
})
```

Este ejemplo usa también la extensión **arcade-puertas-interact** (para Interact).
