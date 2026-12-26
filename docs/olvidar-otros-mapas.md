# olvidar clones de otros mapas

Libera la memoria de los clones guardados de **los otros mapas** (por ejemplo, al pasar a otro mundo). Los del mapa actual se mantienen.

Si se vuelve a uno de esos mapas, sus clones aparecen como al principio.

## Ejemplo

Usalo junto con **borrar todas las puertas** de Puertas, al cambiar de mundo.

```blocks
controller.menu.onEvent(ControllerButtonEvent.Pressed, function () {
    clones.olvidarOtrosMapas()
})
```
