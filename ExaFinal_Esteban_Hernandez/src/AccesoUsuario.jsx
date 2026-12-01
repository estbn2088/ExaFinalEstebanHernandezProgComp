import React from 'react';

class AccesoUsuario extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      correo: '',
      contrasena: '',
      registro: true,
      mostrarFormulario: false,
    };

    this.manejarCambio = this.manejarCambio.bind(this);
    this.manejarEnvio = this.manejarEnvio.bind(this);
  }

  manejarCambio(evento) {
    this.setState({ [evento.target.name]: evento.target.value });
  }

  manejarEnvio(evento) {
    evento.preventDefault();

    const credenciales = {
      correo: this.state.correo,
      contrasena: this.state.contrasena,
    };

    if (this.state.registro) {
      this.props.alRegistrar(credenciales);
    } else {
      this.props.alIniciarSesion(credenciales);
    }
  }

  render() {
    if (!this.state.mostrarFormulario) {
      return (
        <div className="d-flex justify-content-end mt-3">
          <button
            className="btn btn-outline-dark bg-light text-secondary"
            type="button"
            title="Crear cuenta o iniciar sesión"
            aria-label="Crear cuenta o iniciar sesión"
            onClick={() => this.setState({ mostrarFormulario: true, registro: true })}
          >
            <span aria-hidden="true">👤 Inicia Sesión</span>
          </button>
        </div>
      );
    }

    return (
      <section className="card mt-4">
        <div className="card-body">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="card-title h4 mb-0">
              {this.state.registro ? 'Crear cuenta' : 'Iniciar sesión'}
            </h2>
            <div className="d-flex gap-2">
              {!this.state.registro && (
              <button
                className="btn btn-outline-primary"
                type="button"
                title="Crear cuenta"
                aria-label="Crear cuenta"
                onClick={() => this.setState({ registro: true })}
              >
                <span aria-hidden="true">👤</span>
              </button>
              )}
              <button
                className="btn btn-outline-secondary"
                type="button"
                aria-label="Cerrar formulario"
                onClick={() => this.setState({ mostrarFormulario: false })}
              >
                ×
              </button>
            </div>
          </div>

          {this.props.error && (
            <p className="alert alert-danger" role="alert">
              {this.props.error}
            </p>
          )}

          <form onSubmit={this.manejarEnvio}>
            <div className="mb-3">
              <label className="form-label" htmlFor="correoAcceso">
                Correo electrónico:
              </label>
              <input
                className="form-control"
                id="correoAcceso"
                type="email"
                name="correo"
                autoComplete="email"
                value={this.state.correo}
                onChange={this.manejarCambio}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="contrasenaAcceso">
                Contraseña:
              </label>
              <input
                className="form-control"
                id="contrasenaAcceso"
                type="password"
                name="contrasena"
                autoComplete={this.state.registro ? 'new-password' : 'current-password'}
                minLength="6"
                value={this.state.contrasena}
                onChange={this.manejarCambio}
                required
              />
              {this.state.registro && (
                <small className="form-text text-muted">
                  La contraseña debe tener al menos 6 caracteres.
                </small>
              )}
            </div>

            <button className="btn btn-primary" type="submit">
              {this.state.registro ? 'Registrarme' : 'Iniciar sesión'}
            </button>
          </form>

          <button
            className="btn btn-link px-0 mt-2"
            type="button"
            onClick={() => this.setState({ registro: false })}
            hidden={!this.state.registro}
          >
            Ya tengo cuenta
          </button>
        </div>
      </section>
    );
  }
}

export default AccesoUsuario;