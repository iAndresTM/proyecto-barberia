let paso = 1;
const pasoInicial = 1;
const pasoFinal = 3;

const cita = {
    id: '',
    nombre: '',
    fecha: '',
    hora: '',
    servicios: []
}

document.addEventListener('DOMContentLoaded', function(){
    iniciarApp();
});

function iniciarApp(){
    mostrarSeccion();
    tabs(); //cambia seccion
    botonesPaginador();
    paginaSiguiente();
    paginaAnterior();
    consultarAPI();
    idCliente();
    nombreCliente();
    seleccionarFecha();
    seleccionarHora();

    mostrarResumen();
}

function mostrarSeccion(){

    const seccionAnterior = document.querySelector('.mostrar');

    if(seccionAnterior){
        seccionAnterior.classList.remove('mostrar')
    }

    const pasoSelector = `#paso-${paso}`
    const seccion = document.querySelector(pasoSelector)

    seccion.classList.add('mostrar')

    const tabAnterior = document.querySelector('.actual')
    if(tabAnterior){
        tabAnterior.classList.remove('actual')
    }

    const tab = document.querySelector(`[data-paso="${paso}"]`)
    tab.classList.add('actual')
}


function tabs(){
    const botones = document.querySelectorAll('.tabs button');
    botones.forEach(boton => {
        boton.addEventListener('click', function(e) {
           paso = parseInt(e.target.dataset.paso)
           mostrarSeccion();
           botonesPaginador();
        });
    })
}

function botonesPaginador(){
    const paginaAnterior = document.querySelector('#anterior')
    const paginaSiguiente = document.querySelector('#siguiente')

    if(paso === 1){
        paginaAnterior.classList.add('ocultar')
        paginaSiguiente.classList.remove('ocultar')
    }else if(paso === 3){
        paginaAnterior.classList.remove('ocultar')
        paginaSiguiente.classList.add('ocultar')

        mostrarResumen();
    }else if(paso === 2){
        paginaAnterior.classList.remove('ocultar')
        paginaSiguiente.classList.remove('ocultar')
    }

    mostrarSeccion();
}

function paginaAnterior(){
    const paginaAnterior = document.querySelector('#anterior');
    paginaAnterior.addEventListener('click', function(){
        if(paso <= pasoInicial) return;
        paso--;
        botonesPaginador();
    })
}

function paginaSiguiente(){
    const paginaSiguiente = document.querySelector('#siguiente');
    paginaSiguiente.addEventListener('click', function(){
        if(paso >= pasoFinal) return;
        paso++;
        botonesPaginador();
    })
}

async function consultarAPI(){
    try {
        const url = 'http://localhost:3000/api/servicios';
        const resultado = await fetch(url);
        const servicios = await resultado.json();
        mostrarServicios(servicios);
    } catch (error) {
        console.log(error)
    }
}

function mostrarServicios(servicios){
    servicios.forEach(servicio => {
        const {id, nombre, precio } = servicio;

        const nombreServicio = document.createElement('P');
        nombreServicio.classList.add('nombre-servicio');
        nombreServicio.textContent = nombre;

        const precioServicio = document.createElement('P');
        precioServicio.classList.add('precio-servicio');
        precioServicio.textContent = `$ ${precio}`;

        const servicioDiv = document.createElement('DIV');
        servicioDiv.classList.add('servicio');
        servicioDiv.dataset.idServicio = id;
        servicioDiv.onclick = function(){
            seleccionarServicio(servicio);
        }

        servicioDiv.appendChild(nombreServicio);
        servicioDiv.appendChild(precioServicio);

        document.querySelector('#servicios').appendChild(servicioDiv);
    })
}

function seleccionarServicio(servicio){

    const { id } = servicio;
    const { servicios } = cita;

    const divServicio = document.querySelector(`[data-id-servicio="${id}"]`);
    
    if( servicios.some(agregado => agregado.id === id) ){
        cita.servicios = servicios.filter(agregado => agregado.id !== id)
        divServicio.classList.remove('seleccionado')
    }else{
        cita.servicios = [...servicios, servicio];
        divServicio.classList.add('seleccionado');
    }
}

function idCliente(){
    cita.id = document.querySelector('#id').value;
}

function nombreCliente(){
    cita.nombre = document.querySelector('#nombre').value;
}

function seleccionarFecha(){
    const inputFecha = document.querySelector('#fecha');
    inputFecha.addEventListener('input', function(e){
        const dia = new Date(e.target.value).getUTCDay();
        if([6, 0].includes(dia)){
            e.target.value = '';
            mostrarAlerta('Sabados y domingos no disponibles', 'error', '.formulario');
        }else{
            cita.fecha = e.target.value;
        }
    })
}

