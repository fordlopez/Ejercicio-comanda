const estados = {
    'Ocupada': 'Ocupada',
    'Libre': 'Libre',
    'Pendiente': 'Pendiente de Pago'
}


class Producto {
    #id;
    #nombre;
    #precio;

    constructor(nombre, precio) {
        this.#nombre = nombre
        this.#precio = precio
        this.#id = Date.now() + Math.ceil(Math.random() * 1000)
    }

    get nombre() {
        return this.#nombre;
    }

    get precio() {
        return this.#precio.toFixed(2);
    }

    get id() {
        return this.#id
    }

    notificarAEstacion() {
        console.log("Enviar a Cocina")
    }
}

class BebidaCaliente extends Producto {
    #tipo;
    constructor(nombre, precio) { // FIX: faltaban los parámetros, el constructor no recibía nada
        super(nombre, precio)    // FIX: faltaba super() — una clase que extiende otra DEBE llamar a super() antes de usar "this"
        this.#tipo = 'Bebida Caliente'
    }
}

class BebidaFria extends Producto {
    #tipo;
    constructor(nombre, precio) { // FIX: mismo problema que arriba
        super(nombre, precio)     // FIX: faltaba super()
        this.#tipo = 'Bebida Fria'
    }

    notificarAEstacion() {
        console.log("Enviar al Bar")
    }
}

class Mesa {
    #nombre;
    #estado;
    #comandas;
    #total;
    #personas;
    #id;
    #mesasUnidas;

    constructor(nombre, personas) {
        this.#nombre = nombre
        this.#estado = 'Libre'
        this.#personas = personas
        this.#total = 0
        this.#comandas = []
        this.#mesasUnidas = []
        this.#id = Math.ceil(Math.random() * 1000) + Date.now()
    }

    get nombre() {
        return this.#nombre;
    }

    get estado() {
        return this.#estado;
    }

    get id() {
        return this.#id;
    }

    get personas() {
        return this.#personas
    }

    get mesasUnidas() {
        return this.#mesasUnidas
    }

    get comandas() {
        return this.#comandas
    }

    cobrarMesa() {
        this.#cambiarEstado(estados.Libre)
    }

    #cambiarEstado(estado) {
        if (estados[estado] != undefined) {
            this.#estado = estado
        } else {
            throw new Error('Estado no Autorizado')
        }

    }

    ingresarComanda(comanda) {
        this.#comandas = [...this.#comandas, comanda]
    }

    eliminarComanda() {

    }

    aperturarMesa() {
        this.#cambiarEstado(estados.Ocupada)
    }

    muestrame() {
        tituloMesa.innerHTML = `<i class="fa-solid fa-ticket" aria-hidden="true"></i> Comanda ${this.nombre}`

        mesaDetalleInfo.innerHTML = `  <p><strong>Mesa:</strong> ${this.nombre.split(' ')[1]} </p>
            <p><strong>Capacidad:</strong> ${this.personas}   comensales</p>`
        estadoMesa.innerHTML = this.estado
        estadoMesa.className = `mesa-estado ${this.estado.toLowerCase()}`

        panelComanda.classList.remove('d-none')
        mesaDetalle.classList.remove('d-none')
        tablaWrap.classList.add('d-none')
        totales.classList.add('d-none')
        acciones.classList.add('d-none')

        botonUnirMesa.setAttribute('data-id', this.id)
    }

    mostrarCuenta() {
        tituloMesa.innerHTML = `<i class="fa-solid fa-ticket" aria-hidden="true"></i> Comanda ${this.nombre}`
        mesaDetalle.classList.add('d-none')
        tablaWrap.classList.remove('d-none')
        totales.classList.remove('d-none')
        acciones.classList.remove('d-none')

    }

    unirme(ids) {
        this.#mesasUnidas = [...this.#mesasUnidas, ids]
    }
}


class Restaurante {
    #nombre;
    #mesasNo;
    #mesas;

