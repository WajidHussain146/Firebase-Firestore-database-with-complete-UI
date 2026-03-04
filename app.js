// app.js (use type="module" in HTML)

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
import {
  getFirestore, collection, addDoc, onSnapshot,
  doc, updateDoc, deleteDoc, serverTimestamp, query, orderBy
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// ---------- 1. Firebase config ----------
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTHDOMAIN",
  projectId: "YOUR_PROJECT_ID",
  // ... rest of config from Firebase console
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// ---------- DOM elements ----------
const quoteForm = document.getElementById('quote-form');
const quoteInput = document.getElementById('quote-input');
const quotesList = document.getElementById('quotes-list');

const editModalEl = document.getElementById('editModal');
const editInput = document.getElementById('edit-input');
const editingIdInput = document.getElementById('editing-id');
// Bootstrap modal instance
let editModal;
document.addEventListener('DOMContentLoaded', () => {
  editModal = new bootstrap.Modal(editModalEl);
});

// ---------- Add Quote ----------
quoteForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = quoteInput.value.trim();
  if (!text) return;
  try {
    await addDoc(collection(db, "quotes"), {
      text,
      createdAt: serverTimestamp()
    });
    quoteInput.value = '';
  } catch (err) {
    console.error("Error adding quote:", err);
    alert("Failed to add quote.");
  }
});

// ---------- Real-time listener: fetch & render ----------
const q = query(collection(db, "quotes"), orderBy("createdAt", "desc"));
onSnapshot(q, (snapshot) => {
  // clear
  quotesList.innerHTML = '';
  snapshot.forEach(docSnap => {
    const data = docSnap.data();
    const id = docSnap.id;
    const text = data.text || '';

    // list item
    const item = document.createElement('div');
    item.className = 'list-group-item';

    const textDiv = document.createElement('div');
    textDiv.className = 'quote-text';
    textDiv.textContent = text;

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'quote-actions btn-group';

    // Edit button (note: editBtn is element, editQuote is function)
    const editBtn = document.createElement('button');
    editBtn.className = 'btn btn-sm btn-outline-secondary';
    editBtn.textContent = 'Edit';

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'btn btn-sm btn-outline-danger';
    delBtn.textContent = 'Delete';

    // wire events
    editBtn.addEventListener('click', () => {
      // open modal and populate values
      editingIdInput.value = id;
      editInput.value = text;
      editModal.show();
    });

    delBtn.addEventListener('click', async () => {
      if (!confirm("Delete this quote?")) return;
      try {
        await deleteDoc(doc(db, "quotes", id));
      } catch (err) {
        console.error("Delete failed", err);
        alert("Failed to delete quote");
      }
    });

    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(delBtn);

    item.appendChild(textDiv);
    item.appendChild(actionsDiv);

    quotesList.appendChild(item);
  });

  // If no quotes
  if (quotesList.children.length === 0) {
    quotesList.innerHTML = '<div class="text-center text-muted py-3">No quotes yet</div>';
  }
}, (err) => {
  console.error("Listener error:", err);
});

// ---------- Edit form (modal) submit ----------
const editForm = document.getElementById('edit-form');
editForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = editingIdInput.value;
  const newText = editInput.value.trim();
  if (!id || !newText) return;
  try {
    await updateDoc(doc(db, "quotes", id), { text: newText });
    editModal.hide();
  } catch (err) {
    console.error("Update failed", err);
    alert("Failed to update quote");
  }
});

rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}