

const { createClient } = supabase;

const SUPERBASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRhemVkdWR1ZnpncmlsZWJjZndwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5ODg1NDIsImV4cCI6MjA4NjU2NDU0Mn0.P15rqx45whq5M60lBfHKSzw38OA-XP8LCQFNTKjnIlQ"
const SUPERBASE_URL="https://tazedudufzgrilebcfwp.supabase.co"

// Create a single supabase client for interacting with your database
const supabaseClient = createClient(SUPERBASE_URL, SUPERBASE_ANON_KEY )


const input = document.querySelector("input");
const addButton = document.querySelector(".input-section button");
const todoList = document.querySelector(".todo-list");

// Load tasks when page opens
document.addEventListener("DOMContentLoaded", loadTasks);

// Add task on button click
addButton.addEventListener("click", addTask);

// Add task on Enter key
input.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        addTask();
    }
});

async function addTask() {
    const taskText = input.value.trim();
    if (taskText === "") return;

    addButton.disabled = true; // disable button

    const { data, error } = await supabaseClient
        .from('todos')
        .insert([{ data: taskText, incomplete: false }])
        .select();

    addButton.disabled = false; // enable again

    if (error) {
        console.log(error);
        return;
    }

    createTaskElement(data[0]);
    input.value = "";
}


 function createTaskElement( task) {
    const li = document.createElement("li");

    // console.log(task.id);
    

    

    li.innerHTML = `
        <span>${task.data}</span>
        <div class="actions">
            <button class="complete">Done</button>
            <button class="edit">Edit</button>
            <button class="delete">Delete</button>
        </div>
    `;

    // Complete task
    li.querySelector(".complete").addEventListener("click", function () {
        li.classList.toggle("completed");
    });

    // Delete task
    li.querySelector(".delete").addEventListener("click", async  function () {
        const response = await supabaseClient
  .from('todos')
  .delete()
  .eq('id', task.id)
        li.remove();
        // removeTask(taskText);
        // console.log(response);
    });
    

    // Edit task
   li.querySelector(".edit").addEventListener("click", async function () {

    // 1️⃣ Take new value from user
    const newTask = prompt("Edit your task:", task.data);

    // 2️⃣ Validation
    if (!newTask || newTask.trim() === "") return;

    // 3️⃣ Update in Supabase
    const { error } = await supabaseClient
        .from('todos')
        .update({ data: newTask })   // 👈 correct column name
        .eq('id', task.id);

    console.log(error, "====> error");

    // 4️⃣ If no error, update UI
    if (!error) {
        li.querySelector("span").textContent = newTask;
        task.data = newTask; // update local object
    }
});



    todoList.appendChild(li);
}

function saveTask(task) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push(task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

async function loadTasks() {

    // Show loading text
    todoList.innerHTML =` <li>
        <div class="loader"></div>
    </li>`;

    const { data, error } = await supabaseClient
        .from('todos')
        .select();

    if (error) {
        todoList.innerHTML = "<li>Error loading tasks</li>";
        console.log(error);
        return;
    }

    todoList.innerHTML = ""; // clear loading

    const tasks = data || [];

    if (tasks.length === 0) {
        todoList.innerHTML = "<li>No tasks yet</li>";
        return;
    }

    tasks.forEach(task => createTaskElement(task));
}


function removeTask(task) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.filter(t => t !== task);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateTask(oldTask, newTask) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.map(t => t === oldTask ? newTask : t);
    localStorage.setItem("tasks", JSON.stringify(tasks));
}
