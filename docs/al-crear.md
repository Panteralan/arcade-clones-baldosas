# al crear clon de tipo

Se ejecuta **por cada clon** que se crea de ese tipo, ya ubicado en su lugar. El parámetro **clon** es el sprite recién creado.

Sirve para darle velocidad, vida, una animación, etc.

## Ejemplo

Cada cofre creado se sube 2 píxeles.

```blocks
namespace SpriteKind {
    export const Moneda = SpriteKind.create()
    export const Cofre = SpriteKind.create()
    export const Palanca = SpriteKind.create()
}
clones.convertir(sprites.dungeon.chestClosed, SpriteKind.Cofre, sprites.dungeon.floorLight0)
clones.alCrear(SpriteKind.Cofre, function (clon) {
    clon.y += -2
})
```

## Para tener en cuenta

* También se ejecuta cuando un clon **vuelve** a aparecer al regresar a un mapa.
