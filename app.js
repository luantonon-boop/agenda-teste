
const authScreen = document.getElementById("authScreen");
const dashboardScreen = document.getElementById("dashboardScreen");

const loginView = document.getElementById("loginView");
const registerView = document.getElementById("registerView");

const message = document.getElementById("message");

function showMessage(text, error = false) {
  message.textContent = text;
  message.style.color = error ? "#f87171" : "#a78bfa";
}

function showLogin() {
  loginView.classList.remove("hidden");
  registerView.classList.add("hidden");
  showMessage("");
}

function showRegister() {
  loginView.classList.add("hidden");
  registerView.classList.remove("hidden");
  showMessage("");
}

document.getElementById("showRegister")
  .addEventListener("click", showRegister);

document.getElementById("showLogin")
  .addEventListener("click", showLogin);

// Cadastro de usuário

document.getElementById("registerForm")
  .addEventListener("submit", async (event) => {

    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;

    try {
      showMessage("Criando sua conta...");

      const result = await auth.createUserWithEmailAndPassword(
        email,
        password
      );

      await result.user.updateProfile({
        displayName: name
      });

      await db.collection("users")
        .doc(result.user.uid)
        .set({
          name: name,
          email: email,
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

      showMessage("Conta criada com sucesso!");

    } catch (error) {
      showMessage(getErrorMessage(error), true);
    }
  });

// Login

document.getElementById("loginForm")
  .addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
      showMessage("Verificando acesso...");

      await auth.signInWithEmailAndPassword(email, password);

    } catch (error) {
      showMessage(getErrorMessage(error), true);
    }
  });

// Recuperação de senha

document.getElementById("forgotPassword")
  .addEventListener("click", async () => {

    const email = document.getElementById("loginEmail").value.trim();

    if (!email) {
      showMessage("Digite seu e-mail antes de solicitar a recuperação.", true);
      return;
    }

    try {
      await auth.sendPasswordResetEmail(email);
      showMessage("Se a conta existir, você receberá instruções por e-mail.");

    } catch (error) {
      showMessage(getErrorMessage(error), true);
    }
  });

// Manter a sessão e controlar as telas

auth.onAuthStateChanged(async (user) => {

  if (user) {
    authScreen.classList.add("hidden");
    dashboardScreen.classList.remove("hidden");

    document.getElementById("userName").textContent =
      user.displayName || user.email;

  } else {
    dashboardScreen.classList.add("hidden");
    authScreen.classList.remove("hidden");

    showLogin();
  }
});

// Sair da conta

document.getElementById("logoutBtn")
  .addEventListener("click", async () => {

    try {
      await auth.signOut();
    } catch (error) {
      console.error("Erro ao sair:", error);
    }
  });

// Mensagens de erro

function getErrorMessage(error) {

  const errors = {
    "auth/email-already-in-use": "Este e-mail já possui uma conta.",
    "auth/invalid-email": "O e-mail informado é inválido.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/user-not-found": "Não encontramos uma conta com esse e-mail.",
    "auth/wrong-password": "E-mail ou senha incorretos.",
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/too-many-requests": "Muitas tentativas. Tente novamente mais tarde.",
    "permission-denied": "Não foi possível salvar seu perfil. Verifique as regras do banco."
  };

  return errors[error.code] ||
    "Ocorreu um erro. Verifique sua conexão e tente novamente.";
}
