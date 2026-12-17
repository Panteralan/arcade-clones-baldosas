/**
 * Clones: pintá baldosas en el tilemap y que se conviertan solas en sprites
 * (monedas, enemigos, cofres...) cada vez que se carga el mapa.
 */
//% color="#4a8a2b" icon="" block="Clones"
//% groups='["Convertir", "Eventos", "Avanzado"]'
namespace clones {
    class Regla {
        constructor(
            public baldosa: Image,
            public imagen: Image, // null = usar la imagen de la baldosa
            public tipo: number,
            public debajo: Image
        ) { }
    }

    class EventoCreado {
        constructor(public tipo: number, public handler: (clon: Sprite) => void) { }
    }

    // cada clon que se creó, en qué mapa y en qué lugar, y si sigue vivo
    class Registro {
        public sprite: Sprite;
        public vivo = true;
        constructor(
            public mapa: tiles.TileMapData,
            public imagen: Image,
            public tipo: number,
            public col: number,
            public fila: number
        ) { }
    }

    let reglas: Regla[] = [];
    let eventos: EventoCreado[] = [];
    let registros: Registro[] = [];
    let recordar = true;
    let ultimoMapa: tiles.TileMapData = null;
    let iniciado = false;
    // hay reglas nuevas que todavía no se aplicaron al mapa actual
    let reglasPendientes = false;

    function iniciar() {
        if (iniciado) return;
        iniciado = true;
        game.onUpdate(revisar);
    }

    function revisar() {
        const tm = game.currentScene().tileMap;
        const actual = tm ? tm.data : null;

        if (actual !== ultimoMapa) {
            // se salió del mapa anterior: sus clones vivos se guardan (no mueren)
            for (const r of registros) {
                if (r.mapa === ultimoMapa && r.vivo && r.sprite) {
                    const s = r.sprite;
                    r.sprite = null;
                    if (!(s.flags & sprites.Flag.Destroyed)) s.destroy();
                }
            }
            ultimoMapa = actual;
            reglasPendientes = false;
            if (actual) entrar(actual);
            return;
        }

        if (reglasPendientes && actual) {
            // reglas agregadas con el mapa ya cargado
            reglasPendientes = false;
            for (const regla of reglas) aplicar(regla, actual);
        }

        // en el mapa actual: un clon destruido (juntado, eliminado...) queda muerto
        for (const r of registros) {
            if (r.mapa === actual && r.vivo && r.sprite && (r.sprite.flags & sprites.Flag.Destroyed)) {
                r.vivo = false;
                r.sprite = null;
            }
        }
    }

    function entrar(mapa: tiles.TileMapData) {
        // si ya se estuvo en este mapa, vuelven los clones que siguen vivos
        for (const r of registros) {
            if (r.mapa === mapa && r.vivo) crearSprite(r);
        }
        // las baldosas que queden (o las de un mapa nuevo) se convierten
        for (const regla of reglas) aplicar(regla, mapa);
    }

    function crearSprite(r: Registro) {
        const clon = sprites.create(r.imagen, r.tipo);
        tiles.placeOnTile(clon, tiles.getTileLocation(r.col, r.fila));
        r.sprite = clon;
        for (const e of eventos) {
            if (e.tipo == r.tipo) e.handler(clon);
        }
    }

    function aplicar(regla: Regla, mapa: tiles.TileMapData) {
        const lugares = tiles.getTilesByType(regla.baldosa);
        for (const lugar of lugares) {
            // si en este lugar ya se creó un clon (por ejemplo, porque la baldosa
            // que queda es la misma), no se crea otro
            if (yaHayClon(mapa, lugar.column, lugar.row)) continue;
            const img = regla.imagen ? regla.imagen : regla.baldosa;
            tiles.setTileAt(lugar, regla.debajo);
            const r = new Registro(recordar ? mapa : null, img, regla.tipo, lugar.column, lugar.row);
            registros.push(r);
            crearSprite(r);
        }
        if (!recordar) limpiarRegistrosSinMapa();
    }

    function yaHayClon(mapa: tiles.TileMapData, col: number, fila: number): boolean {
        for (const r of registros) {
            if (r.mapa === mapa && r.col == col && r.fila == fila) return true;
        }
        return false;
    }

    // sin "recordar", los registros no se guardan (los clones se comportan como sprites comunes)
    function limpiarRegistrosSinMapa() {
        for (let i = registros.length - 1; i >= 0; i--) {
            if (!registros[i].mapa) registros.removeAt(i);
        }
    }

    function agregar(r: Regla) {
        iniciar();
        // si ya había una regla para esa baldosa, se reemplaza
        for (let i = 0; i < reglas.length; i++) {
            if (reglas[i].baldosa.equals(r.baldosa)) {
                reglas[i] = r;
                aplicarAhoraSiHayMapa(r);
                return;
            }
        }
        reglas.push(r);
        aplicarAhoraSiHayMapa(r);
    }

