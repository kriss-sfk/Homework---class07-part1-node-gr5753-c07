const fs = require("fs");
const http = require("http");
const url = require("url");

// Read & Write functions
const readBooks = () => JSON.parse(fs.readFileSync("books.json", "utf-8"));
const writeBooks = (data) =>
  fs.writeFileSync("books.json", JSON.stringify(data, null, 2));

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const { pathname } = parsedUrl;

  res.setHeader("Content-Type", "application/json");

  // GET /books
  if (pathname === "/books" && req.method === "GET") {
    const books = readBooks();
    res.end(JSON.stringify(books));

  // POST /books
  } else if (pathname === "/books" && req.method === "POST") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const newBook = JSON.parse(body);
        const books = readBooks();

        newBook.id = books.length
          ? books[books.length - 1].id + 1
          : 1;

        books.push(newBook);
        writeBooks(books);

        res.end(JSON.stringify(newBook));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ message: "Invalid data" }));
      }
    });

  // PUT /books/:id
  } else if (pathname.startsWith("/books/") && req.method === "PUT") {
    const id = parseInt(pathname.split("/")[2]);
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const updatedData = JSON.parse(body);
        let books = readBooks();

        books = books.map((b) =>
          b.id === id ? { ...b, ...updatedData } : b
        );

        writeBooks(books);

        res.end(JSON.stringify({ message: `Book ${id} updated` }));
      } catch {
        res.statusCode = 400;
        res.end(JSON.stringify({ message: "Invalid data" }));
      }
    });

  // DELETE /books/:id
  } else if (pathname.startsWith("/books/") && req.method === "DELETE") {
    const id = parseInt(pathname.split("/")[2]);
    let books = readBooks();

    books = books.filter((b) => b.id !== id);
    writeBooks(books);

    res.end(JSON.stringify({ message: `Book ${id} deleted` }));

  // 404
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ message: "Not found" }));
  }
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});