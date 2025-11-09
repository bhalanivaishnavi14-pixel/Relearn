import { auth, db, storage } from "./firebase.js";
import { collection, addDoc, query, where, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { ref, uploadBytes, getDownloadURL } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-storage.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";

// DOM Elements
const sellerEmail = document.getElementById("seller-email");
const logoutBtn = document.getElementById("logoutBtn");
const addBookForm = document.getElementById("addBookForm");
const listingList = document.getElementById("listingList");
const soldOutUL = document.getElementById("soldOutUL");
const popularListUL = document.getElementById("popularListUL");
const chatBox = document.getElementById("chatBox");
const chatMessage = document.getElementById("chatMessage");
const sendMsg = document.getElementById("sendMsg");

// Set seller email
sellerEmail.textContent = auth.currentUser?.email;

// ----- Tabs -----
const tabs = document.querySelectorAll(".tab");
const sections = document.querySelectorAll(".section");
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    sections.forEach(sec => sec.classList.remove("active"));
    const target = tab.dataset.target;
    const section = document.getElementById(target);
    if(section) section.classList.add("active");
  });
});

// ----- Logout -----
logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "../frontend/login.html";
});

// ----- Add Book -----
addBookForm.addEventListener("submit", async e => {
  e.preventDefault();
  const name = document.getElementById("bookName").value.trim();
  const price = document.getElementById("bookPrice").value.trim();
  const category = document.getElementById("bookCategory").value.trim();
  const file = document.getElementById("bookImage").files[0];

  if(!file) return alert("Please select an image");

  try {
    // Upload image to Firebase Storage
    const storageRef = ref(storage, `books/${auth.currentUser.uid}/${file.name}`);
    await uploadBytes(storageRef, file);
    const imageURL = await getDownloadURL(storageRef);

    // Add book to Firestore
    await addDoc(collection(db, "books"), {
      sellerId: auth.currentUser.uid,
      name,
      price: parseFloat(price),
      category,
      imageURL,
      soldOut: false,
      timestamp: new Date()
    });

    alert("Book added successfully!");
    addBookForm.reset();
    loadBooks();
  } catch(err) {
    console.error(err);
    alert("Error adding book");
  }
});

// ----- Load Books -----
async function loadBooks() {
  listingList.innerHTML = "";
  soldOutUL.innerHTML = "";
  popularListUL.innerHTML = "";

  const q = query(collection(db, "books"), where("sellerId", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);

  snapshot.forEach(docSnap => {
    const book = docSnap.data();
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.alignItems = "center";
    li.style.gap = "10px";
    li.innerHTML = `
      <img src="${book.imageURL}" width="50" height="50">
      ${book.name} - $${book.price} (${book.category})
      <button class="deleteBtn">Delete</button>
      ${book.soldOut ? "<span style='color:red; margin-left:10px;'>SOLD OUT</span>" : ""}
    `;

    // Delete book
    li.querySelector(".deleteBtn").addEventListener("click", async () => {
      if(confirm("Are you sure you want to delete this book?")) {
        await deleteDoc(doc(db, "books", docSnap.id));
        loadBooks();
      }
    });

    if(book.soldOut) soldOutUL.appendChild(li);
    else listingList.appendChild(li);

    if(book.price > 50) popularListUL.appendChild(li.cloneNode(true));
  });
}

// Load books on page load
loadBooks();

// ----- Chat -----
sendMsg.addEventListener("click", async () => {
  const msg = chatMessage.value.trim();
  if(!msg) return;
  await addDoc(collection(db, "chats"), {
    sender: auth.currentUser.email,
    message: msg,
    timestamp: new Date()
  });
  chatMessage.value = "";
  loadChats();
});

// Load chats
async function loadChats() {
  chatBox.innerHTML = "";
  const snapshot = await getDocs(collection(db, "chats"));
  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const p = document.createElement("p");
    p.textContent = `${data.sender}: ${data.message}`;
    chatBox.appendChild(p);
  });
}

// Refresh chats every 2 seconds
loadChats();
setInterval(loadChats, 2000);
