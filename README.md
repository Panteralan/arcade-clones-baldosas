# Clones desde baldosas para MakeCode Arcade

Pintá baldosas en el tilemap (monedas, enemigos, cofres…) y que se conviertan solas en sprites cada vez que se carga el mapa. No hace falta recorrer las baldosas con bucles.

## Usar como extensión

1. Abrí [https://arcade.makecode.com/](https://arcade.makecode.com/) y creá un **Nuevo proyecto**.
2. En el menú del engranaje, elegí **Extensiones**.
3. Pegá la URL de este repositorio y elegí la extensión.

## Ejemplo

```ts
// Las baldosas de moneda se convierten en sprites Moneda, y debajo queda piso
clones.convertir(assets.tile`moneda`, SpriteKind.Moneda, assets.tile`piso`)

// Las baldosas de enemigo se convierten en sprites con otra imagen
clones.convertirConImagen(assets.tile`marcaEnemigo`, img`...`, SpriteKind.Enemy, assets.tile`piso`)

// A cada enemigo creado se le da velocidad
clones.alCrear(SpriteKind.Enemy, function (clon) {
    clon.vx = 30
    clon.setBounceOnWall(true)
})
```

## Bloques

| Bloque | Qué hace |
|---|---|
| convertir baldosas *baldosa* en sprites de tipo *tipo* y dejar baldosa *baldosa* | El sprite usa la misma imagen que la baldosa. |
| convertir baldosas *baldosa* en sprites *imagen* de tipo *tipo* y dejar baldosa *baldosa* | El sprite usa otra imagen. |
| convertir baldosas *lista* en sprites de tipo *tipo* y dejar baldosa *baldosa* | Varias baldosas a la vez, cada sprite con la imagen de su baldosa. |
| al crear clon de tipo *tipo* | Se ejecuta por cada clon creado, ya ubicado en su lugar. |
| animar clones de tipo *tipo* con *animación* cada *ms* ms | Todos los clones de ese tipo aparecen animados, repitiéndose (monedas que giran). |
| animar clon *clon* con *animación* cada *ms* ms *repitiéndose / una vez y quedarse en el último cuadro* | Anima un clon solo (un cofre que se abre, una palanca que se baja). Se recuerda. |
| cambiar imagen del clon *clon* a *imagen* | Cambia la imagen de un clon solo y la recuerda. |
| es la primera vez que se usa *clon* | Verdadero solo la primera vez: para que algo pase una sola vez (abrir un cofre). Cada clon lleva su cuenta. |
| *clon* ya fue usado | Pregunta si ese clon ya se usó, sin cambiarlo. |
| marcar clon *clon* como usado *sí/no* | Con "no", se puede volver a usar. |
| dejar de convertir baldosas *baldosa* | Deja de aplicar esa conversión en los próximos mapas. |
| recordar clones de cada mapa *sí/no* | Activado por defecto (ver abajo). |
| olvidar clones de otros mapas | Libera la memoria de los clones guardados de los otros mapas (por ejemplo, al pasar a otro mundo). Usalo junto con "borrar todas las puertas". |

## Clones que se animan y se usan una sola vez

```ts
// Las monedas giran desde que aparecen
clones.animarTipo(SpriteKind.Moneda, [sprites.builtin.coin0, sprites.builtin.coin1, sprites.builtin.coin2], 100)

// Al tocar un cofre, se abre una sola vez y queda abierto
sprites.onOverlap(SpriteKind.Player, SpriteKind.Cofre, function (sprite, otherSprite) {
    if (clones.primeraVez(otherSprite)) {
        clones.animarClon(otherSprite, [sprites.dungeon.chestClosed, sprites.dungeon.chestOpen], 200, clones.ModoAnimacion.UnaVez)
        info.changeScoreBy(10)
    }
})
```

Funciona igual al tocar (superposición) o al interactuar con el botón A (Interact, de arcade-puertas-interact). Cada bloque tiene su página de ayuda en español (clic derecho → Ayuda).

## Cómo funciona

- Las conversiones se aplican al mapa actual y a cada mapa que se cargue después, hasta que se use "dejar de convertir". Se aplican en el primer cuadro del juego, antes de que se dibuje.
- **Cada mapa recuerda sus clones:** al salir de un mapa, sus clones se guardan; al volver, reaparecen en su lugar inicial los que siguen vivos, con su imagen, su animación y si ya fueron usados (el cofre sigue abierto). Los que fueron juntados o destruidos no vuelven.
- Si un mapa se carga como nuevo ("fijar tilemap" con el tilemap del editor, o "reiniciar lugar" de Puertas), todos los clones vuelven a aparecer.
- Funciona junto con **arcade-puertas-interact** v0.3.0 o posterior.

## Editar esta extensión

`test.ts` tiene un mapa de prueba con monedas y enemigos. Corre en el simulador cuando editás la extensión, pero no se incluye en los proyectos que la usan.

* for PXT/arcade
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
