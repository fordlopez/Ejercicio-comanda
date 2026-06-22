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

    get nombre() { return this.#nombre }
    get precio() { return this.#precio.toFixed(2) }
    get id() { return this.#id }

    notificarAEstacion() { console.log("Enviar a Cocina") }
}

class BebidaCaliente extends Producto {
    #tipo;
    constructor(nombre, precio) {
        super(nombre, precio)
        this.#tipo = 'Bebida Caliente'
    }
}

class BebidaFria extends Producto {
    #tipo;
    constructor(nombre, precio) {
        super(nombre, precio)
        this.#tipo = 'Bebida Fria'
    }
    notificarAEstacion() { console.log("Enviar al Bar") }
}

class Mesa {
    #nombre; #estado; #comandas; #total; #personas; #id; #mesasUnidas;

    constructor(nombre, personas) {
        this.#nombre = nombre
        this.#estado = 'Libre'
        this.#personas = personas
        this.#total = 0
        this.#comandas = []
        this.#mesasUnidas = []
        this.#id = Math.ceil(Math.random() * 1000) + Date.now()
    }

    get nombre() { return this.#nombre }
    get estado() { return this.#estado }
    get id() { return this.#id }
    get personas() { return this.#personas }
    get mesasUnidas() { return this.#mesasUnidas }
    get comandas() { return this.#comandas }

    cobrarMesa() { this.#cambiarEstado(estados.Libre) }
    aperturarMesa() { this.#cambiarEstado(estados.Ocupada) }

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
        this.#comandas.pop()
    }

    muestrame() {
        tituloMesa.innerHTML = `<i class="fa-solid fa-ticket" aria-hidden="true"></i> Comanda ${this.nombre}`
        mesaDetalleInfo.innerHTML = `
            <p><strong>Mesa:</strong> ${this.nombre.split(' ')[1]}</p>
            <p><strong>Capacidad:</strong> ${this.personas} comensales</p>`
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

        let mesaQueEstoyUniendo = restaurante.mesas.find(mesa => mesa.id == ids)
        if (mesaQueEstoyUniendo && !mesaQueEstoyUniendo.mesasUnidas.includes(this.id)) {
            mesaQueEstoyUniendo.unirme(this.id)
        }
    }
}

class Restaurante {
    #nombre; #mesasNo; #mesas;

    constructor(nombre, mesas) {
        this.#mesasNo = mesas
        this.#nombre = nombre
        this.#mesas = this.crearMesas()
    }

    crearMesas() {
        let mesas = []
        for (let i = 1; i <= this.#mesasNo; i++) {
            mesas.push(new Mesa(`Mesa ${i}`, 4))
        }
        return mesas
    }

    get mesasNo() { return this.#mesasNo }
    get mesas() { return this.#mesas }

    normalizeMesasHTML() {
        let html = ''
        for (let item of this.#mesas) {
            html += `<article data-id=${item.id} class="mesa-card ${item.estado.toLowerCase()}">
                        <h3 data-id=${item.id}>${item.nombre}</h3>
                        <p data-id=${item.id}><span class="dot"></span> ${item.estado}</p>
                     </article>`
        }
        return html
    }
}

class Pedido {
    #cantidad; #nombre; #precio;

    constructor(cantidad, nombre, precio) {
        this.#cantidad = cantidad
        this.#nombre = nombre
        this.#precio = precio
    }

    get subtotal() { return this.#cantidad * this.#precio }
    get cantidad() { return this.#cantidad }
    get nombre() { return this.#nombre }
    get precio() { return this.#precio }

    set cantidad(value) { this.#cantidad = value }
}

class Comanda {
    #pedidos;
    #mesas;
    #impuesto = 0.05;
    #estado;

    constructor(mesa) {
        this.#pedidos = []
        this.#mesas = Array.isArray(mesa) ? mesa : [mesa]
        this.#estado = 'pendiente'
    }

    get pedidos() { return this.#pedidos }

    get subtotal() {
        return this.#pedidos.reduce((acumulador, actual) => acumulador + actual.subtotal, 0)
    }

    agregarPedido(pedido) {
        let pedidoEncontrado = this.#pedidos.find(item => item.nombre == pedido.nombre)
        if (pedidoEncontrado == undefined) {
            this.#pedidos = [...this.#pedidos, pedido]
        } else {
            pedidoEncontrado.cantidad++
        }
    }

    agregarMesa(mesa) {
        this.#mesas = [...this.#mesas, mesa]
    }

    renderizar() {
        let html = ''
        for (let pedido of this.#pedidos) {
            html += `<tr>
                        <td>${pedido.cantidad}</td>
                        <td>${pedido.nombre}</td>
                        <td>Q${Number(pedido.precio).toFixed(2)}</td>
                        <td>Q${pedido.subtotal.toFixed(2)}</td>
                     </tr>`
        }
        tablapedido.innerHTML = html

        const sub = this.subtotal
        const imp = sub * this.#impuesto
        const tot = sub + imp

        subotal.textContent = `Q${sub.toFixed(2)}`
        impuestos.textContent = `Q${imp.toFixed(2)}`
        total.textContent = `Q${tot.toFixed(2)}`
    }

    cobrar() {
        this.#estado = 'preparando'
        tablapedido.innerHTML = ''
        subotal.textContent = `Q0.00`
        impuestos.textContent = `Q0.00`
        total.textContent = `Q0.00`
        alert('comanda enviada')
    }
}

// ─── Objetos ──────────────────────────────────────────────────────────────────
const restaurante = new Restaurante('El gordo', 8)
const productos = [
    new Producto('Cafe Late', 25),
    new Producto('Trago Ruso', 20)
]

// ─── Selectores DOM ───────────────────────────────────────────────────────────
let contenedorMesas = document.querySelector('.mesas-grid')
let contenedorNoMesas = document.querySelector('#numero-mesas')
let tituloMesa = document.querySelector('#titulo-mesa')
let mesaDetalleInfo = document.querySelector('.mesa-detalle-info')
let estadoMesa = document.querySelector('.mesa-estado')
let panelComanda = document.querySelector('.panel-comanda')
let detalleMesaAcciones = document.querySelector('.mesa-detalle-acciones')
let botonUnirMesa = document.querySelector('.unir-mesa')
let tablaWrap = document.querySelector('#tabla-wrap')
let mesaDetalle = document.querySelector('.mesa-detalle')
let totales = document.querySelector('.totales')
let acciones = document.querySelector('.acciones')
let menuGrid = document.querySelector('.menu-grid')
let tablapedido = document.querySelector('#tablapedido')
let subotal = document.querySelector('#subotal')
let impuestos = document.querySelector('#impuestos')
let total = document.querySelector('#total')
let cobrar = document.querySelector('.cobrar')
let cerrarmesa = document.querySelector('.cerrarmesa')
let btnbircunta = document.querySelector('.abrir-cuenta')


let modoSeleccion = false

// ─── Inicialización ───────────────────────────────────────────────────────────
contenedorMesas.innerHTML = restaurante.normalizeMesasHTML()
contenedorNoMesas.textContent = `${restaurante.mesasNo} Mesas`

let mesaActualSeleccionada;
let mesaSeleccionada;

// ─── Click en mesas ───────────────────────────────────────────────────────────
let btnEvento = (event) => {
    let mesaEncontrada = restaurante.mesas.find(item => item.id == event.target.dataset.id)
    if (mesaEncontrada == undefined) return

    mesaSeleccionada = mesaEncontrada

    if (mesaActualSeleccionada != undefined) {
        mesaActualSeleccionada.style = ''
    }

    event.target.style = 'background: green'

    if (mesaSeleccionada.estado == estados.Libre) {
        mesaSeleccionada.muestrame()
        cobrar.disabled = true
    } else {
        cobrar.disabled = false
        mesaSeleccionada.mostrarCuenta()
        mesaSeleccionada.comandas[mesaSeleccionada.comandas.length - 1].renderizar()
    }

    mesaActualSeleccionada = event.target
}

let btnEventoRojo = (event) => {
    if (!event.target.dataset.id) return

    let mesaSeleccionadaActual = restaurante.mesas.find(item => item.id == event.target.dataset.id)
    if (!mesaSeleccionadaActual) return

    if (mesaSeleccionadaActual.estado == estados.Ocupada) {
        alert('Selecciona una mesa libre')
        return
    }

    event.target.style = 'background-color: red'
    mesaSeleccionada.unirme(event.target.dataset.id)
}

contenedorMesas.addEventListener('click', btnEvento)

// ─── Unir mesas ───────────────────────────────────────────────────────────────
let click = false;

botonUnirMesa.addEventListener('click', (event) => {
    contenedorMesas.removeEventListener('click', btnEvento)
    contenedorMesas.addEventListener('click', btnEventoRojo)

    if (click) {
        modoSeleccion = false
        let comandaObjeto = new Comanda([mesaSeleccionada.id])
        for (let i = 0; i < mesaSeleccionada.mesasUnidas.length; i++) {
            let mesaAUnir = restaurante.mesas.find(item => item.id == mesaSeleccionada.mesasUnidas[i])
            mesaAUnir.aperturarMesa()
            mesaAUnir.ingresarComanda(comandaObjeto)
            comandaObjeto.agregarMesa(mesaAUnir.id)
        }
        mesaSeleccionada.aperturarMesa()
        mesaSeleccionada.ingresarComanda(comandaObjeto)
        contenedorMesas.innerHTML = restaurante.normalizeMesasHTML()

        botonUnirMesa.textContent = 'Seleccionar Mesas'
        click = false
        contenedorMesas.removeEventListener('click', btnEventoRojo)
        contenedorMesas.addEventListener('click', btnEvento)
        mesaSeleccionada.mostrarCuenta()
        comandaObjeto.renderizar()
    } else {
        botonUnirMesa.textContent = "Unir Mesas"
        botonUnirMesa.style = 'background-color: skyblue'
        click = true
        modoSeleccion = true

        const ultimaComanda = mesaSeleccionada.comandas[mesaSeleccionada.comandas.length - 1]
        if (ultimaComanda && ultimaComanda.pedidos.length > 0) {
            cobrar.disabled = false
        } else {
            cobrar.disabled = true
        }
    }
})

// ─── Render del menú ──────────────────────────────────────────────────────────
let productosHTML = ''
for (let producto of productos) {
    productosHTML += `
        <article class="producto-card">
            <img src="https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=800&q=80" alt="Pizza Margarita"/>
            <div class="producto-info">
              <h3>${producto.nombre}</h3>
              <p class="categoria comida"><i class="fa-solid fa-utensils"></i> Comida</p>
              <p class="precio">Q${producto.precio}</p>
              <button data-id=${producto.id} type="button">Agregar</button>
            </div>
        </article>`
}
menuGrid.innerHTML = productosHTML

// ─── Agregar producto a comanda ───────────────────────────────────────────────
menuGrid.addEventListener('click', (event) => {
    if (event.target.type == 'button') {
        cobrar.disabled = false
        let producto = productos.find(item => item.id == event.target.dataset.id)
        const pedido = new Pedido(1, producto.nombre, producto.precio)

        if (mesaSeleccionada && mesaSeleccionada.comandas[mesaSeleccionada.comandas.length - 1]) {
            mesaSeleccionada.comandas[mesaSeleccionada.comandas.length - 1].agregarPedido(pedido)
            mesaSeleccionada.comandas[mesaSeleccionada.comandas.length - 1].renderizar()
        } else {
            alert("el error")
        }
    }
})

// ─── Cobrar ───────────────────────────────────────────────────────────────────
cobrar.addEventListener('click', () => {
    mesaSeleccionada.comandas[mesaSeleccionada.comandas.length - 1].cobrar()

    const nuevaComanda = new Comanda([mesaSeleccionada.id])
    mesaSeleccionada.ingresarComanda(nuevaComanda)

    for (let i = 0; i < mesaSeleccionada.mesasUnidas.length; i++) {
        let mesaAUnir = restaurante.mesas.find(item => item.id == mesaSeleccionada.mesasUnidas[i])
        if (mesaAUnir) mesaAUnir.ingresarComanda(nuevaComanda)
    }

    cerrarmesa.disabled = false
    cobrar.disabled = true
})

// ─── Cerrar mesa ──────────────────────────────────────────────────────────────
cerrarmesa.addEventListener('click', () => {
    mesaSeleccionada.cobrarMesa()

    for (let i = 0; i < mesaSeleccionada.mesasUnidas.length; i++) {
        let mesaAUnir = restaurante.mesas.find(item => item.id == mesaSeleccionada.mesasUnidas[i])
        if (mesaAUnir) mesaAUnir.cobrarMesa()
    }

    mesaSeleccionada.eliminarComanda()
    contenedorMesas.innerHTML = restaurante.normalizeMesasHTML()
    panelComanda.classList.add('d-none')
})

// ─── Abrir cuenta ─────────────────────────────────────────────────────────────
btnbircunta.addEventListener('click', () => {
    mesaSeleccionada.aperturarMesa()
    let comandoObjeto = new Comanda([mesaSeleccionada.id])
    comandoObjeto.agregarMesa(mesaSeleccionada.id)
    mesaSeleccionada.ingresarComanda(comandoObjeto)
    contenedorMesas.innerHTML = restaurante.normalizeMesasHTML()
    mesaSeleccionada.mostrarCuenta()
    comandoObjeto.renderizar()
})