/* ===== CONSTANTES ===== */
const USERS_KEY = "users";
const LOGGED_USER_KEY = "loggedUser";
const FLATS_KEY = "flats";

/* ===== SELEÇÃO DE ELEMENTOS ===== */
const regFirstName = document.getElementById("regFirstName");
const regLastName = document.getElementById("regLastName");
const regBirthDate = document.getElementById("regBirthDate");
const regEmail = document.getElementById("regEmail");
const regPassword = document.getElementById("regPassword");
const regConfirmPassword = document.getElementById("regConfirmPassword");

const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");

const profileFirstName = document.getElementById("profileFirstName");
const profileLastName = document.getElementById("profileLastName");
const profileBirthDate = document.getElementById("profileBirthDate");
const profileEmail = document.getElementById("profileEmail");
const profilePassword = document.getElementById("profilePassword");

const flatName = document.getElementById("flatName");
const flatCity = document.getElementById("flatCity");
const flatStreet = document.getElementById("flatStreet");
const flatNumber = document.getElementById("flatNumber");
const flatArea = document.getElementById("flatArea");
const flatAC = document.getElementById("flatAC");
const flatYear = document.getElementById("flatYear");
const flatRent = document.getElementById("flatRent");
const flatAvailable = document.getElementById("flatAvailable");

/* ===== SECTIONS ===== */
const sections = {
  home: document.getElementById("homeSection"),
  login: document.getElementById("loginSection"),
  register: document.getElementById("registerSection"),
  profile: document.getElementById("profileSection"),
  newFlat: document.getElementById("newFlatSection"),
  allFlats: document.getElementById("allFlatsSection"),
};

function showSection(name) {
  Object.values(sections).forEach((s) => s.classList.add("hidden"));
  sections[name].classList.remove("hidden");
}

/* ===== NAV ===== */
function nav(id, section, extra) {
  document.getElementById(id).addEventListener("click", (e) => {
    e.preventDefault();
    if (extra) extra();
    showSection(section);
  });
}

nav("navHome", "home", renderHomeFavorites);
nav("navLogin", "login");
nav("navRegister", "register");
nav("navAllFlats", "allFlats", renderFlatsTable);

document.getElementById("navProfile").addEventListener("click", (e) => {
  e.preventDefault();
  if (!getLoggedUser()) {
    alert("Please login first!");
    showSection("login");
    return;
  }
  fillProfile();
  showSection("profile");
});

document.getElementById("navNewFlat").addEventListener("click", (e) => {
  e.preventDefault();
  if (!getLoggedUser()) {
    alert("Please login first!");
    showSection("login");
    return;
  }
  showSection("newFlat");
});

/* ===== AUTH HELPERS ===== */
function getLoggedUser() {
  return JSON.parse(localStorage.getItem(LOGGED_USER_KEY));
}

function setLoggedUser(user) {
  localStorage.setItem(LOGGED_USER_KEY, JSON.stringify(user));
}

function updateHeader() {
  const user = getLoggedUser();
  document.getElementById("userName").textContent = user
    ? `Hello, ${user.firstName} ${user.lastName}`
    : "Hello, Guest";
  document.getElementById("logoutBtn").style.display = user ? "block" : "none";
}

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem(LOGGED_USER_KEY);
  updateHeader();
  showSection("home");
  renderHomeFavorites();
});

/* ===== LOGIN ===== */
document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = loginEmail.value.trim();
  const password = loginPassword.value;
  const users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) return alert("Invalid login!");
  setLoggedUser(user);
  updateHeader();
  alert("Login successful!");
  e.target.reset();
  showSection("home");
  renderHomeFavorites();
});

/* ===== REGISTER ===== */
document.getElementById("registerForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const firstName = regFirstName.value.trim();
  const lastName = regLastName.value.trim();
  const birthDate = regBirthDate.value;
  const email = regEmail.value.trim().toLowerCase();
  const password = regPassword.value;
  const confirmPassword = regConfirmPassword.value;

  if (!firstName || !lastName || !birthDate || !email || !password) {
    return alert("Please fill in all fields!");
  }
  if (firstName.length < 2 || lastName.length < 2)
    return alert("Names must be at least 2 characters");

  const age = new Date().getFullYear() - new Date(birthDate).getFullYear();
  if (age < 18 || age > 120) return alert("Age must be between 18 and 120");

  if (password !== confirmPassword) return alert("Passwords do not match!");
  if (password.length < 6)
    return alert("Password must be at least 6 characters");
  if (
    !/[a-zA-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^a-zA-Z0-9]/.test(password)
  ) {
    return alert(
      "Password must contain letters, numbers, and a special character"
    );
  }

  let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
  if (users.some((u) => u.email === email))
    return alert("Email already exists!");

  const newUser = { firstName, lastName, birthDate, email, password };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

  setLoggedUser(newUser);
  updateHeader();
  alert("Registration successful!");
  e.target.reset();
  showSection("home");
  renderHomeFavorites();
});