function seleccionarHora(){
    const inputHora = document.querySelector('#hora');
    inputHora.addEventListener('input', function(e){
        console.log();

        const horaCita = e.target.value;
        const hora = horaCita.split(":")[0]
        
        if(hora < 10 || hora > 18 ){
            e.target.value = "";    
            mostrarAlerta("Horas no validas", "error", '.formulario')
        }else{
            cita.hora = e.target.value;
            
        }
    })
}

function mostrarResumen(){
    const resumen = document.querySelector('.contenido-resumen');

    while(resumen.firstChild){
        resumen.removeChild(resumen.firstChild);
    }


    if(Object.values(cita).includes('') || cita.servicios.length === 0){
        mostrarAlerta('Falta elegir el servicio, fecha u hora', 'error', '.contenido-resumen', false)
        return;
    }

    const {nombre, fecha, hora, servicios} = cita;

    const nombreCliente = document.createElement('P');
    nombreCliente.innerHTML = `<span>Nombre: </span>${nombre}`;

    //Formatear la fecha en español
    const fechaObj = new Date(fecha);
    const month = fechaObj.getMonth();  //mes 
    const day = fechaObj.getDate() + 2;  //get day remotoma el dia de la semana, get date el dia del mes 
    const year = fechaObj.getFullYear();
    
    const fechaUTC = new Date(Date.UTC(year, month, day));

    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'}
    const fechaFormateada = fechaUTC.toLocaleDateString('es-CO', opciones);
    console.log(fechaFormateada)
    
    const fechaCita = document.createElement('P');
    fechaCita.innerHTML = `<span>Fecha: </span>${fechaFormateada}`;

    const horaCita = document.createElement('P');
    horaCita.innerHTML = `<span>Hora: </span>${hora}`;

    const botonReservar = document.createElement('BUTTON');
    botonReservar.classList.add('boton');
    botonReservar.textContent = 'Reservar cita';
    botonReservar.onclick = reservarCita

    async function reservarCita(){
        const { nombre, fecha, hora, servicios, id} = cita;

        const idServicios = servicios.map(servicio => servicio.id)


        const datos = new FormData();
        datos.append('fecha', fecha)
        datos.append('hora', hora)
        datos.append('usuarioId', id)
        datos.append('servicios', idServicios)

        // console.log([...datos]);

        try {
            const url = 'http://localhost:3000/api/citas';

            const respuesta = await fetch(url, {
                method: 'POST',
                body: datos
            })

            const resultado = await respuesta.json();  
            if(resultado.resultado){
                Swal.fire({
                    icon: "success",
                    title: "Cita creada",
                    text: "Tu cita fue creada con exito",
                    button: 'OK'
                }).then(()=>{
                    setTimeout(()=>{
                        window.location.reload();
                    }, 3000);    
                });
            }
        } catch (error) {
            Swal.fire({
            icon: "error",
            title: "Error",
            text: "Tu cita no se ha podido crear, intentelo de nuevo",
            });
        }
        // console.log([...datos]);
    }

    const headingServicios = document.createElement('H3');
    headingServicios.textContent = 'Resumen de servicios';

    resumen.appendChild(headingServicios);

    let total = 0;
    servicios.forEach(servicio => {
        const {id, precio, nombre} = servicio;
        const contenedorServicio = document.createElement('DIV');
        contenedorServicio.classList.add('contenedor-servicio');

        const textoServicio = document.createElement('P');
        textoServicio.textContent = nombre;

        const precioServicio = document.createElement('P');
        precioServicio.innerHTML = `<span>Precio: </span>$${precio}`;

        contenedorServicio.appendChild(textoServicio);
        contenedorServicio.appendChild(precioServicio);

        resumen.appendChild(contenedorServicio);

        total += parseInt(precio);

    });

    const totalHTML = document.createElement('P');
    totalHTML.innerHTML = `<span>Total a pagar: </span>$${total}`;

    const headingCitaResumen = document.createElement('H3');
    headingCitaResumen.textContent = 'Resumen de la cita';

    resumen.appendChild(headingCitaResumen) 
    resumen.appendChild(nombreCliente);
    resumen.appendChild(fechaCita);
    resumen.appendChild(horaCita);
    resumen.appendChild(totalHTML);
    resumen.appendChild(botonReservar);

}

function mostrarAlerta(mensaje, tipo, elemento, desaparece = true){
    const alertaPrevia = document.querySelector('.alerta');
    if(alertaPrevia){
        alertaPrevia.remove();
    }

    const alerta = document.createElement('DIV');
    alerta.textContent = mensaje;
    alerta.classList.add('alerta');
    alerta.classList.add(tipo);

    const referencia = document.querySelector(elemento);
    referencia.appendChild(alerta);

    if(desaparece){
        setTimeout(()=>{
            alerta.remove();
        }, 3000);
    }
}