    constructor(nombre, mesas) {
        this.#mesasNo = mesas;
        this.#nombre = nombre;
        this.#mesas = this.crearMesas()
    }

    crearMesas() {
        let mesas = []
        for (let i = 1; i <= this.#mesasNo; i++) {
            mesas.push(new Mesa(`Mesa ${i}`, 4))
        }

        return mesas
    }

    get mesasNo() {
        return this.#mesasNo;
    }

    get mesas() {
        return this.#mesas;
    }

    normalizeMesasHTML() {
        let html = ''

        for (let item of this.#mesas) {
            html += `<article data-id=${item.id} class="mesa-card ${item.estado.toLowerCase()}">
                        <h3 data-id=${item.id}>${item.nombre}</h3>
                        <p data-id=${item.id}><span class="dot"></span> ${item.estado}</p>
                     </article>`
        }
        return html;
    }
}

class Pedido {
    #cantidad;
    #subtotal;
    #nombre;
    #precio;

    constructor(cantidad, nombre, precio) {
        this.#cantidad = cantidad;
        this.#nombre = nombre
        this.#precio = precio
    }

    get subtotal() {
        return this.#cantidad * this.#precio
    }
}

class Comanda {
    #pedidos;
    #mesas;

    constructor(mesa) { //mesas sera un arreglo
        this.#pedidos = []
        this.#mesas = [mesa] // FIX: se recibía un solo id (número) y se guardaba tal cual, no como arreglo.
        // agregarMesa() usa spread (...) sobre #mesas, lo cual solo funciona con arreglos.
        // Envolver "mesa" en [] garantiza que #mesas siempre sea iterable.
    }

    get pedidos() { // FIX: faltaba este getter — se usa mesaSeleccionada.comandas[0] pero nunca se podía leer pedidos desde afuera
        return this.#pedidos
    }

    agregarPedido(pedido) {
        this.#pedidos = [...this.#pedidos, pedido]
    }

    agregarMesa(mesa) {
        this.#mesas = [...this.#mesas, mesa]
    }

}

//Objetos
const restaurante = new Restaurante('El gordo', 8)
const productos = [
    new Producto('Cafe Late', 25),
    new Producto('Trago Ruso', 20)
]

///DOM
let contenedorMesas = document.querySelector('.mesas-grid')
let contenedorNoMesas = document.querySelector('#numero-mesas') // FIX: el HTML tiene id="numero-mesas", no la clase ".badge" (hay varios .badge en el HTML)
let tituloMesa = document.querySelector('#titulo-mesa') // FIX: el HTML usa id="titulo-mesa", el JS buscaba "#tituloMesa" (no existe)
let mesaDetalleInfo = document.querySelector('.mesa-detalle-info')
let estadoMesa = document.querySelector('.mesa-estado')
let panelComanda = document.querySelector('.panel-comanda')
let detalleMesaAcciones = document.querySelector('.mesa-detalle-acciones')
let botonUnirMesa = document.querySelector('.unir-mesa')
let tablaWrap = document.querySelector('#tabla-wrap') // FIX: el HTML tiene dos elementos con clase "tabla-wrap" (uno con id="tabla-wrap" que es el que se oculta/muestra, y un div interno con la misma clase). Apuntamos al que tiene el id, que es el correcto para mostrar/ocultar
let mesaDetalle = document.querySelector('.mesa-detalle')
let totales = document.querySelector('.totales')
let acciones = document.querySelector('.acciones')
let menuGrid = document.querySelector('.menu-grid')

