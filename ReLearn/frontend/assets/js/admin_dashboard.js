import { auth, db } from "./firebase.js";
import { collection, getDocs, query } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";

const adminEmail = document.getElementById("admin-email");
const logoutBtn = document.getElementById("logoutBtn");
const allBooksList = document.getElementById("allBooksList");
const allUsersList = document.getElementById("allUsersList");
const popularBooksList = document.getElementById("popularBooksList");
const totalSales = document.getElementById("totalSales");

adminEmail.textContent = auth.currentUser?.email;

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "../frontend/login.html";
});

// Load books
async function loadBooks() {
  allBooksList.innerHTML = "";
  popularBooksList.innerHTML = "";
  totalSales.textContent = "0";

  const q = collection(db, "books");
  const snapshot = await getDocs(q);

  let total = 0;
  snapshot.forEach(docSnap => {
    const book = docSnap.data();
    const li = document.createElement("li");
    li.innerHTML = `<img src="${book.imageURL}">${book.name} - $${book.price}`;
    allBooksList.appendChild(li);

    total += book.price;
    if(book.price > 50) popularBooksList.appendChild(li.cloneNode(true));
  });

  totalSales.textContent = `$${total.toFixed(2)}`;
}

// Load users
async function loadUsers() {
  allUsersList.innerHTML = "";
  const q = collection(db, "users");
  const snapshot = await getDocs(q);
  snapshot.forEach(docSnap => {
    const user = docSnap.data();
    const li = document.createElement("li");
    li.textContent = `${user.email} (${user.role})`;
    allUsersList.appendChild(li);
  });
}

loadBooks();
loadUsers();
