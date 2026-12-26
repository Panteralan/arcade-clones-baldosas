# cambiar imagen del clon

Cambia la imagen de **un clon solo** y **la recuerda**, aunque el jugador salga del mapa y vuelva. Por ejemplo, una palanca arriba que pasa a estar abajo.

## Ejemplo

Con el botón A (usando Interact), la palanca se baja una sola vez.

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
let jugador = sprites.create(sprites.builtin.coin0, SpriteKind.Player)
clones.convertir(sprites.dungeon.buttonOrange, SpriteKind.Palanca, sprites.dungeon.floorLight0)
interact.activarConBotonA(jugador)
interact.alInteractuar(SpriteKind.Palanca, function (jugador, otro) {
    if (clones.primeraVez(otro)) {
        clones.cambiarImagen(otro, sprites.dungeon.buttonOrangeDepressed)
    }
})
```

Este ejemplo usa también la extensión **arcade-puertas-interact** (para Interact).
