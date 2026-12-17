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
| dejar de convertir baldosas *baldosa* | Deja de aplicar esa conversión en los próximos mapas. |
| recordar clones de cada mapa *sí/no* | Activado por defecto (ver abajo). |
| olvidar clones de otros mapas | Libera la memoria de los clones guardados de los otros mapas (por ejemplo, al pasar a otro mundo). Usalo junto con "borrar todas las puertas". |

## Cómo funciona

- Las conversiones se aplican al mapa actual y a cada mapa que se cargue después, hasta que se use "dejar de convertir". Se aplican en el primer cuadro del juego, antes de que se dibuje.
- **Cada mapa recuerda sus clones:** al salir de un mapa, sus clones se guardan; al volver, reaparecen en su lugar inicial los que siguen vivos. Los que fueron juntados o destruidos no vuelven.
- Si un mapa se carga como nuevo ("fijar tilemap" con el tilemap del editor, o "reiniciar lugar" de Puertas), todos los clones vuelven a aparecer.
- Funciona junto con **arcade-puertas-interact** v0.3.0 o posterior.

## Editar esta extensión

`test.ts` tiene un mapa de prueba con monedas y enemigos. Corre en el simulador cuando editás la extensión, pero no se incluye en los proyectos que la usan.

* for PXT/arcade
<script src="https://makecode.com/gh-pages-embed.js"></script><script>makeCodeRender("{{ site.makecode.home_url }}", "{{ site.github.owner_name }}/{{ site.github.repository_name }}");</script>
