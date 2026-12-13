class project {
    
    constructor(name) {
        this.name = name;
    }
    #todoList = [];
    #id = crypto.randomUUID();

    get id() {
        return this.#id;
    }

    get todos() {
        return this.#todoList;
    }

    getTodo(todoId) {
        return this.#todoList.find(item => item.id === todoId);
    }

    appendTodo(todo) {
        this.#todoList.push(todo);
    }

    deleteTodo(todoId) {
        this.#todoList = this.#todoList.filter(item => item.id !== todoId);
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

    get id() {
        return this.#id;
    }
}

const todoApp = (() => {
    let projects = [];
    projects.push(new project("Default"));

    const appendProject = (projectName) => {
        projects.push(new project(projectName));
    }

    const getProject = (projectId) => {
        return projects.find(p => p.id === projectId)
    }

    const appendTodo = (projectId, title, dueDate, description, priority) => {
        getProject(projectId).appendTodo(new todo(title, dueDate, description, priority));
    }

    const getTodo = (projectId, todoId) => {
        return getProject(projectId).getTodo(todoId);
    }

    const getTodoList = (projectId) => {
        return [...getProject(projectId).todos];
    }

    const deleteProject = (projectId) => {
        projects = projects.filter(p => p.id !== projectId);
    }

    const deleteTodo = (projectId, todoId) => {
        getProject(projectId).deleteTodo(todoId);
    }

    const getAllProjects = () => [...projects];

    return {appendProject, getProject, appendTodo, getTodo, getAllProjects, getTodoList, deleteProject, deleteTodo};
})();

export {todoApp};