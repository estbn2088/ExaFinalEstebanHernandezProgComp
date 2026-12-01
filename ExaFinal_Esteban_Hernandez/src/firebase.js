import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';

const configuracionFirebase = {
  apiKey: 'AIzaSyDcWsaLgVVQTvUKzeI_M57crCGZ1MHOg5E',
  authDomain: 'exafinal-estebanhernandezpc.firebaseapp.com',
  projectId: 'exafinal-estebanhernandezpc',
  storageBucket: 'exafinal-estebanhernandezpc.firebasestorage.app',
  messagingSenderId: '448455289770',
  appId: '1:448455289770:web:feddf12e3a4641443559d3',
};

export const configuracionFirebaseCompleta = !Object.values(configuracionFirebase).some(
  (valor) => valor.startsWith('REEMPLAZAR_')
);

if (configuracionFirebaseCompleta && !firebase.apps.length) {
  firebase.initializeApp(configuracionFirebase);
}

export const baseDatos = configuracionFirebaseCompleta
  ? firebase.firestore()
  : null;
export const autenticacion = configuracionFirebaseCompleta
  ? firebase.auth()
  : null;
export const almacenamiento = configuracionFirebaseCompleta
  ? firebase.storage()
  : null;
export default firebase;