contenedorMesas.innerHTML = restaurante.normalizeMesasHTML()
contenedorNoMesas.textContent = `${restaurante.mesasNo} Mesas`
let mesaActualSeleccionada;
let mesaSeleccionada;
let btnEvento = (event) => {
    if (mesaActualSeleccionada != undefined) {
        mesaActualSeleccionada.style = ''
    }

    mesaSeleccionada = restaurante.mesas.find(item => item.id == event.target.dataset.id)
    if (mesaSeleccionada == undefined) return // FIX: si se hace click fuera de una mesa (dataset.id vacío), evita que truene en la línea siguiente

    event.target.style = 'background: green'
    if (mesaSeleccionada.estado == estados.Libre) {
        mesaSeleccionada.muestrame()
    } else {
        mesaSeleccionada.mostrarCuenta()
    }

    mesaActualSeleccionada = event.target
}

let btnEventoRojo = (event) => {
    event.target.style = 'background-color: red'
    mesaSeleccionada.unirme(event.target.dataset.id)
}

contenedorMesas.addEventListener('click', btnEvento)

let click = false;

botonUnirMesa.addEventListener('click', (event) => {
    contenedorMesas.removeEventListener('click', btnEvento)
    contenedorMesas.addEventListener('click', btnEventoRojo)

    if (click) {
        let comandaObjeto = new Comanda(mesaSeleccionada.id)
        for (let i = 0; i < mesaSeleccionada.mesasUnidas.length; i++) {
            let mesaAUnir = restaurante.mesas.find(item => item.id == mesaSeleccionada.mesasUnidas[i])
            mesaAUnir.aperturarMesa();
            mesaAUnir.ingresarComanda(comandaObjeto)
            comandaObjeto.agregarMesa(mesaAUnir.id)
        }
        mesaSeleccionada.aperturarMesa();
        mesaSeleccionada.ingresarComanda(comandaObjeto)
        contenedorMesas.innerHTML = restaurante.normalizeMesasHTML()

        botonUnirMesa.textContent = 'Seleccionar Mesas'
        click = false
        contenedorMesas.removeEventListener('click', btnEventoRojo)
        contenedorMesas.addEventListener('click', btnEvento)
        mesaSeleccionada.mostrarCuenta()
    } else {
        botonUnirMesa.textContent = "Unir Mesas"
        botonUnirMesa.style = 'background-color: skyblue'
        // FIX: se eliminó la línea que sobreescribía mesaSeleccionada usando event.target.dataset.id.
        // event.target aquí es el BOTÓN "Unir Mesas", no una mesa del grid, así que esa búsqueda
        // no encontraba una mesa nueva — solo volvía a asignar la misma mesa ya seleccionada
        // (porque el botón guarda el data-id de la mesa actual desde muestrame()).
        // mesaSeleccionada ya tiene el valor correcto desde antes de hacer clic en este botón.
    }
    click = true

})

let productosHTML = ''
for (let producto of productos) {
    productosHTML += `
              <article class="producto-card">
            <img
              src="https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80"
              alt="Pizza Margarita"
            />
            <div class="producto-info">
              <h3>${producto.nombre}</h3>
              <p class="categoria comida">
                <i class="fa-solid fa-utensils"></i> Comida
              </p>
              <p class="precio">${producto.precio}</p>
              <button data-id=${producto.id} type="button">Agregar</button>
            </div>
          </article>
    `

}
menuGrid.innerHTML = productosHTML

menuGrid.addEventListener('click', (event) => {
    if (event.target.type == 'button') {
        console.log(event.target.dataset.id)
        //buscar que producto seleccionaron
        let producto = productos.find(item => item.id == event.target.dataset.id)
        //Crear un Pedido
        const pedido = new Pedido(1, producto.nombre, producto.precio)
        //Agregar el Pedido a la Comanda
        console.log(mesaSeleccionada)
        if (mesaSeleccionada && mesaSeleccionada.comandas[0]) { // FIX: si no hay mesa seleccionada o aún no tiene comanda abierta, esto tronaba al leer comandas[0]
            mesaSeleccionada.comandas[0].agregarPedido(pedido)
        }
        //Dibujar el Pedido en la Comanda
        console.log(mesaSeleccionada)

    }
})