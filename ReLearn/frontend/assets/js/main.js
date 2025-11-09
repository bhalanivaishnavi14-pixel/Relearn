function login(event){
  event.preventDefault();
  const email = document.querySelector('#loginForm input[name="email"]').value;
  const password = document.querySelector('#loginForm input[name="password"]').value;

  auth.signInWithEmailAndPassword(email, password)
      .then(userCred => {
          alert("Logged in!");
          window.location.href = "homepage.html";
      })
      .catch(err => alert(err.message));
}

function register(event){
  event.preventDefault();
  const email = document.querySelector('#registerForm input[name="email"]').value;
  const password = document.querySelector('#registerForm input[name="password"]').value;
  const role = document.querySelector('#registerForm select[name="role"]').value;

  auth.createUserWithEmailAndPassword(email, password)
      .then(userCred => {
          db.collection('roles').doc(userCred.user.uid).set({ role });
          alert("Registered!");
          window.location.href = "homepage.html";
      })
      .catch(err => alert(err.message));
}
