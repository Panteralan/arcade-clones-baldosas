# animar clones de tipo

Todos los clones de ese tipo aparecen con una **animación que se repite**. Por ejemplo, monedas que giran o antorchas que titilan.

## Ejemplo

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertirConImagen(sprites.dungeon.buttonOrange, sprites.builtin.coin0, SpriteKind.Moneda, sprites.dungeon.floorLight0)
clones.animarTipo(SpriteKind.Moneda, [sprites.builtin.coin0, sprites.builtin.coin1, sprites.builtin.coin2, sprites.builtin.coin3, sprites.builtin.coin4, sprites.builtin.coin5], 100)
```

## Para tener en cuenta

* Los clones de ese tipo que ya están en pantalla también empiezan a animarse.
* Si a un clon le das otra animación con **animar clon**, ese clon usa la suya.
* Los clones siguen animados al salir del mapa y volver.
