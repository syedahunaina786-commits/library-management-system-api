// ==========================================
// 1. AUTHENTICATION PROTECTION
// ==========================================
const authToken = localStorage.getItem("libraryToken");

if (!authToken) {
    window.location.replace("/auth.html");
}

const defaultDemoBooks = [
    { title: "Clean Code", author: "Robert C. Martin", category: "Programming", isbn: "9780132350884", quantity: 5 },
    { title: "Introduction to Algorithms", author: "Thomas H. Cormen", category: "Computer Science", isbn: "9780262046305", quantity: 3 },
    { title: "Database System Concepts", author: "Abraham Silberschatz", category: "Database", isbn: "9780078022159", quantity: 4 },
    { title: "The Pragmatic Programmer", author: "David Thomas", category: "Programming", isbn: "9780135957059", quantity: 2 },
    { title: "The Alchemist", author: "Paulo Coelho", category: "Fiction", isbn: "9780061122415", quantity: 6 }
];

let books = [];

const table = document.getElementById("books-table");
const search = document.getElementById("search");
const filter = document.getElementById("category-filter");

// ==========================================
// 2. LOAD & RENDER BOOKS (API + DEMO FALLBACK)
// ==========================================
async function loadBooksFromAPI() {
    try {
        const res = await fetch("/api/books", {
            headers: { "Authorization": "Bearer " + localStorage.getItem("libraryToken") }
        });
        const result = await res.json();

        if (result.success && result.data.length > 0) {
            books = result.data.map(b => ({
                ...b,
                quantity: b.availableCopies
            }));
        } else {
            books = [...defaultDemoBooks];
        }
        renderBooks();
    } catch (err) {
        books = [...defaultDemoBooks];
        renderBooks();
    }
}

function renderBooks() {
    if (!table) return;
    const term = search.value.toLowerCase();
    const category = filter.value;

    const filtered = books.filter(book =>
        (book.title.toLowerCase().includes(term) ||
         book.author.toLowerCase().includes(term)) &&
        (!category || book.category === category)
    );

    table.innerHTML = "";

    if (!filtered.length) {
        const emptyRow = document.createElement("tr");
        const emptyCell = document.createElement("td");
        emptyCell.colSpan = 6;
        emptyCell.textContent = "No books found.";
        emptyRow.appendChild(emptyCell);
        table.appendChild(emptyRow);
        return;
    }

    filtered.forEach(book => {
        const row = document.createElement("tr");
        const available = Number(book.quantity) > 0;

        [book.title, book.author, book.category, book.isbn,
         book.quantity, available ? "Available" : "Out of stock"].forEach((value, index) => {
            const cell = document.createElement("td");

            if (index === 0) {
                const cover = document.createElement("span");
                cover.className = "book-cover";
                cover.textContent = "📖";
                cell.appendChild(cover);
            }

            if (index === 5) {
                const badge = document.createElement("span");
                badge.className = "book-status";
                badge.textContent = value;
                if (!available) {
                    badge.style.background = "#fee2e2";
                    badge.style.color = "#b91c1c";
                }
                cell.appendChild(badge);
            } else {
                cell.appendChild(document.createTextNode(value));
            }

            row.appendChild(cell);
        });

        table.appendChild(row);
    });

    const totalBooksEl = document.getElementById("total-books");
    if (totalBooksEl) totalBooksEl.textContent = books.length;
}

search.addEventListener("input", renderBooks);
filter.addEventListener("change", renderBooks);

// ==========================================
// 3. MODAL, TOAST & ADD BOOK (SAVES TO DB)
// ==========================================
function openModal() {
    document.getElementById("book-modal").classList.remove("hidden");
}

function closeModal() {
    document.getElementById("book-modal").classList.add("hidden");
}

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.style.display = "block";
    setTimeout(() => (toast.style.display = "none"), 2500);
}

document.getElementById("book-form").addEventListener("submit", async event => {
    event.preventDefault();

    const payload = {
        title: document.getElementById("book-title").value.trim(),
        author: document.getElementById("book-author").value.trim(),
        category: document.getElementById("book-category").value,
        isbn: document.getElementById("book-isbn").value.trim(),
        totalCopies: Number(document.getElementById("book-quantity").value)
    };

    try {
        const res = await fetch("/api/books", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + localStorage.getItem("libraryToken")
            },
            body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (res.ok) {
            await loadBooksFromAPI();
            event.target.reset();
            closeModal();
            showToast("Book saved to database!");
        } else {
            showToast(data.message || "Only Admin/Librarian can add books");
        }
    } catch (error) {
        showToast("Error connecting to server");
    }
});

