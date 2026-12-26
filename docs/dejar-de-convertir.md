# dejar de convertir baldosas

Deja de convertir esa baldosa en los **próximos** mapas que se carguen. Los clones que ya existen no cambian.

## Ejemplo

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertir(sprites.dungeon.chestClosed, SpriteKind.Cofre, sprites.dungeon.floorLight0)
controller.B.onEvent(ControllerButtonEvent.Pressed, function () {
    clones.dejarDeConvertir(sprites.dungeon.chestClosed)
})
```
