/**
 * Clones: pintá baldosas en el tilemap y que se conviertan solas en sprites
 * (monedas, enemigos, cofres...) cada vez que se carga el mapa.
 */
//% color="#4a8a2b" icon="" block="Clones"
//% groups='["Convertir", "Eventos", "Animar", "Una sola vez", "Avanzado"]'
namespace clones {
    export enum ModoAnimacion {
        //% block="repitiéndose"
        Repetir,
        //% block="una vez y quedarse en el último cuadro"
        UnaVez
    }

    class Regla {
        constructor(
            public baldosa: Image,
            public imagen: Image, // null = usar la imagen de la baldosa
            public tipo: number,
            public debajo: Image
        ) { }
    }

    class AnimacionDeTipo {
        constructor(public tipo: number, public cuadros: Image[], public ms: number) { }
    }

    class EventoCreado {
        constructor(public tipo: number, public handler: (clon: Sprite) => void) { }
    }

    // cada clon que se creó, en qué mapa y en qué lugar, y si sigue vivo
    class Registro {
        public sprite: Sprite;
        public vivo = true;
        // animación propia de este clon (la que le dio "animar clon")
        public cuadros: Image[] = null;
        public ms = 100;
        public repetir = true;
        // si ya se usó (para "es la primera vez que se usa")
        public usado = false;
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
    let animacionesDeTipo: AnimacionDeTipo[] = [];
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
        if (r.usado) clon.data[CLAVE_USADO] = true;
        if (r.cuadros) {
            // vuelve con su propia animación (o quieto en el último cuadro)
            if (r.repetir) animation.runImageAnimation(clon, r.cuadros, r.ms, true);
        } else {
            const a = animacionDeTipo(r.tipo);
            if (a) animation.runImageAnimation(clon, a.cuadros, a.ms, true);
        }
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

    const CLAVE_USADO = "clones_usado";

    function registroDe(clon: Sprite): Registro {
        if (!clon) return null;
        for (const r of registros) {
            if (r.sprite === clon) return r;
        }
        return null;
    }

