const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();

const PORT = 5055;
const FILE_PATH = path.resolve('./data.json');
const PRODUCT_FILE_PATH = path.resolve('./producto.json');


// Middleware para recibir JSON
app.use(express.json());

// ===============================
// LEER DATOS
// ===============================
async function leerDatos() {

    try {

        const data = await fs.readFile(FILE_PATH, 'utf8');

        return JSON.parse(data);

    } catch (error) {

        return [];

    }

}

// ===============================
// LEER PRODUCTOS
// ===============================
async function leerProductos() {

    try {
        const data = await fs.readFile(PRODUCT_FILE_PATH, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// ===============================
// GUARDAR DATOS
// ===============================
async function guardarDatos(datos) {
    await fs.writeFile(FILE_PATH, JSON.stringify(datos, null, 2), 'utf8' );
}

// ===============================
// GUARDAR PRODUCTOS
// ===============================
async function guardarProductos(productos) {
    await fs.writeFile(PRODUCT_FILE_PATH, JSON.stringify(productos, null, 2), 'utf8');
}

// ===============================
// CONSULTAR TODOS LOS USUARIOS
// GET
// ===============================
app.get('/usuarios', async (req, res) => {const usuarios = await leerDatos(); res.json(usuarios);});


// ===============================
// CONSULTAR USUARIO POR ID
// GET
// ===============================
app.get('/usuarios/:id', async (req, res) => {const usuarios = await leerDatos(); const usuario = usuarios.find(u => u.id === Number(req.params.id));


    if (!usuario) {
        return res.status(404).json({mensaje: "Usuario no encontrado"});
    }
    res.json(usuario);
});
// ===============================
// BUSCAR CLIENTE POR NOMBRE
// GET
// ===============================
app.get('/cliente/nombre/:nombre', async (req, res) => {
    try {
        const clientes = await leerDatos();
        const nombreBuscar =
            req.params.nombre.toLowerCase();
        const resultado = clientes.filter(cliente => cliente.nombre && cliente.nombre.toLowerCase().startsWith(nombreBuscar));
        if (resultado.length === 0) { return res.status(404).json({mensaje: "No se encontraron clientes"});}
        res.json(resultado);
    } catch(error) {
        res.status(500).json({
            error: error.message
       });
    }
});
// ===============================
// BUSCAR CLIENTE POR TELEFONO
// GET
// ===============================
app.get('/cliente/telefono/:telefono', async (req, res) => {
    try {
        const clientes = await leerDatos();
        const telefonoBuscar = req.params.telefono;
        const resultado = clientes.filter(cliente => String(cliente.telefono).startsWith(telefonoBuscar));

        if(resultado.length === 0){
            return res.status(404).json({
                mensaje: "No se encontraron teléfonos"
            });
        }
        res.json(resultado);
    } catch(error){
        res.status(500).json({
            error:error.message
        });
    }
});



// ===============================
// BUSCAR CLIENTE POR CORREO
// GET
// ===============================
app.get('/cliente/correo/:correo', async (req,res)=>{


    try{


        const clientes = await leerDatos();


        const correoBuscar =
            req.params.correo.toLowerCase();



        const resultado = clientes.filter(cliente =>


            cliente.correo &&

            cliente.correo
            .toLowerCase()
            .startsWith(correoBuscar)


        );



        if(resultado.length === 0){


            return res.status(404).json({

                mensaje:"No se encontraron correos"

            });


        }



        res.json(resultado);



    }catch(error){


        res.status(500).json({

            error:error.message

        });


    }


});



// ===============================
// CREAR USUARIO
// POST
// ===============================
app.post('/usuarios', async (req,res)=>{


    const { nombre, telefono, direccion, correo, contraseña} = req.body;
    if(!nombre || !telefono || !direccion || !correo || !contraseña){
        return res.status(400).json({
            mensaje:"Todos los campos son obligatorios"
        });
    }
    const usuarios = await leerDatos();
    const nuevoId = usuarios.length > 0 ? Math.max(...usuarios.map(u=>u.id)) + 1  : 1;
    const nuevoUsuario = { id:nuevoId, nombre, telefono, direccion, correo, contraseña};
    usuarios.push(nuevoUsuario);
    await guardarDatos(usuarios);
    res.status(201).json({
        mensaje:"Usuario creado correctamente",
        usuario:nuevoUsuario
    });
});


// ===============================
// ACTUALIZAR USUARIO COMPLETO
// PUT
// ===============================
app.put('/usuarios/:id', async (req, res) => {
    const id = Number(req.params.id);
    const {nombre, telefono, direccion, correo, contraseña} = req.body;

    if (!nombre || !telefono || !direccion || !correo || !contraseña) {
       return res.status(400).json({
            mensaje: "Todos los campos son obligatorios"
        });
    }
    const usuarios = await leerDatos();
    const indice = usuarios.findIndex(
        u => u.id === id
    );
    if (indice === -1) {
        return res.status(404).json({
            mensaje:"Usuario no encontrado"
        });
    }


    usuarios[indice] = {
        id,
        nombre,
        telefono,
        direccion,
        correo,
        contraseña
    };
    await guardarDatos(usuarios);
    res.json({
        mensaje:"Usuario actualizado correctamente",
        usuario:usuarios[indice]
    });
});




// ===============================
// ACTUALIZAR USUARIO PARCIAL
// PATCH
// ===============================
app.patch('/usuarios/:id', async (req,res)=>{


    const id = Number(req.params.id);



    const usuarios = await leerDatos();



    const indice = usuarios.findIndex(

        u => u.id === id

    );




    if(indice === -1){


        return res.status(404).json({

            mensaje:"Usuario no encontrado"

        });


    }





    const {

        nombre,

        telefono,

        direccion,

        correo,

        contraseña


    } = req.body;





    if(nombre)

        usuarios[indice].nombre = nombre;



    if(telefono)

        usuarios[indice].telefono = telefono;



    if(direccion)

        usuarios[indice].direccion = direccion;



    if(correo)

        usuarios[indice].correo = correo;



    if(contraseña)

        usuarios[indice].contraseña = contraseña;





    await guardarDatos(usuarios);




    res.json({

        mensaje:"Usuario actualizado parcialmente",

        usuario:usuarios[indice]

    });



});





// ===============================
// ELIMINAR USUARIO
// DELETE
// ===============================
app.delete('/usuarios/:id', async(req,res)=>{


    const id = Number(req.params.id);



    const usuarios = await leerDatos();




    const indice = usuarios.findIndex(

        u => u.id === id

    );




    if(indice === -1){


        return res.status(404).json({

            mensaje:"Usuario no encontrado"

        });


    }




    const usuarioEliminado = usuarios.splice(indice,1);




    await guardarDatos(usuarios);




    res.json({

        mensaje:"Usuario eliminado correctamente",

        usuario:usuarioEliminado[0]

    });



});
//------------------------------------------------------------------------------------------------------------------------------

 //                                        productos

//----------------------------------------------------------------------------------------------------------------------------------
app.post('/productos', async (req,res)=>{


    const {
        descripcion,
        valorunitario,
        estado

    } = req.body;



    if(!descripcion || !valorunitario || !estado){


        return res.status(400).json({

            mensaje:"Todos los campos son obligatorios"

        });


    }



    const productos = await leerProductos();



    const nuevoId = productos.length > 0

        ? Math.max(...productos.map(p=>p.id)) + 1

        : 1;



    const nuevoProducto = {


        id:nuevoId,

        descripcion,

        valorunitario,

        estado


    };

    productos.push(nuevoProducto);

    await guardarProductos(productos);
    res.status(201).json({

        mensaje:"Producto guardado correctamente",

        producto:nuevoProducto

    });
});

// ===============================
// consultar todos los productos
// ===============================

app.get('/productos', async(req,res)=>{


    const productos = await leerProductos();


    res.json(productos);


});

// ===============================
// consultar por id productos
// ===============================
app.get('/productos/:id', async(req,res)=>{

    const productos = await leerProductos();

    const producto = productos.find(

        p => p.id === Number(req.params.id)

    );

    if(!producto){


        return res.status(404).json({

            mensaje:"Producto no encontrado"

        });

    }
    res.json(producto);

});

// ===============================
// editar los productos
// ===============================
app.put('/productos/:id', async(req,res)=>{

    const id = Number(req.params.id);

    const { descripcion, valorunitario, estado } = req.body;

    const productos = await leerProductos();


    const indice = productos.findIndex(

        p=>p.id === id

    );

    if(indice === -1){


        return res.status(404).json({

            mensaje:"Producto no encontrado"

        });


    }

    productos[indice] = {

        id,

        descripcion,

        valorunitario,

        estado

    };




    await guardarProductos(productos);


    res.json({

        mensaje:"Producto actualizado correctamente",

        producto:productos[indice]

    });



});



app.delete('/productos/:id', async(req,res)=>{


    const id = Number(req.params.id);



    const productos = await leerProductos();



    const indice = productos.findIndex(

        p=>p.id === id

    );




    if(indice === -1){


        return res.status(404).json({

            mensaje:"Producto no encontrado"

        });


    }




    const eliminado = productos.splice(indice,1);



    await guardarProductos(productos);



    res.json({

        mensaje:"Producto eliminado correctamente",

        producto: eliminado[0]

    });



});
// ===============================
// INICIAR SERVIDOR
// ===============================
app.listen(PORT,()=>{


    console.log(
        `Servidor ejecutándose en http://localhost:${PORT}`
    );


});