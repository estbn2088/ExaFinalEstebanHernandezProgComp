import React from 'react';
import SimpleReactValidator from 'simple-react-validator';

class FormularioPedido extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      nombre: '',
      validacion: false,
    };

    this.validador = new SimpleReactValidator({
      messages: {
        required: 'Este campo es obligatorio.',
      },
    });
    this.manejarCambio = this.manejarCambio.bind(this);
    this.manejarEnvio = this.manejarEnvio.bind(this);
  }

  manejarCambio(evento) {
    this.setState({ [evento.target.name]: evento.target.value });
  }

  manejarEnvio(evento) {
    evento.preventDefault();

    if (this.validador.allValid()) {
      this.props.alGuardar({
        nombre: this.state.nombre,
      });
    } else {
      this.validador.showMessages();
      this.setState({ validacion: true });
    }
  }

  render() {
    return (
      <form className="card card-body mt-4 text-dark" onSubmit={this.manejarEnvio}>
        <h2 className="card-title h4">Datos para finalizar la compra</h2>
        <p className='text-start'>Correo: {this.props.correo}</p>

        <div className="mb-3">
          <label className="form-label d-block text-start" htmlFor="nombre">Nombre:</label>
          <input
            className="form-control"
            id="nombre"
            type="text"
            name="nombre"
            value={this.state.nombre}
            onChange={this.manejarCambio}
          />
          {this.validador.message('nombre', this.state.nombre, 'required')}
        </div>

        <button className="btn btn-primary align-self-start" type="submit">
          Guardar pedido
        </button>
      </form>
    );
  }
}

export default FormularioPedido;