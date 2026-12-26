# convertir baldosas en sprites con otra imagen

Igual que **convertir baldosas en sprites**, pero el sprite usa **otra imagen**. Sirve cuando la baldosa es solo una marca (por ejemplo, un cuadrado rojo) y el sprite es un personaje dibujado.

## Ejemplo

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertirConImagen(sprites.dungeon.buttonOrange, sprites.builtin.coin0, SpriteKind.Moneda, sprites.dungeon.floorLight0)
```
