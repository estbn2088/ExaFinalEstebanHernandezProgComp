import React, { useState } from 'react'
import AccesoUsuario from './AccesoUsuario.jsx';
import FormularioPedido from './FormularioPedido.jsx';
import SubidaArchivo from './SubidaArchivo.jsx';
import firebase, {
  baseDatos,
  configuracionFirebaseCompleta,
  autenticacion,
  almacenamiento,
} from './firebase.js';

const productosIniciales = [
  { id: 1, nombre: 'Mouse', precio: 5990 },
  { id: 2, nombre: 'Teclado', precio: 8990 },
  { id: 3, nombre: 'Monitor', precio: 89990 },
];

function Producto({ producto, onAgregar }) {
  return (
    <li className="list-group-item d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
      <div>
        <h3 className="h5 mb-1">{producto.nombre}</h3>
        <p className="mb-0">Precio: ${producto.precio}</p>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => onAgregar(producto)}
      >
        Agregar al carrito
      </button>
    </li>
  );
}

function ListaProductos({ productos, onAgregar }) {
  return (
    <section className="card mt-4">
      <div className="card-header bg-primary text-white">
        <h2 className="card-title h4 mb-0">Productos</h2>
      </div>
      <ul className="list-group list-group-flush">
        {productos.map((producto) => (
          <Producto
            key={producto.id}
            producto={producto}
            onAgregar={onAgregar}
          />
        ))}
      </ul>
    </section>
  );
}

