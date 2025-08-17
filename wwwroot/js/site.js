// site.js - CRUD Clientes + lista productos + carrito
// Basado en tu código original. Maneja PascalCase/camelCase y varios ids de inputs.

const API_CLIENTES = "/api/ClientesApi";
const API_PRODUCTOS = "/api/ProductosApi";
const IVA_RATE = 0.12; // ajustar si hace falta

let carrito = []; // { id, nombre, precio, cantidad, subtotal }

// ---------- helpers ----------
function getProp(o, ...keys) {
    if (!o) return undefined;
    for (const k of keys) if (o[k] !== undefined) return o[k];
    return undefined;
}
function escapeHtml(text) {
    if (text === undefined || text === null) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Devuelve el elemento si existe
function $el(id) { return document.getElementById(id); }

// ---------- UN CLIENTE (llamado desde tu select o botón) ----------
var unCliente = () => {
    const clienteidElem = $el("ClientesModelId");
    const clienteid = clienteidElem ? clienteidElem.value : null;
    if (!clienteid) {
        alert("Seleccione un cliente válido.");
        return;
    }

    // Usamos fetch para manejar errores mejor; mantengo tu $.get como alternativa si prefieres
    fetch(`${API_CLIENTES}/${clienteid}`)
        .then(resp => {
            if (!resp.ok) throw new Error("Cliente no encontrado. Status: " + resp.status);
            return resp.json();
        })
        .then(datos => {
            // rellenar distintos ids posibles en vista (Correo / Email)
            const emailVal = getProp(datos, "email", "Email") || "";
            const cedulaVal = getProp(datos, "cedula_RUC", "Cedula_RUC", "cedulaRuc") || "";
            const telefonoVal = getProp(datos, "telefono", "Telefono") || "";
            const direccionVal = getProp(datos, "direccion", "Direccion") || "";
            const nombresVal = getProp(datos, "nombres", "Nombres") || "";

            if ($el("Correo")) $el("Correo").value = emailVal;
            if ($el("Email")) $el("Email").value = emailVal;

            if ($el("Cedula_RUC")) $el("Cedula_RUC").value = cedulaVal;
            if ($el("Telefono")) $el("Telefono").value = telefonoVal;
            if ($el("Direccion")) $el("Direccion").value = direccionVal;
            if ($el("NombreCliente")) $el("NombreCliente").textContent = nombresVal;
        })
        .catch(err => {
            console.error("unCliente error:", err);
            alert("Ocurrió un error al obtener el cliente. Revisa la consola.");
        });

    // Si quieres la versión jQuery (tu original), la mantengo comentada:
    /*
    $.get(`${API_CLIENTES}/${clienteid}`, (uncliente) => {
        document.getElementById("Correo").value = uncliente.email;
        document.getElementById("Cedula_RUC").value = uncliente.cedula_RUC;
        document.getElementById("Telefono").value = uncliente.telefono;
        document.getElementById("Direccion").value = uncliente.direccion;
    })
    */
};

// ---------- LISTA PRODUCTOS (render en #Lista_prodcutos tal como tu versión original) ----------
var Lista_Productos = () => {
    $.get(API_PRODUCTOS, (listaproductos) => {
        let html = "";
        if (!listaproductos || listaproductos.length === 0) {
            html = `<tr><td colspan="4">No hay productos</td></tr>`;
        } else {
            $.each(listaproductos, (index, producto) => {
                const id = getProp(producto, "id", "Id") || "";
                const nombre = getProp(producto, "nombre", "Nombre") || "";
                const precio = parseFloat(getProp(producto, "precio", "Precio", "price") || 0).toFixed(2);

                html += `<tr>
                    <td>${escapeHtml(nombre)}</td>
                    <td>${escapeHtml(precio)}</td>
                    <td><input type='number' min="1" value="1" id="qty_${id}" style="width:80px"/></td>
                    <td>
                        <button type="button"
                            data-id="${id}"
                            data-nombre="${escapeHtml(nombre)}"
                            data-precio="${precio}"
                            onclick="cargarproducto(this)"
                            class="btn btn-sm btn-success">+</button>
                    </td>
                </tr>`;
            });
        }
        // **Nota**: en tu versión original usaste "#Lista_prodcutos" (con typo). Mantengo ese id para compatibilidad.
        $("#Lista_prodcutos").html(html);
    }).fail(() => {
        $("#Lista_prodcutos").html(`<tr><td colspan="4">Error cargando productos</td></tr>`);
    });
};

// ---------- CARGAR PRODUCTO (agregar al carrito / actualizar) ----------
var cargarproducto = (productoBtn) => {
    const idRaw = productoBtn.dataset.id;
    const id = parseInt(idRaw);
    const nombre = productoBtn.dataset.nombre || productoBtn.getAttribute("data-nombre") || "";
    const precio = parseFloat(productoBtn.dataset.precio || productopBtn.getAttribute("data-precio") || 0);

    // obtener cantidad del input
    const qtyElem = $el(`qty_${id}`);
    let cantidad = qtyElem ? parseInt(qtyElem.value) : 1;
    if (!cantidad || cantidad < 1) cantidad = 1;

    if (!id || isNaN(precio)) {
        alert("Producto inválido.");
        return;
    }

    // buscar en carrito
    const existente = carrito.find(x => x.id === id);
    if (existente) {
        existente.cantidad += cantidad;
        existente.subtotal = existente.cantidad * existente.precio;
    } else {
        carrito.push({
            id: id,
            nombre: nombre,
            precio: parseFloat(precio),
            cantidad: cantidad,
            subtotal: parseFloat(precio * cantidad)
        });
    }

    // reset input cantidad a 1
    if (qtyElem) qtyElem.value = 1;

    actualizarTablaCarrito();
};

// ---------- actualizarTablaCarrito: render carrito y totales ----------
function actualizarTablaCarrito() {
    const tbody = $el("productosBody");
    if (!tbody) {
        console.warn("No existe #productosBody en el DOM. Agrega la tabla de carrito.");
        return;
    }

    let html = "";
    if (carrito.length === 0) {
        html = `<tr><td colspan="5">No hay productos agregados.</td></tr>`;
    } else {
        carrito.forEach(p => {
            html += `<tr data-id="${p.id}">
                <td>${escapeHtml(p.nombre)}</td>
                <td>${p.precio.toFixed(2)}</td>
                <td><input type="number" min="1" value="${p.cantidad}" class="qty-cart form-control" data-id="${p.id}" style="width:90px"/></td>
                <td class="text-right">${(p.subtotal).toFixed(2)}</td>
                <td><button class="btn btn-sm btn-danger" onclick="quitarProducto(${p.id})">Eliminar</button></td>
            </tr>`;
        });
    }
    tbody.innerHTML = html;

    // bind change para inputs de cantidad (jQuery conveniente)
    $('.qty-cart').off('change').on('change', function () {
        const id = parseInt(this.dataset.id);
        let nueva = parseInt(this.value) || 1;
        if (nueva < 1) nueva = 1;
        actualizarCantidad(id, nueva);
    });

    calcularTotales();
}

function actualizarCantidad(id, nuevaCantidad) {
    const it = carrito.find(x => x.id === id);
    if (!it) return;
    it.cantidad = parseInt(nuevaCantidad);
    it.subtotal = it.precio * it.cantidad;
    actualizarTablaCarrito();
}

function quitarProducto(id) {
    carrito = carrito.filter(p => p.id !== id);
    actualizarTablaCarrito();
}

function calcularTotales() {
    const subtotal = carrito.reduce((acc, p) => acc + (p.precio * p.cantidad), 0);
    const iva = subtotal * IVA_RATE;
    const total = subtotal + iva;

    if ($el("Sub_total")) $el("Sub_total").textContent = subtotal.toFixed(2);
    if ($el("Iva")) $el("Iva").textContent = iva.toFixed(2);
    if ($el("Total")) $el("Total").textContent = total.toFixed(2);
}

// ---------- GENERAR VENTA (arma payload, opcional envío) ----------
function generarVenta() {
    if (carrito.length === 0) { alert("Agrega productos antes de generar la venta."); return; }

    const clienteid = $el("ClientesModelId") ? $el("ClientesModelId").value : null;
    const items = carrito.map(p => ({
        productoId: p.id,
        cantidad: p.cantidad,
        precio: p.precio,
        subtotal: p.subtotal
    }));

    const payload = {
        clienteId: clienteid ? parseInt(clienteid) : null,
        items: items,
        subtotal: parseFloat($el("Sub_total") ? $el("Sub_total").textContent : 0),
        iva: parseFloat($el("Iva") ? $el("Iva").textContent : 0),
        total: parseFloat($el("Total") ? $el("Total").textContent : 0),
        fecha: new Date().toISOString()
    };

    console.log("Venta payload:", payload);

    // Si tienes endpoint para guardar venta, descomenta y ajusta:
    /*
    fetch("/api/VentasApi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    }).then(r => {
        if (!r.ok) throw new Error("Error guardando venta");
        return r.json();
    }).then(resp => {
        alert("Venta registrada");
        carrito = [];
        actualizarTablaCarrito();
    }).catch(err => {
        console.error(err);
        alert("No se pudo registrar la venta");
    });
    */
}

// ---------- LISTAR CLIENTES (arreglada y robusta) ----------
async function listarClientes() {
    try {
        const res = await fetch(API_CLIENTES);
        console.log("GET /api/ClientesApi status:", res.status);

        if (!res.ok) {
            // tratar de leer texto y mostrar
            const text = await res.text();
            console.error("GET /api/ClientesApi error body:", text);
            alert("Error cargando clientes. Revisa consola. Status: " + res.status);
            return;
        }

        const data = await res.json(); // si ok, parseamos JSON
        let html = "";
        if (!data || data.length === 0) {
            html = `<tr><td colspan="7">No hay clientes</td></tr>`;
        } else {
            data.forEach(c => {
                // tolerancia camel/pascal
                const id = getProp(c, "id", "Id");
                const nombres = getProp(c, "nombres", "Nombres") || "";
                const email = getProp(c, "email", "Email") || "";
                const telefono = getProp(c, "telefono", "Telefono") || "";
                const cedula = getProp(c, "cedula_RUC", "Cedula_RUC") || "";
                const direccion = getProp(c, "direccion", "Direccion") || "";

                html += `<tr>
                    <td>${escapeHtml(id)}</td>
                    <td>${escapeHtml(nombres)}</td>
                    <td>${escapeHtml(email)}</td>
                    <td>${escapeHtml(telefono)}</td>
                    <td>${escapeHtml(cedula)}</td>
                    <td>${escapeHtml(direccion)}</td>
                    <td>
                        <button class="btn btn-sm btn-primary" onclick="editarCliente(${id})">Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarCliente(${id})">Eliminar</button>
                    </td>
                </tr>`;
            });
        }
        if ($el("clientesBody")) $el("clientesBody").innerHTML = html;
    } catch (err) {
        console.error("Fetch error listarClientes:", err);
        alert("Error cargando clientes. Revisa consola.");
    }
}

// ---------- EDITAR / GUARDAR / ELIMINAR CLIENTES (modal) ----------
function abrirModalNuevo() {
    limpiarFormulario();
    setModalMode("create");
    $('#clienteModal').modal('show');
}

async function editarCliente(id) {
    try {
        const res = await fetch(`${API_CLIENTES}/${id}`);
        if (!res.ok) throw new Error("Cliente no encontrado");
        const datos = await res.json();

        // llenar form (compatibilidad ids)
        if ($el("ClienteId")) $el("ClienteId").value = getProp(datos, "id", "Id") || "";
        if ($el("Nombres")) $el("Nombres").value = getProp(datos, "nombres", "Nombres") || "";
        if ($el("Email")) $el("Email").value = getProp(datos, "email", "Email") || "";
        if ($el("Correo")) $el("Correo").value = getProp(datos, "email", "Email") || "";
        if ($el("Telefono")) $el("Telefono").value = getProp(datos, "telefono", "Telefono") || "";
        if ($el("Direccion")) $el("Direccion").value = getProp(datos, "direccion", "Direccion") || "";
        if ($el("Cedula_RUC")) $el("Cedula_RUC").value = getProp(datos, "cedula_RUC", "Cedula_RUC") || "";
        if ($el("isDelete")) $el("isDelete").checked = !!getProp(datos, "isDelete", "IsDelete");

        setModalMode("edit");
        $('#clienteModal').modal('show');
    } catch (err) {
        console.error("editarCliente error:", err);
        alert("Error al cargar cliente para editar.");
    }
}

function setModalMode(mode) {
    const title = $el("clienteModalTitle");
    const btn = $el("btnGuardarCliente");
    if (btn) btn.dataset.mode = mode;
    if (title) title.textContent = mode === "create" ? "Nuevo cliente" : "Editar cliente";
}

function limpiarFormulario() {
    if ($el("ClienteId")) $el("ClienteId").value = "";
    if ($el("Nombres")) $el("Nombres").value = "";
    if ($el("Email")) $el("Email").value = "";
    if ($el("Correo")) $el("Correo").value = "";
    if ($el("Telefono")) $el("Telefono").value = "";
    if ($el("Direccion")) $el("Direccion").value = "";
    if ($el("Cedula_RUC")) $el("Cedula_RUC").value = "";
    if ($el("isDelete")) $el("isDelete").checked = false;
}

async function guardarCliente() {
    const btn = $el("btnGuardarCliente");
    const mode = btn ? btn.dataset.mode || "create" : "create";

    const cliente = {
        Id: parseInt($el("ClienteId") ? $el("ClienteId").value : 0) || 0,
        Nombres: $el("Nombres") ? $el("Nombres").value : ($el("Nombres") ? $el("Nombres").value : ""),
        Email: $el("Email") ? $el("Email").value : ($el("Correo") ? $el("Correo").value : ""),
        Telefono: $el("Telefono") ? $el("Telefono").value : "",
        Direccion: $el("Direccion") ? $el("Direccion").value : "",
        Cedula_RUC: $el("Cedula_RUC") ? $el("Cedula_RUC").value : "",
        isDelete: $el("isDelete") ? $el("isDelete").checked : false
    };

    try {
        const headers = { "Content-Type": "application/json" };
        // si usas antiforgery: añadir token en meta y enviarlo aquí
        const tokenMeta = document.querySelector('meta[name="csrf-token"]');
        if (tokenMeta) headers["RequestVerificationToken"] = tokenMeta.getAttribute("content");

        let res;
        if (mode === "create") {
            res = await fetch(API_CLIENTES, { method: "POST", headers, body: JSON.stringify(cliente) });
            if (!res.ok) throw new Error("Error creando cliente. Status: " + res.status);
        } else {
            res = await fetch(`${API_CLIENTES}/${cliente.Id}`, { method: "PUT", headers, body: JSON.stringify(cliente) });
            if (!res.ok) throw new Error("Error actualizando cliente. Status: " + res.status);
        }

        $('#clienteModal').modal('hide');
        limpiarFormulario();
        listarClientes();
    } catch (err) {
        console.error("guardarCliente error:", err);
        alert("Error guardando cliente. Revisa consola.");
    }
}

async function eliminarCliente(id) {
    if (!confirm("¿Eliminar este cliente?")) return;
    try {
        const headers = {};
        const tokenMeta = document.querySelector('meta[name="csrf-token"]');
        if (tokenMeta) headers["RequestVerificationToken"] = tokenMeta.getAttribute("content");

        const res = await fetch(`${API_CLIENTES}/${id}`, { method: "DELETE", headers });
        if (!res.ok) throw new Error("Error eliminando cliente. Status: " + res.status);
        listarClientes();
    } catch (err) {
        console.error("eliminarCliente error:", err);
        alert("No se pudo eliminar el cliente.");
    }
}

// ---------- inicialización ----------
document.addEventListener("DOMContentLoaded", () => {
    // cargar listado inicial
    listarClientes();

    // cargar productos si existen vistas de facturación
    if ($el("Lista_prodcutos") || $el("Lista_productos")) Lista_Productos();

    // bind botones
    const btnNuevo = $el("btnNuevoCliente");
    if (btnNuevo) btnNuevo.addEventListener("click", abrirModalNuevo);

    const btnGuardar = $el("btnGuardarCliente");
    if (btnGuardar) btnGuardar.addEventListener("click", guardarCliente);

    const btnGenerarVenta = $el("btnGenerarVenta");
    if (btnGenerarVenta) btnGenerarVenta.addEventListener("click", generarVenta);

    const btnCargarCliente = $el("btnCargarCliente");
    if (btnCargarCliente) btnCargarCliente.addEventListener("click", unCliente);
});
