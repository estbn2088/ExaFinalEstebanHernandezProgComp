import React from 'react';

class SubidaArchivo extends React.Component {
  constructor(props) {
    super(props);

    this.state = {
      archivo: null,
      progreso: null,
      urlDescarga: '',
      error: '',
      subiendo: false,
    };

    this.manejarSeleccion = this.manejarSeleccion.bind(this);
    this.subirArchivo = this.subirArchivo.bind(this);
  }

  manejarSeleccion(evento) {
    const archivo = evento.target.files[0];

    if (!archivo) {
      this.setState({ archivo: null, error: '' });
      return;
    }

    if (!archivo.type.startsWith('image/')) {
      this.setState({
        archivo: null,
        error: 'Selecciona un archivo de imagen.',
      });
      evento.target.value = '';
      return;
    }

    if (archivo.size > 5 * 1024 * 1024) {
      this.setState({
        archivo: null,
        error: 'La imagen no puede superar los 5 MB.',
      });
      evento.target.value = '';
      return;
    }

    this.setState({
      archivo,
      progreso: null,
      urlDescarga: '',
      error: '',
    });
  }

  subirArchivo() {
    const archivo = this.state.archivo;

    if (!archivo || !this.props.almacenamiento) {
      this.setState({ error: 'Servicio no está disponible.' });
      return;
    }

    const ruta = `imagenes/${this.props.usuario.uid}/${Date.now()}_${archivo.name}`;
    const tareaSubida = this.props.almacenamiento.ref().child(ruta).put(archivo);

    this.setState({ subiendo: true, error: '', progreso: 0 });

    tareaSubida.on(
      'state_changed',
      (instantanea) => {
        const porcentaje = Math.round(
          (instantanea.bytesTransferred / instantanea.totalBytes) * 100
        );
        this.setState({ progreso: porcentaje });
      },
      () => {
        this.setState({
          subiendo: false,
          error: 'No se pudo subir la imagen.',
        });
      },
      async () => {
        try {
          const urlDescarga = await tareaSubida.snapshot.ref.getDownloadURL();
          this.setState({
            subiendo: false,
            progreso: 100,
            urlDescarga,
          });
        } catch (error) {
          this.setState({
            subiendo: false,
            error: 'La imagen se subió, pero no se pudo obtener su dirección.',
          });
        }
      }
    );
  }

  render() {
    return (
      <section className="card mt-4">
        <div className="card-body">
          <h2 className="card-title h4">Subir imagen</h2>
          <p className="text-muted">
            Selecciona una imagen de hasta 5 MB.</p>
          <input
            className="form-control mb-3"
            type="file"
            accept="image/*"
            onChange={this.manejarSeleccion}
          />
          <button
            className="btn btn-primary"
            type="button"
            onClick={this.subirArchivo}
            disabled={!this.state.archivo || this.state.subiendo}
          >
            {this.state.subiendo ? 'Subiendo…' : 'Subir imagen'}
          </button>

          {this.state.progreso !== null && (
            <div
              className="progress mt-3"
              role="progressbar"
              aria-label="Progreso de subida"
              aria-valuenow={this.state.progreso}
              aria-valuemin="0"
              aria-valuemax="100"
            >
              <div
                className="progress-bar"
                style={{ width: `${this.state.progreso}%` }}
              >
                {this.state.progreso}%
              </div>
            </div>
          )}

          {this.state.error && (
            <p className="alert alert-danger mt-3" role="alert">
              {this.state.error}
            </p>
          )}

          {this.state.urlDescarga && (
            <div className="mt-3">
              <p>Imagen cargada:</p>
              <a href={this.state.urlDescarga} target="_blank" rel="noreferrer">
                Abrir imagen
              </a>
              <img
                className="img-thumbnail d-block mt-2"
                src={this.state.urlDescarga}
                alt="Imagen subida a Firebase Storage"
                style={{ maxWidth: '240px' }}
              />
            </div>
          )}
        </div>
      </section>
    );
  }
}

export default SubidaArchivo;