/* ===== PROFILE ===== */
function fillProfile() {
  const user = getLoggedUser();
  profileFirstName.value = user.firstName;
  profileLastName.value = user.lastName;
  profileBirthDate.value = user.birthDate;
  profileEmail.value = user.email;
  profilePassword.value = user.password;
}

document.getElementById("profileForm").addEventListener("submit", (e) => {
  e.preventDefault();
  let user = getLoggedUser();
  let users = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

  user = {
    ...user,
    firstName: profileFirstName.value,
    lastName: profileLastName.value,
    birthDate: profileBirthDate.value,
    password: profilePassword.value,
  };

  users = users.map((u) => (u.email === user.email ? user : u));
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  setLoggedUser(user);

  alert("Profile updated!");
  showSection("home");
  renderHomeFavorites();
});

/* ===== FLATS ===== */
document.getElementById("newFlatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const flats = JSON.parse(localStorage.getItem(FLATS_KEY)) || [];

  flats.push({
    name: flatName.value,
    city: flatCity.value,
    street: flatStreet.value,
    number: flatNumber.value,
    area: flatArea.value,
    ac: flatAC.checked,
    year: flatYear.value,
    rent: flatRent.value,
    available: flatAvailable.value,
    favorite: true, // Novo flat já é favorito
  });

  localStorage.setItem(FLATS_KEY, JSON.stringify(flats));
  alert("Flat added!");
  e.target.reset();
  renderFlatsTable();
  renderHomeFavorites();
});

/* ===== RENDER TABLES ===== */
function renderFlatsTable() {
  const flats = JSON.parse(localStorage.getItem(FLATS_KEY)) || [];
  const tbody = document.querySelector("#flatsTable tbody");
  tbody.innerHTML = "";

  if (!flats.length) {
    tbody.innerHTML =
      '<tr><td colspan="10" style="text-align:center;">No flats available</td></tr>';
    return;
  }

  flats.forEach((f, index) => {
    tbody.innerHTML += `
      <tr>
        <td>${f.name}</td>
        <td>${f.city}</td>
        <td>${f.street}</td>
        <td>${f.number}</td>
        <td>${f.area}</td>
        <td>${f.ac ? "Yes" : "No"}</td>
        <td>${f.year}</td>
        <td>$${f.rent}</td>
        <td>${f.available}</td>
        <td class="favorite ${
          f.favorite ? "favorited" : ""
        }" data-index="${index}">${f.favorite ? "★" : "☆"}</td>
      </tr>`;
  });

  // Adiciona clique na estrela
  document.querySelectorAll("td.favorite").forEach((td) => {
    td.addEventListener("click", () => {
      const index = td.dataset.index;
      flats[index].favorite = !flats[index].favorite; // alterna
      localStorage.setItem(FLATS_KEY, JSON.stringify(flats));
      renderFlatsTable(); // re-renderiza para atualizar visual
    });
  });
}

function renderHomeFavorites() {
  const flats = JSON.parse(localStorage.getItem(FLATS_KEY)) || [];
  const favorites = flats.filter((f) => f.favorite);
  const container = document.getElementById("homeFavoritesContainer");

  if (!favorites.length) {
    container.innerHTML =
      "<p>No favorite flats yet. Please add your content on the New Flat Area. :)</p>";
    return;
  }

  let html = `<table><thead><tr>
    <th>Name</th><th>City</th><th>Street</th><th>Number</th>
    <th>Area</th><th>AC</th><th>Year</th><th>Rent</th><th>Available</th>
  </tr></thead><tbody>`;

  favorites.forEach((f) => {
    html += `<tr>
      <td>${f.name}</td>
      <td>${f.city}</td>
      <td>${f.street}</td>
      <td>${f.number}</td>
      <td>${f.area}</td>
      <td>${f.ac ? "Yes" : "No"}</td>
      <td>${f.year}</td>
      <td>$${f.rent}</td>
      <td>${f.available}</td>
    </tr>`;
  });

  html += "</tbody></table>";
  container.innerHTML = html;
}

/* ===== INIT ===== */
updateHeader();
showSection("home");
renderHomeFavorites();
