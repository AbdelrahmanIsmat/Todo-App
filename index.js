import {
  bodyElement,
  clearCompletedTasks,
  getCheckboxElement,
  getdeleteIcons,
  inputElement,
  taskListElement,
  themeToggle,
  numberOfItems,
  filterRadios,
} from "./scripts/elements.js";

//------------------------------------------------
// Utilities
//------------------------------------------------
const fecthData = (key) => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : false;
};

const saveToDB = (Key, Data) => {
  localStorage.setItem(Key, JSON.stringify(Data));
};

//------------------------------------------------
// Render Tasks
//------------------------------------------------
const renderTasksList = (tasks) => {
  const listItems = tasks
    .map(
      (task, index) => `
      <li class="TaskList__taskContent${
        task.isCompleted ? " TaskList__taskContent--ischecked" : ""
      }"  
        data-index="${index}"  
        draggable="true">
        <div class="TaskList__checkbox${task.isCompleted ? " is-checked" : ""}" 
          tabindex="0" role="button">
          <img 
            class="TaskList__checkboxImg" 
            src="./images/icon-check.svg" 
            alt="checkmark" 
          /> 
        </div>
        <span class="TaskList__text">${task.value}</span>
        <img 
          src="./images/icon-cross.svg" 
          class="TaskList__deleteIcon" 
          alt="cross-icon"
          tabindex="0"
        />
      </li>`
    )
    .join("");

  taskListElement.innerHTML = `<ul class="TaskList__list">${listItems}</ul>`;
  inputElement.value = "";
};

//------------------------------------------------
// Task Actions
//------------------------------------------------
const updateNumberOfItems = () => {
  const tasks = fecthData("tasks") || [];
  const activeTasks = tasks.filter((task) => !task.isCompleted);
  numberOfItems.textContent = `${activeTasks.length}`;
};

const addTask = () => {
  const taskValue = inputElement.value.trim();
  if (!taskValue) return;

  const tasks = fecthData("tasks") || [];
  tasks.push({ value: taskValue, isCompleted: false });

  saveToDB("tasks", tasks);
  initTaskList(tasks);
  updateNumberOfItems();
};

const toggleTask = (index) => {
  const tasks = fecthData("tasks") || [];
  tasks[index].isCompleted = !tasks[index].isCompleted;
  saveToDB("tasks", tasks);
  initTaskList(tasks);
  updateNumberOfItems();
};

const deleteTask = (index) => {
  const answer = confirm("Are you sure you want to delete this task?");
  if (!answer) return;

  let tasks = fecthData("tasks") || [];
  tasks.splice(index, 1);
  saveToDB("tasks", tasks);
  initTaskList(tasks);
  updateNumberOfItems();
};

//------------------------------------------------
// Drag & Drop
//------------------------------------------------
let dragStartIndex;

const dragStart = (e) => {
  dragStartIndex = +e.target.closest("li").getAttribute("data-index");
};

const dragOver = (e) => {
  e.preventDefault();
};

const dragDrop = (e) => {
  const dragEndIndex = +e.target.closest("li").getAttribute("data-index");
  swapTasks(dragStartIndex, dragEndIndex);
};

const swapTasks = (fromIndex, toIndex) => {
  let tasks = fecthData("tasks") || [];
  const item = tasks.splice(fromIndex, 1)[0];
  tasks.splice(toIndex, 0, item);

  saveToDB("tasks", tasks);
  initTaskList(tasks);
};

//------------------------------------------------
// Init Listeners
//------------------------------------------------
const initTaskListeners = () => {
  getdeleteIcons().forEach((icon, index) => {
    icon.addEventListener("click", () => deleteTask(index));
  });

  getCheckboxElement().forEach((box, index) => {
    box.addEventListener("click", () => toggleTask(index));
  });

  document.querySelectorAll(".TaskList__taskContent").forEach((item) => {
    item.addEventListener("dragstart", dragStart);
    item.addEventListener("dragover", dragOver);
    item.addEventListener("drop", dragDrop);
  });
};

//------------------------------------------------
// Keyboard accessibility
//------------------------------------------------
const initKeyboardControls = () => {
  // Toggle checkbox with Enter or Space
  getCheckboxElement().forEach((box, index) => {
    box.addEventListener("keydown", (e) => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        toggleTask(index);
      }
    });
  });

  // Delete task with Enter or Space
  getdeleteIcons().forEach((icon, index) => {
    icon.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        deleteTask(index);
      }
    });
  });

  // Clear completed tasks with Enter or Space
  clearCompletedTasks.setAttribute("tabindex", "0");
  clearCompletedTasks.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      clearCompletedTasks.click();
    }
  });

  // Filters: select with Enter or Space
  filterRadios.forEach((radio) => {
    radio.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        radio.checked = true;
        radio.dispatchEvent(new Event("change"));
      }
    });
  });
};

//------------------------------------------------
// Filters, Clear, Theme
//------------------------------------------------
clearCompletedTasks.addEventListener("click", () => {
  let tasks = fecthData("tasks") || [];

  const hasCompleted = tasks.some((task) => task.isCompleted);
  if (!hasCompleted) return;

  const answer = confirm("Are you sure you want to clear all completed tasks?");
  if (!answer) return;

  tasks = tasks.filter((task) => !task.isCompleted);
  saveToDB("tasks", tasks);
  initTaskList(tasks);
  updateNumberOfItems();
});

const toggleDarkMode = () => {
  bodyElement.classList.toggle("App--isDark");
  saveToDB("darkModeFlag", bodyElement.classList.contains("App--isDark"));
};
themeToggle.addEventListener("change", toggleDarkMode);

inputElement.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    addTask();
  }
});

filterRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    const tasks = fecthData("tasks") || [];
    let filteredTasks = tasks;

    if (radio.id === "filter-active") {
      filteredTasks = tasks.filter((task) => !task.isCompleted);
    } else if (radio.id === "filter-completed") {
      filteredTasks = tasks.filter((task) => task.isCompleted);
    }

    initTaskList(filteredTasks);
    updateNumberOfItems();
  });
});

//------------------------------------------------
// Init App
//------------------------------------------------
const initTaskList = (tasks = []) => {
  renderTasksList(tasks);
  initTaskListeners();
  initKeyboardControls();
};

const initDataOnStartup = () => {
  fecthData("darkModeFlag") && toggleDarkMode();
  initTaskList(fecthData("tasks") || []);
  updateNumberOfItems();
};

initDataOnStartup();
