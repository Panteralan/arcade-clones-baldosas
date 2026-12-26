# convertir varias baldosas en sprites

Convierte **varias baldosas a la vez** en sprites del mismo tipo. Cada sprite usa la imagen de **su** baldosa.

Con el **+** de la lista agregás más baldosas.

## Ejemplo

Dos baldosas distintas de cofre se convierten en sprites **Cofre**.

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertirLista([sprites.dungeon.chestClosed, sprites.dungeon.chestOpen], SpriteKind.Cofre, sprites.dungeon.floorLight0)
```
