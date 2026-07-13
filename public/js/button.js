let clientes = [
 {nombre:"Ana", deuda:0, pago:false},
 {nombre:"Vicky", deuda:0, pago:false},
 {nombre:"Mati", deuda:0, pago:false}
]

let agregar = document.getElementById("agregar");
let button = document.getElementById("buttonn");
let lista = document.getElementById("lista");
let montoTotal = document.getElementById("montoTotal");
let calcular = document.getElementById("calcular");
let resultado = document.getElementById("Resultado");

// AGREGAR CLIENTE
agregar.addEventListener("click", function() {
    let nuevo = document.getElementById("newClient").value;

   if (nuevo !== "") {

    clientes.push({
        nombre: nuevo,
        deuda: 0,
        pago: false
    });

    document.getElementById("newClient").value = "";
}
});

// MOSTRAR LISTA
let listaVisible = false;

button.addEventListener("click", function() {
    
    if (listaVisible === false) {
        mostrarLista();
        button.innerHTML = "Ocultar lista";
        listaVisible = true;

    } else {

        lista.style.display = "none";
        button.innerHTML = "Mostrar lista";
        listaVisible = false;

    }

    
});

// FUNCIÓN PARA DIBUJAR LISTA + BOTONES X
function mostrarLista() {
    
     lista.style.display = "block";
    lista.innerHTML = "";

    for (let i = 0; i < clientes.length; i++) {
        lista.innerHTML += `
            <li>
                ${clientes[i].nombre} - ${ "Debe: "+clientes[i].deuda} - ${clientes[i].pago ? "Pagó" : "No pagó"}
                <button class="borrarCliente" data-index="${i}">X</button>
            </li>
        `;
    }

    // Agregar borrar a los botones  X
    let botonesBorrar = document.querySelectorAll(".borrarCliente");

    botonesBorrar.forEach(function(boton) {
        boton.addEventListener("click", function() {
            let i = boton.getAttribute("data-index");

            let confirmar = confirm("¿Seguro que querés borrar este cliente?");
            if (confirmar) {
                clientes.splice(i, 1); 
                mostrarLista();
            }
        });
    });
}
// Accion de dividir gastos 
calcular.addEventListener("click", function() {

    let monto = document.getElementById("montoTotal").value;

    let division = monto / clientes.length;

    for (let i = 0; i < clientes.length; i++) {
        clientes[i].deuda = division;
    }

    resultado.innerHTML =
    "Total: $" + monto + " | Cada uno paga $" + division;

    mostrarLista();

});