    function animacionDeTipo(tipo: number): AnimacionDeTipo {
        for (const a of animacionesDeTipo) {
            if (a.tipo == tipo) return a;
        }
        return null;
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
    //% help=github:arcade-clones-baldosas/docs/convertir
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
    //% help=github:arcade-clones-baldosas/docs/convertir-con-imagen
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
    //% help=github:arcade-clones-baldosas/docs/convertir-lista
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
    //% help=github:arcade-clones-baldosas/docs/al-crear
    //% group="Eventos" weight=70
    export function alCrear(tipo: number, handler: (clon: Sprite) => void) {
        eventos.push(new EventoCreado(tipo, handler));
    }

    /**
     * Todos los clones de este tipo aparecen con esta animación, repitiéndose
     * (por ejemplo, monedas que giran o antorchas que titilan).
     * Un clon al que después se le da otra animación con "animar clon" usa esa.
     */
    //% blockId=clones_animar_tipo
    //% block="animar clones de tipo $tipo con $cuadros cada $ms ms"
    //% tipo.shadow=spritekind
    //% cuadros.shadow=animation_editor
    //% ms.shadow=timePicker ms.defl=200
    //% inlineInputMode=inline
    //% help=github:arcade-clones-baldosas/docs/animar-tipo
    //% group="Animar" weight=69
    export function animarTipo(tipo: number, cuadros: Image[], ms: number) {
        if (!cuadros || cuadros.length == 0) return;
        let a = animacionDeTipo(tipo);
        if (a) {
            a.cuadros = cuadros;
            a.ms = ms;
        } else {
            a = new AnimacionDeTipo(tipo, cuadros, ms);
            animacionesDeTipo.push(a);
        }
        // los clones de ese tipo que ya están en pantalla también se animan
        for (const r of registros) {
            if (r.sprite && r.tipo == tipo && !r.cuadros && !(r.sprite.flags & sprites.Flag.Destroyed)) {
                animation.runImageAnimation(r.sprite, cuadros, ms, true);
            }
        }
    }

    /**
     * Le da una animación a este clon solo (no a los demás de su tipo).
     * "una vez y quedarse en el último cuadro" sirve para un cofre que se abre
     * o una palanca que se baja: queda así, aunque el jugador salga del mapa
     * y vuelva.
     */
    //% blockId=clones_animar_clon
    //% block="animar clon $clon con $cuadros cada $ms ms $modo"
    //% clon.shadow=variables_get clon.defl=otherSprite
    //% cuadros.shadow=animation_editor
    //% ms.shadow=timePicker ms.defl=100
    //% modo.defl=clones.ModoAnimacion.UnaVez
    //% inlineInputMode=inline
    //% help=github:arcade-clones-baldosas/docs/animar-clon
    //% group="Animar" weight=68
    export function animarClon(clon: Sprite, cuadros: Image[], ms: number, modo: ModoAnimacion = ModoAnimacion.UnaVez) {
        if (!clon || !cuadros || cuadros.length == 0) return;
        const repetir = modo == ModoAnimacion.Repetir;
        animation.stopAnimation(animation.AnimationTypes.ImageAnimation, clon);
        animation.runImageAnimation(clon, cuadros, ms, repetir);
        const r = registroDe(clon);
        if (r) {
            r.cuadros = cuadros;
            r.ms = ms;
            r.repetir = repetir;
            // al volver al mapa, si no se repite, aparece en el último cuadro
            r.imagen = repetir ? cuadros[0] : cuadros[cuadros.length - 1];
        }
    }

    /**
     * Cambia la imagen de este clon solo y la recuerda
     * (por ejemplo, una palanca arriba que pasa a estar abajo).
     */
    //% blockId=clones_cambiar_imagen
    //% block="cambiar imagen del clon $clon a $imagen"
    //% clon.shadow=variables_get clon.defl=otherSprite
    //% imagen.shadow=screen_image_picker
    //% help=github:arcade-clones-baldosas/docs/cambiar-imagen
    //% group="Animar" weight=67
    export function cambiarImagen(clon: Sprite, imagen: Image) {
        if (!clon || !imagen) return;
        animation.stopAnimation(animation.AnimationTypes.ImageAnimation, clon);
        clon.setImage(imagen);
        const r = registroDe(clon);
        if (r) {
            r.imagen = imagen;
            r.cuadros = [imagen];
            r.repetir = false;
        }
    }

    /**
     * Verdadero solo la primera vez que se pregunta por este clon; desde ahí
     * queda "usado". Ponelo en un "si" dentro del evento de tocar o de
     * interactuar: así un cofre se abre una sola vez. Cada clon lleva su
     * propia cuenta, y se recuerda al salir del mapa y volver.
     */
    //% blockId=clones_primera_vez
    //% block="es la primera vez que se usa $clon"
    //% clon.shadow=variables_get clon.defl=otherSprite
    //% help=github:arcade-clones-baldosas/docs/primera-vez
    //% group="Una sola vez" weight=66
    export function primeraVez(clon: Sprite): boolean {
        if (!clon || yaFueUsado(clon)) return false;
        marcarUsado(clon, true);
        return true;
    }

    /**
     * Verdadero si este clon ya fue usado (por "es la primera vez que se usa"
     * o por "marcar clon como usado"). Sirve, por ejemplo, para decir
     * "El cofre está vacío".
     */
    //% blockId=clones_ya_usado
    //% block="$clon ya fue usado"
    //% clon.shadow=variables_get clon.defl=otherSprite
    //% help=github:arcade-clones-baldosas/docs/ya-fue-usado
    //% group="Una sola vez" weight=65
    export function yaFueUsado(clon: Sprite): boolean {
        if (!clon) return false;
        const r = registroDe(clon);
        if (r) return r.usado;
        return !!clon.data[CLAVE_USADO];
    }

    /**
     * Marca este clon como usado o sin usar. Con "no" se puede volver a usar
     * (por ejemplo, una palanca que se puede subir y bajar).
     */
    //% blockId=clones_marcar_usado
    //% block="marcar clon $clon como usado $usado"
    //% clon.shadow=variables_get clon.defl=otherSprite
    //% usado.shadow=toggleYesNo usado.defl=true
    //% help=github:arcade-clones-baldosas/docs/marcar-usado
    //% group="Una sola vez" weight=64
    export function marcarUsado(clon: Sprite, usado: boolean) {
        if (!clon) return;
        clon.data[CLAVE_USADO] = usado;
        const r = registroDe(clon);
        if (r) r.usado = usado;
    }

    /**
     * Deja de convertir esta baldosa en los próximos mapas que se carguen.
     */
    //% blockId=clones_dejar
    //% block="dejar de convertir baldosas $baldosa"
    //% baldosa.shadow=tileset_tile_picker baldosa.decompileIndirectFixedInstances=true
    //% help=github:arcade-clones-baldosas/docs/dejar-de-convertir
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
    //% help=github:arcade-clones-baldosas/docs/recordar-clones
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
    //% help=github:arcade-clones-baldosas/docs/olvidar-otros-mapas
    //% group="Avanzado" weight=40
    export function olvidarOtrosMapas() {
        for (let i = registros.length - 1; i >= 0; i--) {
            if (registros[i].mapa !== ultimoMapa) registros.removeAt(i);
        }
    }
}
