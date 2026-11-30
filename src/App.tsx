import { useEffect, useState } from "react";
import type { Books } from "./type/book";

const categories = ["Fantasy", "Sci-fi", "Történelmi", "Krimi"];

function App() {
  const [books, setBooks] = useState<Books[]>([]);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    async function fetchBooks() {
      try {
        const response = await fetch("http://localhost:3000/books");
        if (!response.ok) throw new Error();
        setBooks(await response.json());
      } catch {
        setFeedback("Nem sikerült betölteni a könyveket.");
      }
    }

    fetchBooks();
  }, []);

  function updateBook(id: number, field: keyof Books, value: any) {
    setBooks((books) =>
      books.map((book) =>
        book.id === id ? { ...book, [field]: value } : book,
      ),
    );
  }

  async function saveBook(book: Books) {
    setFeedback("");
    const response = await fetch(`http://localhost:3000/books/${book.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(book),
    });

    if (!response.ok){
      throw new Error();
    } else{
      setFeedback("A könyv adatai sikeresen elmentve.");
    }

  }

  return (
    <>
      <header className="py-4 text-center">
        <h1>Könyvtári kölcsönzés</h1>
      </header>

      <main className="container pb-5">
        <h2 className="mb-4">Könyvek listája</h2>

        {feedback && (
          <div className="alert alert-info" role="alert">
            {feedback}
          </div>
        )}

        <div className="row g-4">
          {books.map((book) => (
            <div className="col-3" key={book.id}>
              <div className="card h-100">
                <div
                  className="card-header"
                  style={{ backgroundColor: book.coverColor }}
                />

                <div className="card-body">
                  <div className="mb-3">
                    {book.isAvailable ? (
                      <span className="badge text-bg-success">
                        Kölcsönözhető
                      </span>
                    ) : (
                      <span className="badge text-bg-danger">
                        Kikölcsönözve
                      </span>
                    )}

                    {book.rating >= 8 && (
                      <span className="badge text-bg-warning ms-2">
                        Népszerű
                      </span>
                    )}
                  </div>

                  {(
                    [
                      ["title", "Cím", "text"],
                      ["author", "Szerző", "text"],
                      ["year", "Kiadás éve", "number"],
                    ] as const
                  ).map(([field, label, type]) => (
                    <div className="mb-3" key={field}>
                      <label className="form-label">{label}</label>
                      <input
                        className="form-control"
                        type={type}
                        value={book[field]}
                        onChange={(e) =>
                          updateBook(
                            book.id,
                            field,
                            type === "number"
                              ? Number(e.target.value)
                              : e.target.value,
                          )
                        }
                      />
                    </div>
                  ))}

                  <fieldset className="mb-3">
                    <legend className="form-label fs-6">Kategória</legend>

                    {categories.map((category) => (
                      <div className="form-check" key={category}>
                        <input
                          className="form-check-input"
                          type="radio"
                          name={`category-${book.id}`}
                          checked={book.category === category}
                          onChange={() =>
                            updateBook(book.id, "category", category)
                          }
                        />
                        <label className="form-check-label">{category}</label>
                      </div>
                    ))}
                  </fieldset>

                  <div className="form-check mb-3">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      checked={book.isAvailable}
                      onChange={(e) =>
                        updateBook(book.id, "isAvailable", e.target.checked)
                      }
                    />
                    <label className="form-check-label">Kölcsönözhető</label>
                  </div>

                  <div className="mb-3">
                    <label className="form-label">
                      Értékelés: {book.rating}
                    </label>
                    <input
                      className="form-range"
                      type="range"
                      min="1"
                      max="10"
                      value={book.rating}
                      onChange={(e) =>
                        updateBook(book.id, "rating", Number(e.target.value))
                      }
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label">Borító színe</label>
                    <input
                      className="form-control form-control-color w-100"
                      type="color"
                      value={book.coverColor}
                      onChange={(e) =>
                        updateBook(book.id, "coverColor", e.target.value)
                      }
                    />
                  </div>

                  <button
                    className="btn btn-primary w-100"
                    onClick={() => saveBook(book)}
                  >
                    Mentés
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

export default App;
