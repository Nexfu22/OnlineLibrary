/* book-form.js - the Add / Edit book form. It edits when the address has ?id= */

if (requireRole("admin") !== null) {
  const form = document.getElementById("book-form");
  const category = document.getElementById("category");
  const textFields = [form.elements.title, form.elements.author, form.elements.description];
  const editId = getParam("id");

  BOOK_CATEGORIES.forEach((name) => category.appendChild(makeEl("option", "", name)));

  // edit mode: fill the form with the saved book
  if (editId !== null) {
    const book = getById("books", editId);
    if (book === null) {
      form.hidden = true;
      document.getElementById("not-found").hidden = false;
      document.getElementById("heading").textContent = "Edit a book";
    } else {
      document.getElementById("heading").textContent = "Edit book";
      document.getElementById("crumb").textContent = "Edit " + book.title;
      document.getElementById("save-button").textContent = "Save changes";
      document.getElementById("book-id").value = bookCode(book);
      form.elements.title.value = book.title;
      form.elements.author.value = book.author;
      category.value = book.category;
      form.elements.description.value = book.description;
    }
  }

  // Text made only of spaces passes the HTML rules, so it is checked here.
  function checkSpaces() {
    for (let i = 0; i < textFields.length; i++) {
      const field = textFields[i];
      const minimum = Math.max(field.minLength, 1);
      const longEnough = field.value.length >= minimum;       // too-short text keeps the browser's own message
      const realTextTooShort = cleanText(field.value).length < minimum;
      if (longEnough && realTextTooShort) {
        field.setCustomValidity("Please enter real text, not just spaces.");
      } else {
        field.setCustomValidity("");
      }
    }
  }

  for (let i = 0; i < textFields.length; i++) {
    textFields[i].addEventListener("input", checkSpaces);
    textFields[i].addEventListener("change", checkSpaces);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    checkSpaces();
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const fields = {
      title: form.elements.title.value,
      author: form.elements.author.value,
      category: category.value,
      description: form.elements.description.value,
    };
    let result;
    if (editId === null) {
      result = saveBook(fields, null);
    } else {
      result = saveBook(fields, Number(editId));
    }

    if (result.ok) {
      window.location.href = "admin-dashboard.html?done=" + result.done;
    } else {
      showNotice(result.message, "danger");
    }
  });
}
