import "./style.css";
import { todoApp } from "./logic.js";

// ---------- 1. Elements that already exist in the HTML ----------
const container = document.querySelector("#projects");
const addProjectBtn = document.querySelector("#add-project");
const projectDialog = document.querySelector("#project-dialog");
const todoDialog = document.querySelector("#todo-dialog");
const projectForm = projectDialog.querySelector("form");
const todoForm = todoDialog.querySelector("form");

// The todo dialog is shared, so remember what it was opened for
let activeProjectId = null;
let activeTodoId = null; // null means "new todo"

// ---------- 2. Helpers ----------
// Creates an element with optional text and class
function make(tag, text = "", className = "") {
  const el = document.createElement(tag);
  el.textContent = text; // textContent never runs user input as HTML
  el.className = className;
  return el;
}

// data-action tells the click listener what the button is for
function makeButton(text, action) {
  const btn = make("button", text);
  btn.dataset.action = action;
  return btn;
}

function openDialog(dialog, form) {
  form.reset();             // clear old values
  dialog.returnValue = "";  // forget the last "save"
  dialog.showModal();
}

// ---------- 3. One todo ----------
function makeTodo(item) {
  const li = make("li", "", `priority-${item.priority}`); // class sets colour
  li.dataset.todoId = item.id; // becomes data-todo-id="..."

  const box = make("input");
  box.type = "checkbox";
  box.checked = item.checked;
  box.dataset.action = "toggle";

  li.append(
    make("span", item.title),
    make("span", item.dueDate),
    box,
    makeButton("Details", "edit"),
    makeButton("Delete", "delete-todo")
  );
  return li;
}

// ---------- 4. Projects ----------
function makeProject(p) {
  const section = make("section");
  section.dataset.projectId = p.id;

  const list = make("ul");
  // map turns each todo object into an <li>; ... passes them one by one
  list.append(...todoApp.getTodoList(p.id).map(makeTodo));

  section.append(
    make("h2", p.name),
    makeButton("Delete project", "delete-project"),
    list,
    makeButton("+ Todo", "add-todo")
  );
  return section;
}

// Throws away the old screen and rebuilds it from the data
function render() {
  container.replaceChildren(...todoApp.getAllProjects().map(makeProject));
}

render(); // first draw

// ---------- 5. Add project ----------
addProjectBtn.addEventListener("click", () => openDialog(projectDialog, projectForm));

// "close" runs whether the user saved or cancelled
projectDialog.addEventListener("close", () => {
  if (projectDialog.returnValue !== "save") return;
  // FormData collects inputs by their name attribute
  const { name } = Object.fromEntries(new FormData(projectForm));
  todoApp.appendProject(name);
  render();
});

// ---------- 6. All clicks inside projects (event delegation) ----------
container.addEventListener("click", (e) => {
  const action = e.target.dataset.action;
  if (!action) return; // clicked on empty space or text

  // closest() walks up to the parent that carries the id
  const projectId = e.target.closest("[data-project-id]").dataset.projectId;
  const todoId = e.target.closest("[data-todo-id]")?.dataset.todoId; // undefined for project buttons

  // These two only open the dialog; saving happens in step 7
  if (action === "add-todo" || action === "edit") {
    activeProjectId = projectId;
    activeTodoId = todoId ?? null;
    openDialog(todoDialog, todoForm);

    if (action === "edit") {
      // pre-fill the form with the current values
      const item = todoApp.getTodo(projectId, todoId);
      for (const key of ["title", "dueDate", "description", "priority"]) {
        todoForm.elements[key].value = item[key];
      }
    }
    return;
  }

  if (action === "toggle") {
    todoApp.getTodo(projectId, todoId).checked = e.target.checked;
  }
  if (action === "delete-todo") {
    // two-step safety: must be ticked before deleting
    if (!todoApp.getTodo(projectId, todoId).checked) {
      alert("Tick the task first.");
      return;
    }
    todoApp.deleteTodo(projectId, todoId);
  }
  if (action === "delete-project") {
    todoApp.deleteProject(projectId);
  }
  render();
});

// ---------- 7. Save a todo ----------
todoDialog.addEventListener("close", () => {
  if (todoDialog.returnValue !== "save") return;
  const data = Object.fromEntries(new FormData(todoForm));

  if (activeTodoId) {
    // editing: copy the form values onto the existing object
    Object.assign(todoApp.getTodo(activeProjectId, activeTodoId), data);
  } else {
    todoApp.appendTodo(activeProjectId, data.title, data.dueDate, data.description, data.priority);
  }
  render();
});