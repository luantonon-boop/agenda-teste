
const firebaseConfig = {
  apiKey: "AIzaSyAh6xXzvQqvxwmuJ3gem4htsPV70g5i85U",
  authDomain: "agenda-teste-80358.firebaseapp.com",
  projectId: "agenda-teste-80358",
  storageBucket: "agenda-teste-80358.firebasestorage.app",
  messagingSenderId: "923493931501",
  appId: "1:923493931501:web:9bab1ec275e3ce3e78afe4"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();
