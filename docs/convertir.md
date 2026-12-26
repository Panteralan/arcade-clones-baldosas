# convertir baldosas en sprites

Cada vez que se carga un mapa, las baldosas elegidas se convierten en **sprites** del tipo que digas, con **la misma imagen** que la baldosa. En el lugar de cada una queda otra baldosa (por ejemplo, el piso).

Así podés **pintar** monedas, cofres o enemigos en el editor de tilemaps, sin crearlos uno por uno.

## Ejemplo

Las monedas pintadas en el mapa se convierten en sprites **Moneda**, y debajo queda piso.

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertir(sprites.dungeon.chestClosed, SpriteKind.Cofre, sprites.dungeon.floorLight0)
```

## Para tener en cuenta

* Se aplica al mapa actual y a todos los mapas que se carguen después.
* Si querés que el sprite tenga **otra imagen** que la baldosa, usá **convertir baldosas en sprites con imagen**.
* Con **al crear clon de tipo** podés darle velocidad, vida o lo que quieras a cada clon.
