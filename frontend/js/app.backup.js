const demoBooks = [
    {title:"Clean Code",author:"Robert C. Martin",category:"Programming",isbn:"9780132350884",quantity:5},
    {title:"Introduction to Algorithms",author:"Thomas H. Cormen",category:"Computer Science",isbn:"9780262046305",quantity:3},
    {title:"Database System Concepts",author:"Abraham Silberschatz",category:"Database",isbn:"9780078022159",quantity:4},
    {title:"The Pragmatic Programmer",author:"David Thomas",category:"Programming",isbn:"9780135957059",quantity:2},
    {title:"Artificial Intelligence",author:"Stuart Russell",category:"Computer Science",isbn:"9780134610993",quantity:0},
    {title:"The Alchemist",author:"Paulo Coelho",category:"Fiction",isbn:"9780061122415",quantity:6}
];

let books = [...demoBooks];

const table = document.getElementById("books-table");
const search = document.getElementById("search");
const filter = document.getElementById("category-filter");

function renderBooks() {
    const term = search.value.toLowerCase();
    const category = filter.value;

    const filtered = books.filter(book =>
        (book.title.toLowerCase().includes(term) ||
         book.author.toLowerCase().includes(term)) &&
        (!category || book.category === category)
    );

    table.innerHTML = "";

    if (!filtered.length) {
        table.innerHTML = '<tr><td colspan="6">No books found.</td></tr>';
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

    document.getElementById("total-books").textContent = books.length;
}

search.addEventListener("input", renderBooks);
filter.addEventListener("change", renderBooks);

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
    setTimeout(() => toast.style.display = "none", 2500);
}

document.getElementById("book-form").addEventListener("submit", event => {
    event.preventDefault();

    const newBook = {
        title: document.getElementById("book-title").value.trim(),
        author: document.getElementById("book-author").value.trim(),
        category: document.getElementById("book-category").value,
        isbn: document.getElementById("book-isbn").value.trim(),
        quantity: Number(document.getElementById("book-quantity").value)
    };

    if (!newBook.title || !newBook.author || !newBook.isbn) return;

    books.unshift(newBook);
    renderBooks();
    event.target.reset();
    closeModal();
    showToast("Book added to demo list successfully!");
});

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
        document.getElementById("other-description").textContent = pageContent[page][1] + " Backend integration is pending.";
    });
});

async function checkAPI() {
    const status = document.getElementById("api-status");

    try {
        const response = await fetch("http://localhost:5000/api/health");
        if (!response.ok) throw new Error("API unavailable");

        const data = await response.json();
        status.textContent = "● API Connected";
        status.className = "status online";
    } catch (error) {
        status.textContent = "● API Offline";
        status.className = "status offline";
    }
}

renderBooks();
checkAPI();