// ==========================================
// 4. SIDEBAR NAVIGATION
// ==========================================
const pageContent = {
    dashboard: ["Dashboard", "Welcome back! Here's your library overview."],
    books: ["Books Management", "Manage and explore your book collection."],
    members: ["Members Management", "Manage registered library members."],
    borrow: ["Borrow & Return", "Manage book borrowing and returns."],
    history: ["Borrow History", "Review previous borrowing activities."],
    fines: ["Fines Management", "Review overdue books and fines."]
};

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();

        document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
        link.classList.add("active");

        const page = link.dataset.page;
        document.getElementById("page-title").textContent = pageContent[page][0];

        document.getElementById("dashboard-page").classList.toggle("hidden", page !== "dashboard");
        document.getElementById("other-page").classList.toggle("hidden", page === "dashboard");

        document.getElementById("other-title").textContent = pageContent[page][0];
        document.getElementById("other-description").textContent = pageContent[page][1];
    });
});

// ==========================================
// 5. API HEALTH & DYNAMIC STATS
// ==========================================
async function checkAPI() {
    const status = document.getElementById("api-status");

    try {
        const response = await fetch("/api/health");
        if (!response.ok) throw new Error("API unavailable");

        status.textContent = "● API Connected";
        status.className = "status online";
    } catch (error) {
        status.textContent = "● API Offline";
        status.className = "status offline";
    }
}

async function updateDashboardStats() {
    try {
        const headers = { "Authorization": "Bearer " + localStorage.getItem("libraryToken") };

        const memRes = await fetch("/api/members", { headers });
        const memData = await memRes.json();
        if (memData.success) {
            document.querySelectorAll(".stat-card h2")[1].textContent = memData.count || 0;
        }

        const borRes = await fetch("/api/borrow/history", { headers });
        const borData = await borRes.json();
        if (borData.success) {
            const active = borData.data.filter(r => r.status === "Borrowed").length;
            const overdue = borData.data.filter(r => r.status === "Borrowed" && new Date(r.dueDate) < new Date()).length;
            document.querySelectorAll(".stat-card h2")[2].textContent = active;
            document.querySelectorAll(".stat-card h2")[3].textContent = overdue;
        }
    } catch (e) {
        console.log("Using default stats");
    }
}

loadBooksFromAPI();
checkAPI();
updateDashboardStats();

// ==========================================
// 6. USER PROFILE AND LOGOUT
// ==========================================
(function setupUserSession() {
    const token = localStorage.getItem("libraryToken");
    if (!token) return;

    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("libraryUser") || "{}");
    } catch (error) {
        user = {};
    }

    const name = user.name || user.fullName || user.username || "Library Member";
    const role = user.role || "Member";

    const profileName = document.querySelector(".profile-info strong");
    const profileRole = document.querySelector(".profile-info span");
    const profileAvatar = document.querySelector(".profile-avatar");
    const userAvatar = document.querySelector(".user-avatar");

    if (profileName) profileName.textContent = name;
    if (profileRole) profileRole.textContent = role;

    if (profileAvatar) profileAvatar.textContent = name.charAt(0).toUpperCase();
    if (userAvatar) userAvatar.textContent = name.charAt(0).toUpperCase();

    const topActions = document.querySelector(".top-actions");

    if (topActions && !document.getElementById("logout-button")) {
        const logoutButton = document.createElement("button");

        logoutButton.id = "logout-button";
        logoutButton.textContent = "Logout";
        logoutButton.style.cssText =
            "border:0;padding:10px 16px;border-radius:8px;background:#fee2e2;color:#b91c1c;font-weight:600;cursor:pointer;";

        logoutButton.addEventListener("click", () => {
            localStorage.removeItem("libraryToken");
            localStorage.removeItem("libraryUser");
            window.location.replace("/auth.html");
        });

        topActions.appendChild(logoutButton);
    }
})();

// ==========================================
// 7. DARK & LIGHT MODE TOGGLE
// ==========================================
const themeToggle = document.getElementById("themeToggle");
const savedTheme = localStorage.getItem("theme") || "light";

document.documentElement.setAttribute("data-theme", savedTheme);

if (themeToggle) {
    themeToggle.textContent = savedTheme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";

    themeToggle.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("theme", next);
        themeToggle.textContent = next === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    });
}
