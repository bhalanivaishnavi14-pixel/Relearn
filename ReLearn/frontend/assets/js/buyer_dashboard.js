import { auth, db } from "./firebase.js";
import { collection, getDocs, query, where, orderBy } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";

const buyerEmail = document.getElementById("buyer-email");
const logoutBtn = document.getElementById("logoutBtn");
const booksUL = document.getElementById("booksUL");
const searchBtn = document.getElementById("searchBtn");
const searchQuery = document.getElementById("searchQuery");
const categoryFilter = document.getElementById("categoryFilter");
const priceSort = document.getElementById("priceSort");

buyerEmail.textContent = auth.currentUser?.email;

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "../frontend/login.html";
});

// Load books
async function loadBooks() {
  booksUL.innerHTML = "";
  let q = collection(db, "books");
  const snapshot = await getDocs(q);

  let books = [];
  snapshot.forEach(doc => books.push({...doc.data(), id: doc.id}));

  // Apply category filter
  const cat = categoryFilter.value;
  if(cat) books = books.filter(b => b.category === cat);

  // Apply search
  const search = searchQuery.value.toLowerCase();
  if(search) books = books.filter(b => b.name.toLowerCase().includes(search));

  // Sort price
  const sort = priceSort.value;
  books.sort((a,b) => sort==='asc'? a.price-b.price : b.price-a.price);

  books.forEach(book => {
    const li = document.createElement("li");
    li.innerHTML = `<img src="${book.imageURL}">${book.name} - $${book.price} (${book.category})`;
    booksUL.appendChild(li);
  });
}

loadBooks();

searchBtn.addEventListener("click", loadBooks);
categoryFilter.addEventListener("change", loadBooks);
priceSort.addEventListener("change", loadBooks);