    // las reglas se aplican en el próximo cuadro del juego (antes de dibujarlo),
    // así otras extensiones como Puertas alcanzan a guardar el mapa intacto
    function aplicarAhoraSiHayMapa(r: Regla) {
        reglasPendientes = true;
    }

    /**
     * Cada vez que se carga un mapa, las baldosas de este tipo se convierten
     * en sprites con la misma imagen, y en su lugar queda otra baldosa.
     */
    //% blockId=clones_convertir
    //% block="convertir baldosas $baldosa en sprites de tipo $tipo y dejar baldosa $debajo"
    //% baldosa.shadow=tileset_tile_picker baldosa.decompileIndirectFixedInstances=true
    //% debajo.shadow=tileset_tile_picker debajo.decompileIndirectFixedInstances=true
    //% tipo.shadow=spritekind
    //% group="Convertir" weight=100
    export function convertir(baldosa: Image, tipo: number, debajo: Image) {
        agregar(new Regla(baldosa, null, tipo, debajo));
    }

    /**
     * Igual que "convertir", pero el sprite usa otra imagen
     * (por ejemplo, la baldosa es un círculo y el sprite es un enemigo dibujado).
     */
    //% blockId=clones_convertir_con_imagen
    //% block="convertir baldosas $baldosa en sprites $imagen de tipo $tipo y dejar baldosa $debajo"
    //% baldosa.shadow=tileset_tile_picker baldosa.decompileIndirectFixedInstances=true
    //% debajo.shadow=tileset_tile_picker debajo.decompileIndirectFixedInstances=true
    //% imagen.shadow=screen_image_picker
    //% tipo.shadow=spritekind
    //% inlineInputMode=external
    //% group="Convertir" weight=90
    export function convertirConImagen(baldosa: Image, imagen: Image, tipo: number, debajo: Image) {
        agregar(new Regla(baldosa, imagen, tipo, debajo));
    }

    /**
     * Convierte varias baldosas a la vez en sprites del mismo tipo,
     * cada uno con la imagen de su baldosa.
     */
    //% blockId=clones_convertir_lista
    //% block="convertir baldosas $baldosas en sprites de tipo $tipo y dejar baldosa $debajo"
    //% baldosas.shadow="lists_create_with" baldosas.defl="tileset_tile_picker"
    //% debajo.shadow=tileset_tile_picker debajo.decompileIndirectFixedInstances=true
    //% tipo.shadow=spritekind
    //% inlineInputMode=external
    //% group="Convertir" weight=80
    export function convertirLista(baldosas: Image[], tipo: number, debajo: Image) {
        for (const b of baldosas) {
            agregar(new Regla(b, null, tipo, debajo));
        }
    }

    /**
     * Se ejecuta por cada clon creado de este tipo, ya ubicado en su lugar.
     * Útil para darle velocidad, vida, animación, etc.
     */
    //% blockId=clones_al_crear
    //% block="al crear clon de tipo $tipo"
    //% tipo.shadow=spritekind
    //% draggableParameters="reporter"
    //% group="Eventos" weight=70
    export function alCrear(tipo: number, handler: (clon: Sprite) => void) {
        eventos.push(new EventoCreado(tipo, handler));
    }

    /**
     * Deja de convertir esta baldosa en los próximos mapas que se carguen.
     */
    //% blockId=clones_dejar
    //% block="dejar de convertir baldosas $baldosa"
    //% baldosa.shadow=tileset_tile_picker baldosa.decompileIndirectFixedInstances=true
    //% group="Avanzado" weight=60
    export function dejarDeConvertir(baldosa: Image) {
        for (let i = 0; i < reglas.length; i++) {
            if (reglas[i].baldosa.equals(baldosa)) {
                reglas.removeAt(i);
                return;
            }
        }
    }

    /**
     * Si está activado (lo normal), cada mapa recuerda sus clones:
     * al salir y volver a entrar, los que fueron juntados o destruidos
     * no reaparecen, y los demás vuelven a su lugar inicial.
     */
    //% blockId=clones_recordar
    //% block="recordar clones de cada mapa $activar"
    //% activar.shadow=toggleOnOff activar.defl=true
    //% group="Avanzado" weight=50
    export function recordarClones(activar: boolean) {
        recordar = activar;
        if (!recordar) {
            for (const r of registros) r.mapa = null;
            limpiarRegistrosSinMapa();
        }
    }

    /**
     * Libera la memoria de los clones guardados de los otros mapas
     * (por ejemplo, al pasar a otro mundo). Los del mapa actual se mantienen.
     * Usalo junto con "borrar todas las puertas" de Puertas: así, si se vuelve
     * a uno de esos mapas, sus clones aparecen como al principio.
     */
    //% blockId=clones_olvidar_otros
    //% block="olvidar clones de otros mapas"
    //% group="Avanzado" weight=40
    export function olvidarOtrosMapas() {
        for (let i = registros.length - 1; i >= 0; i--) {
            if (registros[i].mapa !== ultimoMapa) registros.removeAt(i);
        }
    }
}