function Carrito({ productos, onEliminar }) {
  const total = productos.reduce(
    (suma, producto) => suma + producto.precio * producto.cantidad,
    0
  );

  return (
    <section className="card mt-4">
      <div className="card-body">
        <h2 className="card-title h4">Carrito</h2>
      {productos.length === 0 ? (
        <p className="mb-0">El carrito está vacío</p>
      ) : (
        <React.Fragment>
          <ul className="list-group list-group-flush">
            {productos.map((producto) => (
              <li
                className="list-group-item d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2"
                key={producto.id}
              >
                <span>
                  {producto.nombre} — {producto.cantidad} unidad(es) — Subtotal: $
                  {producto.precio * producto.cantidad}
                </span>
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => onEliminar(producto.id)}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
          <p className="fw-bold mt-3 mb-0">Total del carrito: ${total}</p>
        </React.Fragment>
      )}
      </div>
    </section>
  );
}

class AplicacionTienda extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      productos: productosIniciales,
      carrito: [],
      mostrarFormularioPedido: false,
      error: '',
      mensaje: '',
      usuario: null,
      cargandoAutenticacion: true,
      errorAutenticacion: '',
    };

    this.desuscribirAutenticacion = null;
    this.agregarAlCarrito = this.agregarAlCarrito.bind(this);
    this.eliminarDelCarrito = this.eliminarDelCarrito.bind(this);
    this.guardarPedido = this.guardarPedido.bind(this);
    this.registrarUsuario = this.registrarUsuario.bind(this);
    this.iniciarSesion = this.iniciarSesion.bind(this);
    this.cerrarSesion = this.cerrarSesion.bind(this);
  }

  componentDidMount() {
    if (!autenticacion) {
      this.setState({ cargandoAutenticacion: false });
      return;
    }

    this.desuscribirAutenticacion = autenticacion.onAuthStateChanged(
      (usuario) => {
        this.setState({
          usuario,
          cargandoAutenticacion: false,
          errorAutenticacion: '',
          mostrarFormularioPedido: Boolean(usuario) &&
            this.state.mostrarFormularioPedido,
        });
      }
    );
  }

  componentWillUnmount() {
    if (this.desuscribirAutenticacion) {
      this.desuscribirAutenticacion();
    }
  }

  obtenerMensajeAutenticacion(codigoError) {
    const mensajes = {
      'auth/email-already-in-use': 'Ya existe una cuenta con ese correo.',
      'auth/invalid-email': 'El correo electrónico no es válido.',
      'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.',
      'auth/operation-not-allowed':
        'Activa el acceso con correo y contraseña.',
      'auth/invalid-credential': 'El correo o la contraseña son incorrectos.',
      'auth/user-not-found': 'No existe una cuenta con ese correo.',
      'auth/wrong-password': 'El correo o la contraseña son incorrectos.',
    };

    return mensajes[codigoError] || 'No se pudo completar la autenticación.';
  }

  async registrarUsuario(credenciales) {
    if (!autenticacion) {
      this.setState({
        errorAutenticacion: 'Error autenticar usuarios.',
      });
      return;
    }

    try {
      await autenticacion.createUserWithEmailAndPassword(
        credenciales.correo,
        credenciales.contrasena
      );
      this.setState({ errorAutenticacion: '' });
    } catch (error) {
      this.setState({
        errorAutenticacion: this.obtenerMensajeAutenticacion(error.code),
      });
    }
  }

  async iniciarSesion(credenciales) {
    if (!autenticacion) {
      this.setState({
        errorAutenticacion: 'Error autenticar usuarios.',
      });
      return;
    }

    try {
      await autenticacion.signInWithEmailAndPassword(
        credenciales.correo,
        credenciales.contrasena
      );
      this.setState({ errorAutenticacion: '' });
    } catch (error) {
      this.setState({
        errorAutenticacion: this.obtenerMensajeAutenticacion(error.code),
      });
    }
  }

  async cerrarSesion() {
    try {
      await autenticacion.signOut();
      this.setState({ mostrarFormularioPedido: false });
    } catch (error) {
      this.setState({
        errorAutenticacion: 'No se pudo cerrar la sesión.',
      });
    }
  }

  agregarAlCarrito(productoSeleccionado) {
    const productoExistente = this.state.carrito.find(
      (producto) => producto.id === productoSeleccionado.id
    );

    if (productoExistente) {
      const carritoActualizado = this.state.carrito.map((producto) =>
        producto.id === productoSeleccionado.id
          ? { ...producto, cantidad: producto.cantidad + 1 }
          : producto
      );

      this.setState({ carrito: carritoActualizado });
    } else {
      this.setState({
        carrito: [
          ...this.state.carrito,
          { ...productoSeleccionado, cantidad: 1 },
        ],
      });
    }
  }

  eliminarDelCarrito(productoId) {
    const carritoActualizado = this.state.carrito.filter(
      (producto) => producto.id !== productoId
    );

    this.setState({
      carrito: carritoActualizado,
      mostrarFormularioPedido:
        carritoActualizado.length > 0 && this.state.mostrarFormularioPedido,
    });
  }

  async guardarPedido(datosCliente) {
    this.setState({ error: '', mensaje: '' });

    if (!configuracionFirebaseCompleta || !baseDatos) {
      this.setState({
        error: 'Falta completar la configuración de Firebase',
      });
      return;
    }

    if (!this.state.usuario) {
      this.setState({
        error: 'Inicia sesión antes de guardar el pedido.',
      });
      return;
    }

    const total = this.state.carrito.reduce(
      (suma, producto) => suma + producto.precio * producto.cantidad,
      0
    );

    try {
      await baseDatos.collection('ordenes').add({
        nombre: datosCliente.nombre,
        correo: this.state.usuario.email,
        idUsuario: this.state.usuario.uid,
        productos: this.state.carrito,
        total,
        fecha: firebase.firestore.FieldValue.serverTimestamp(),
      });

      this.setState({
        carrito: [],
        mostrarFormularioPedido: false,
        mensaje: 'El pedido se guardó correctamente',
      });
    } catch (error) {
      this.setState({
        error: 'No se pudo guardar el pedido.',
      });
    }
  }

  render() {
    return (
      <main className="container py-4">
        <h1 className="text-center mb-4">Tienda de productos</h1>

        {this.state.cargandoAutenticacion ? (
          <p>Comprobando la sesión...</p>
        ) : this.state.usuario ? (
          <section className="card mb-4">
            <div className="card-body d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2">
              <p className="mb-0">
                Sesión iniciada como {this.state.usuario.email}
              </p>
              <button
                className="btn btn-outline-secondary"
                type="button"
                onClick={this.cerrarSesion}
              >
                Cerrar sesión
              </button>
            </div>
          </section>
        ) : (
          <AccesoUsuario
            error={this.state.errorAutenticacion}
            alRegistrar={this.registrarUsuario}
            alIniciarSesion={this.iniciarSesion}
          />
        )}

        {this.state.usuario && (
          <SubidaArchivo
            usuario={this.state.usuario}
            almacenamiento={almacenamiento}
          />
        )}

        <ListaProductos
          productos={this.state.productos}
          onAgregar={this.agregarAlCarrito}
        />
        <Carrito
          productos={this.state.carrito}
          onEliminar={this.eliminarDelCarrito}
        />

        {this.state.carrito.length > 0 && !this.state.usuario && (
          <p className="alert alert-warning mt-4">
            Inicia sesión para continuar con el pedido.
          </p>
        )}

        {this.state.carrito.length > 0 && this.state.usuario && (
          <button
            type="button"
            className="btn btn-success mt-4"
            onClick={() =>
              this.setState({
                mostrarFormularioPedido: !this.state.mostrarFormularioPedido,
                error: '',
                mensaje: '',
              })
            }
          >
            {this.state.mostrarFormularioPedido
              ? 'Cancelar pedido'
              : 'Finalizar compra'}
          </button>
        )}

        {this.state.mostrarFormularioPedido && (
          <FormularioPedido
            correo={this.state.usuario.email}
            alGuardar={this.guardarPedido}
          />
        )}

        {this.state.error && (
          <p className="alert alert-danger mt-3" role="alert">
            {this.state.error}
          </p>
        )}
        {this.state.mensaje && (
          <p className="alert alert-success mt-3">{this.state.mensaje}</p>
        )}
      </main>
    );
  }
}

export default AplicacionTienda;
