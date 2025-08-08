// To-Do List App - Main JavaScript File
// This file contains all the logic for the To-Do List application

// Global variables
let tasks = [];
const STORAGE_KEY = "todoListTasks";

// DOM elements
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const totalTasksElement = document.getElementById("totalTasks");
const completedTasksElement = document.getElementById("completedTasks");
const pendingTasksElement = document.getElementById("pendingTasks");

// Initialize the application
const initializeApp = () => {
  loadTasksFromStorage();
  renderTasks();
  updateStatistics();
  setupEventListeners();
};

// Setup event listeners
const setupEventListeners = () => {
  // Add task button click event
  addTaskBtn.addEventListener("click", addTask);

  // Enter key press in input field
  taskInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
      addTask();
    }
  });

  // Input field focus for better UX
  taskInput.addEventListener("focus", () => {
    taskInput.style.borderColor = "#667eea";
  });

  taskInput.addEventListener("blur", () => {
    taskInput.style.borderColor = "#e1e5e9";
  });
};

// Main function to add a new task
const addTask = () => {
  try {
    const taskText = taskInput.value.trim();

    // Throw error if task is empty
    if (!taskText) {
      throw new Error("Task cannot be empty! Please enter a task description.");
    }

    // Create new task object
    const newTask = {
      id: Date.now(),
      text: taskText,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    // Add task to array using ES6 spread operator
    tasks = [...tasks, newTask];

    // Save to localStorage and update UI
    saveTasksToStorage();
    renderTasks();
    updateStatistics();

    // Clear input field
    taskInput.value = "";
    taskInput.focus();

    // Show success message using SweetAlert2
    Swal.fire({
      icon: "success",
      title: "Task Added!",
      text: "Your task has been successfully added to the list.",
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: "top-end",
    });
  } catch (error) {
    // Handle the error using SweetAlert2
    Swal.fire({
      icon: "error",
      title: "Error!",
      text: error.message,
      confirmButtonText: "OK",
    });
  }
};

// Function to delete a task with confirmation
const deleteTask = (taskId) => {
  // Use SweetAlert2 for confirmation
  Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      // Filter out the task to delete using ES6 filter method
      tasks = tasks.filter((task) => task.id !== taskId);

      // Save to localStorage and update UI
      saveTasksToStorage();
      renderTasks();
      updateStatistics();

      // Show success message
      Swal.fire("Deleted!", "Your task has been deleted.", "success");
    }
  });
};

// Function to toggle task completion status
const toggleTaskComplete = (taskId) => {
  // Use ES6 map method to update the task
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, completed: !task.completed } : task
  );

  // Save to localStorage and update UI
  saveTasksToStorage();
  renderTasks();
  updateStatistics();

  // Show feedback message
  const task = tasks.find((t) => t.id === taskId);
  const message = task.completed
    ? "Task marked as completed!"
    : "Task marked as pending!";
  const icon = task.completed ? "success" : "info";

  Swal.fire({
    icon: icon,
    title: "Status Updated!",
    text: message,
    timer: 1500,
    showConfirmButton: false,
    toast: true,
    position: "top-end",
  });
};

// Recursive function to count completed tasks
const countCompletedTasksRecursive = (tasksArray, index = 0) => {
  // Base case: if we've reached the end of the array
  if (index >= tasksArray.length) {
    return 0;
  }

  // Recursive case: count current task if completed, then recurse
  const currentTaskCount = tasksArray[index].completed ? 1 : 0;
  return currentTaskCount + countCompletedTasksRecursive(tasksArray, index + 1);
};

// Function to render tasks in the DOM
const renderTasks = () => {
  // Clear current list
  taskList.innerHTML = "";

  // Check if there are no tasks
  if (tasks.length === 0) {
    taskList.innerHTML = `
            <div class="empty-state">
                <h3>No tasks yet!</h3>
                <p>Add your first task to get started.</p>
            </div>
        `;
    return;
  }

  // Use ES6 forEach method to render each task
  tasks.forEach((task) => {
    const taskElement = createTaskElement(task);
    taskList.appendChild(taskElement);
  });
};

// Function to create a task element
const createTaskElement = (task) => {
  const li = document.createElement("li");
  li.className = `task-item ${task.completed ? "completed" : ""}`;
  li.dataset.taskId = task.id;

  li.innerHTML = `
        <div class="task-content">
            <span class="task-text">${escapeHtml(task.text)}</span>
        </div>
        <div class="task-actions">
            <button class="btn ${
              task.completed ? "btn-danger" : "btn-success"
            }" 
                    onclick="toggleTaskComplete(${task.id})">
                ${task.completed ? "Undo" : "Complete"}
            </button>
            <button class="btn btn-danger" onclick="deleteTask(${task.id})">
                Delete
            </button>
        </div>
    `;

  return li;
};

// Function to escape HTML to prevent XSS
const escapeHtml = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

// Function to update statistics
const updateStatistics = () => {
  const totalTasks = tasks.length;
  const completedTasks = countCompletedTasksRecursive(tasks);
  const pendingTasks = totalTasks - completedTasks;

  // Update DOM elements
  totalTasksElement.textContent = totalTasks;
  completedTasksElement.textContent = completedTasks;
  pendingTasksElement.textContent = pendingTasks;
};

// LocalStorage functions
const saveTasksToStorage = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    console.error("Error saving tasks to localStorage:", error);
    Swal.fire({
      icon: "error",
      title: "Storage Error",
      text: "Failed to save tasks to local storage.",
      confirmButtonText: "OK",
    });
  }
};

const loadTasksFromStorage = () => {
  try {
    const storedTasks = localStorage.getItem(STORAGE_KEY);
    if (storedTasks) {
      tasks = JSON.parse(storedTasks);
    }
  } catch (error) {
    console.error("Error loading tasks from localStorage:", error);
    Swal.fire({
      icon: "error",
      title: "Storage Error",
      text: "Failed to load tasks from local storage.",
      confirmButtonText: "OK",
    });
    tasks = [];
  }
};

// Utility function to clear all tasks (for testing purposes)
const clearAllTasks = () => {
  Swal.fire({
    title: "Clear All Tasks?",
    text: "This will delete all tasks permanently!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#d33",
    cancelButtonColor: "#3085d6",
    confirmButtonText: "Yes, clear all!",
  }).then((result) => {
    if (result.isConfirmed) {
      tasks = [];
      saveTasksToStorage();
      renderTasks();
      updateStatistics();

      Swal.fire("Cleared!", "All tasks have been deleted.", "success");
    }
  });
};

// Add clear all button to window object for testing
window.clearAllTasks = clearAllTasks;

// Initialize the app when DOM is loaded
document.addEventListener("DOMContentLoaded", initializeApp);

// Show welcome message when app loads
window.addEventListener("load", () => {
  // Check if this is the first time loading the app
  const isFirstLoad = !localStorage.getItem(STORAGE_KEY);

  if (isFirstLoad) {
    Swal.fire({
      icon: "info",
      title: "Welcome to To-Do List App!",
      text: "Start by adding your first task. Your tasks will be saved automatically.",
      confirmButtonText: "Get Started!",
    });
  }
});
