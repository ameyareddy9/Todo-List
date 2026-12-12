class project {
    constructor(name) {
        this.name = name;
    }
    #todoList = [];

    appendTodo(todo) {
        this.#todoList.push(todo);
    }
    deleteTodo(todo) {
        todoList = this.#todoList.filter(item => item.id != todo.id);
    }
}

class todo {
    constructor(title, dueDate, description, priority) {
        this.title = title;
        this.dueDate = dueDate;
        this.description = description;
        this.priority = priority;
    }
    checked = false;
    #id = crypto.randomUUID(); 
}