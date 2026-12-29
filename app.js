
 let tasks = JSON.parse(
    localStorage.getItem("planner_tasks") || "[]"
);

let habits = JSON.parse(
    localStorage.getItem("planner_habits") || "[]"
);

function displayDate() {
    document.getElementById("today-date").textContent =
        new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

function saveTasks() {
    localStorage.setItem("planner_tasks", JSON.stringify(tasks));
    updateAnalytics();
}

function updateStats() {
    const completed = tasks.filter(t => t.done).length;

    document.getElementById("task-count").textContent =
        `${completed}/${tasks.length}`;

    document.getElementById("habit-count").textContent =
        habits.filter(h => h.completedDates.includes(getTodayKey())).length;
}

function renderTasks() {
    const list = document.getElementById("task-list");
    list.innerHTML = "";

    if (tasks.length === 0) {
        list.textContent = "No tasks added yet.";
    }

    tasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveTasks();
            renderTasks();
        });

        const name = document.createElement("span");
        name.textContent = task.name;

        if (task.done) name.style.textDecoration = "line-through";

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.className = "delete-task";

        remove.addEventListener("click", () => {
            tasks = tasks.filter(t => t.id !== task.id);
            saveTasks();
            renderTasks();
        });

        item.append(checkbox, name, remove);
        list.appendChild(item);
    });

    updateStats();
}

document.getElementById("task-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("task-input");
    const name = input.value.trim();

    if (!name) return;

    tasks.push({
        id: Date.now(),
        name: name,
        done: false
    });

    saveTasks();
    input.value = "";
    renderTasks();
});

function startApp() {
    displayDate();
    renderTasks();
}

startApp();

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .catch(error => console.log(error));
    });
}


// ===== 2027 CALENDAR LOGIC =====

let calendarYear = 2027;
let calendarMonth = 0;
let selectedCalendarDate = "2027-01-01";

const monthNames = [
    "January", "February", "March",
    "April", "May", "June",
    "July", "August", "September",
    "October", "November", "December"
];

function formatCalendarDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function renderCalendar() {
    const grid = document.getElementById("calendar-grid");

    document.getElementById("calendar-month").textContent =
        `${monthNames[calendarMonth]} ${calendarYear}`;

    grid.innerHTML = "";

    ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
        .forEach(day => {
            const cell = document.createElement("div");
            cell.className = "calendar-day weekday";
            cell.textContent = day;
            grid.appendChild(cell);
        });

    const firstDay = new Date(
        calendarYear, calendarMonth, 1
    ).getDay();

    const daysInMonth = new Date(
        calendarYear, calendarMonth + 1, 0
    ).getDate();

    for (let i = 0; i < firstDay; i++) {
        grid.appendChild(document.createElement("div"));
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(
            calendarYear, calendarMonth, day
        );

        const dateKey = formatCalendarDate(date);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-day";
        button.textContent = day;

        if (dateKey === selectedCalendarDate) {
            button.classList.add("selected");
        }

        if (tasks.some(task => task.date === dateKey)) {
            button.classList.add("has-task");
        }

        button.addEventListener("click", () => {
            selectedCalendarDate = dateKey;
            renderCalendar();
            renderCalendarTasks();
        });

        grid.appendChild(button);
    }

    renderCalendarTasks();
}

function renderCalendarTasks() {
    const heading = document.getElementById("selected-date");
    const container = document.getElementById("calendar-tasks");

    heading.textContent = new Date(
        selectedCalendarDate + "T12:00:00"
    ).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    container.innerHTML = "";

    const dateTasks = tasks.filter(
        task => task.date === selectedCalendarDate
    );

    dateTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "task-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.done;

        checkbox.addEventListener("change", () => {
            task.done = checkbox.checked;
            saveTasks();
            renderTasks();
            renderCalendar();
        });

        const name = document.createElement("span");
        name.textContent = task.name;

        if (task.done) {
            name.style.textDecoration = "line-through";
        }

       const remove = document.createElement("button");
remove.textContent = "×";
remove.className = "delete-task";

remove.addEventListener("click", () => {
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks();
    renderTasks();
    renderCalendar();
});

item.append(checkbox, name, remove);
container.appendChild(item);    });

    const form = document.createElement("form");
    form.id = "calendar-task-form";

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Add a task for this date...";
    input.required = true;

    const button = document.createElement("button");
    button.type = "submit";
    button.textContent = "+ Add task";

    form.append(input, button);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const name = input.value.trim();
        if (!name) return;

        tasks.push({
            id: Date.now(),
            name: name,
            done: false,
            date: selectedCalendarDate
        });

        saveTasks();
        renderTasks();
        renderCalendar();
    });

    container.appendChild(form);
}

document.getElementById("prev-month").addEventListener("click", () => {
    if (calendarMonth === 0) return;
    calendarMonth--;
    renderCalendar();
});

document.getElementById("next-month").addEventListener("click", () => {
    if (calendarMonth === 11) return;
    calendarMonth++;
    renderCalendar();
});

renderCalendar();

// ===== HABIT TRACKER LOGIC =====

function getTodayKey() {
    return formatCalendarDate(new Date());
}

function saveHabits() {
    localStorage.setItem(
        "planner_habits",
        JSON.stringify(habits)
    );
    updateAnalytics();
}

function renderHabits() {
    const list = document.getElementById("habit-list");
    const today = getTodayKey();

    list.innerHTML = "";

    habits.forEach(habit => {
        const item = document.createElement("div");
        item.className = "habit-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = habit.completedDates.includes(today);

        checkbox.addEventListener("change", () => {
            if (checkbox.checked) {
                habit.completedDates.push(today);
            } else {
                habit.completedDates =
                    habit.completedDates.filter(date => date !== today);
            }

            saveHabits();
            renderHabits();
        });

        const name = document.createElement("span");
        name.textContent = habit.name;

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.className = "habit-delete";

        remove.addEventListener("click", () => {
            habits = habits.filter(h => h.id !== habit.id);
            saveHabits();
            renderHabits();
        });

        item.append(checkbox, name, remove);
        list.appendChild(item);
    });

    const completed = habits.filter(
        habit => habit.completedDates.includes(today)
    ).length;

    const percentage = habits.length
        ? Math.round((completed / habits.length) * 100)
        : 0;

    document.getElementById("habit-percentage").textContent =
        `${percentage}%`;

    document.getElementById("habit-progress-bar").style.width =
        `${percentage}%`;

    updateStats();
}

document.getElementById("habit-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("habit-input");
    const name = input.value.trim();

    if (!name) return;

    habits.push({
        id: Date.now(),
        name: name,
        completedDates: []
    });

    saveHabits();
    input.value = "";
    renderHabits();
});

renderHabits();
// ===== GOALS TRACKER =====

let goals = JSON.parse(
    localStorage.getItem("planner_goals") || "[]"
);

function saveGoals() {
    localStorage.setItem("planner_goals", JSON.stringify(goals));
    updateAnalytics();
}

function renderGoals() {
    const container = document.getElementById("goal-list");
    container.innerHTML = "";

    goals.forEach(goal => {
        const item = document.createElement("div");
        item.className = "goal-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = goal.done;

        checkbox.addEventListener("change", () => {
            goal.done = checkbox.checked;
            saveGoals();
            renderGoals();
        });

        const name = document.createElement("span");
        name.textContent = goal.name;

        if (goal.done) {
            name.style.textDecoration = "line-through";
        }

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.className = "delete-task";

        remove.addEventListener("click", () => {
            goals = goals.filter(g => g.id !== goal.id);
            saveGoals();
            renderGoals();
        });

        item.append(checkbox, name);

        if (goal.date) {
            const date = document.createElement("small");
            date.textContent = goal.date;
            item.appendChild(date);
        }

        item.appendChild(remove);
        container.appendChild(item);
    });

    const completed = goals.filter(goal => goal.done).length;

    const percentage = goals.length
        ? Math.round((completed / goals.length) * 100)
        : 0;

    document.getElementById("goals-percentage").textContent =
        `${percentage}%`;

    document.getElementById("goals-progress-bar").style.width =
        `${percentage}%`;
}

document.getElementById("goal-form").addEventListener("submit", event => {
    event.preventDefault();

    const input = document.getElementById("goal-input");
    const dateInput = document.getElementById("goal-date");

    const name = input.value.trim();

    if (!name) return;

    goals.push({
        id: Date.now(),
        name: name,
        date: dateInput.value,
        done: false
    });

    saveGoals();
    input.value = "";
    dateInput.value = "";

    renderGoals();
});

renderGoals();
// ===== JOURNAL SYSTEM =====

let journalEntries = JSON.parse(
    localStorage.getItem("planner_journal") || "[]"
);


function saveJournal() {
    localStorage.setItem(
        "planner_journal",
        JSON.stringify(journalEntries)
    );

    updateAnalytics();
}

function renderJournal() {
    const container = document.getElementById("journal-list");
    container.innerHTML = "";

    journalEntries
        .slice()
        .sort((a, b) => b.id - a.id)
        .forEach(entry => {
            const card = document.createElement("div");
            card.className = "journal-entry";

            const heading = document.createElement("h3");
            heading.textContent = entry.date + " | " + entry.mood;

            card.appendChild(heading);

            const sections = [
                ["Achievement", entry.achievement],
                ["What I Learned", entry.learning],
                ["Reflection", entry.reflection]
            ];

            sections.forEach(([title, content]) => {
                if (!content) return;

                const paragraph = document.createElement("p");
                paragraph.textContent = title + ": " + content;
                card.appendChild(paragraph);
            });

            const remove = document.createElement("button");
            remove.textContent = "Delete";
            remove.className = "delete-task";

            remove.addEventListener("click", () => {
                journalEntries = journalEntries.filter(
                    item => item.id !== entry.id
                );

                saveJournal();
                renderJournal();
            });

            card.appendChild(remove);
            container.appendChild(card);
        });
}

document.getElementById("journal-date").value =
    new Date().toLocaleDateString("en-CA");

document.getElementById("journal-form").addEventListener(
    "submit",
    event => {
        event.preventDefault();

        const entry = {
            id: Date.now(),
            date: document.getElementById("journal-date").value,
            mood: document.getElementById("journal-mood").value,
            achievement: document.getElementById("journal-achievement").value.trim(),
            learning: document.getElementById("journal-learning").value.trim(),
            reflection: document.getElementById("journal-reflection").value.trim()
        };

        journalEntries.push(entry);

        saveJournal();
        event.target.reset();

        document.getElementById("journal-date").value =
            new Date().toLocaleDateString("en-CA");

        renderJournal();
    }
);

renderJournal();

// ===== GROWTH DASHBOARD =====

// ===== ADVANCED ANALYTICS =====

function updateAdvancedAnalytics(history) {
    const today = getTodayKey();

    const completedTasks = tasks.filter(
        task => task.done
    ).length;

    const completedHabits = habits.filter(
        habit => habit.completedDates.includes(today)
    ).length;

    const completedGoals = goals.filter(
        goal => goal.done
    ).length;

    const activeDays = Object.keys(history).filter(
        date => history[date] !== null
    ).length;

    document.getElementById("analytics-tasks-done")
        .textContent = completedTasks;

    document.getElementById("analytics-habits-done")
        .textContent = completedHabits;

    document.getElementById("analytics-goals-done")
        .textContent = completedGoals;

    document.getElementById("analytics-active-days")
        .textContent = activeDays;
}
function updateAnalytics() {
    const today = getTodayKey();

    const taskRate = tasks.length
        ? Math.round(
            tasks.filter(t => t.done).length / tasks.length * 100
        )
        : 0;

    const habitRate = habits.length
        ? Math.round(
            habits.filter(h => h.completedDates.includes(today)).length
            / habits.length * 100
        )
        : 0;

    const goalRate = goals.length
        ? Math.round(
            goals.filter(g => g.done).length / goals.length * 100
        )
        : 0;

    document.getElementById("growth-tasks").textContent =
        taskRate + "%";

    document.getElementById("growth-habits").textContent =
        habitRate + "%";

    document.getElementById("growth-goals").textContent =
        goalRate + "%";

    document.getElementById("growth-journal").textContent =
        journalEntries.length;

    // Save today's activity snapshot
    const history = JSON.parse(
        localStorage.getItem("planner_activity_history") || "{}"
    );

    history[today] = {
        taskRate,
        habitRate,
        goalRate,
        journalCount: journalEntries.filter(
            entry => entry.date === today
        ).length
    };
    localStorage.setItem(
        "planner_activity_history",
        JSON.stringify(history)
    );
updateAdvancedAnalytics(history);
    renderGrowthGraph();
    renderActivityHeatmap();

}


// ===== ANIMATED GROWTH GRAPH =====

function renderGrowthGraph() {
    const container = document.getElementById("growth-chart");
    const summary = document.getElementById("growth-summary");

    if (!container || !summary) return;

    const history = JSON.parse(
        localStorage.getItem("planner_activity_history") || "{}"
    );

    const period = Number(
        document.getElementById("growth-period").value
    ) || 7;

    const points = [];

    for (let i = period - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = formatCalendarDate(date);
        const record = history[key];

        let score = null;

        if (record) {
            score = Math.round(
                (record.taskRate + record.habitRate +
                 record.goalRate) / 3
            );
        } else {
            const completed = habits.filter(
                h => h.completedDates.includes(key)
            ).length;

            const journalCount = journalEntries.filter(
                entry => entry.date === key
            ).length;

            if (completed > 0 || journalCount > 0) {
                const habitRate = habits.length
                    ? completed / habits.length * 100
                    : 0;

                score = Math.round(
                    habits.length && journalCount
                        ? (habitRate + 100) / 2
                        : habits.length
                            ? habitRate
                            : 100
                );
            }
        }

        points.push({
            date: key,
            score
        });
    }

    const valid = points.filter(p => p.score !== null);

    if (!valid.length) {
        container.innerHTML =
            "<p>No activity recorded yet. Start building your history!</p>";
        summary.textContent = "Your growth journey starts today.";
        return;
    }

    const width = 700;
    const height = 230;
    const left = 35;
    const right = 20;
    const top = 20;
    const bottom = 35;

    const chartWidth = width - left - right;
    const chartHeight = height - top - bottom;

    const coords = points.map((p, i) => ({
        ...p,
        x: left + i * chartWidth / Math.max(period - 1, 1),
        y: p.score === null
            ? null
            : top + chartHeight * (1 - p.score / 100)
    }));

    const linePoints = coords
        .filter(p => p.score !== null)
        .map(p => `${p.x},${p.y}`)
        .join(" ");

    const circles = coords
        .filter(p => p.score !== null)
        .map(p =>
            `<circle cx="${p.x}" cy="${p.y}" r="5"
                fill="#43C8FF" stroke="#FFFFFF"
                stroke-width="2"/>`
        ).join("");

    const labels = coords
        .filter((p, i) =>
            p.score !== null &&
            (i % Math.ceil(period / 7) === 0 || i === period - 1)
        )
        .map(p => {
            const label = p.date.slice(5);
            return `<text x="${p.x}" y="${height - 8}"
                text-anchor="middle" fill="#9CA3AF"
                font-size="12">${label}</text>`;
        }).join("");

    container.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}"
             width="100%" role="img"
             aria-label="Daily activity growth graph">

            <defs>
                <linearGradient id="growthGradient"
                    x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%"
                        stop-color="#35C8FF" stop-opacity=".3"/>
                    <stop offset="100%"
                        stop-color="#35C8FF" stop-opacity="0"/>
                </linearGradient>
            </defs>

            ${[0, 25, 50, 75, 100].map(value => {
                const y = top + chartHeight * (1 - value / 100);
                return `
                    <line x1="${left}" y1="${y}"
                        x2="${width - right}" y2="${y}"
                        stroke="#394354" stroke-dasharray="4 6"/>
                    <text x="3" y="${y + 4}"
                        fill="#9CA3AF" font-size="11">
                        ${value}
                    </text>`;
            }).join("")}

            <polyline points="${linePoints}"
                fill="none" stroke="#35C8FF"
                stroke-width="4" stroke-linecap="round"
                stroke-linejoin="round"
                stroke-dasharray="2000"
                stroke-dashoffset="2000">
                <animate attributeName="stroke-dashoffset"
                    from="2000" to="0" dur="1.5s"
                    fill="freeze"/>
            </polyline>

            ${circles}
            ${labels}
        </svg>
    `;

    const average = Math.round(
        valid.reduce((sum, p) => sum + p.score, 0) / valid.length
    );

    summary.textContent =
        `Average activity: ${average}% • ${valid.length} active days recorded`;
}

// ===== ACTIVITY HEATMAP =====

function renderActivityHeatmap() {
    const container = document.getElementById("activity-heatmap");

    if (!container) return;

    const history = JSON.parse(
        localStorage.getItem("planner_activity_history") || "{}"
    );

    let html = "";

    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = formatCalendarDate(date);
        const record = history[key];

        const habitDone = habits.some(
            h => h.completedDates.includes(key)
        );

        const journalDone = journalEntries.some(
            entry => entry.date === key
        );

        const active = record || habitDone || journalDone;

        const level = record
            ? Math.round(
                (record.taskRate + record.habitRate +
                 record.goalRate) / 3
            )
            : active ? 25 : 0;

        const opacity = level
            ? Math.max(0.25, level / 100)
            : 0.08;

        html += `
            <div title="${key}: ${level}% activity"
                style="
                    width: 13px;
                    height: 13px;
                    border-radius: 3px;
                    background: rgba(53,200,255,${opacity});
                ">
            </div>
        `;
    }

    container.innerHTML = `
        <div style="
            display:grid;
            grid-template-columns:repeat(10, 1fr);
            gap:7px;
        ">
            ${html}
        </div>
        <p style="font-size:12px; opacity:.65; margin-top:12px">
            Last 30 days • Brighter cells indicate more activity
        </p>
    `;
}

// ===== GRAPH PERIOD SWITCH =====

document.getElementById("growth-period")
    .addEventListener("change", renderGrowthGraph);


// ===== WATER TRACKER =====

let waterState = JSON.parse(
    localStorage.getItem("planner_water") || "null"
);

const waterToday = new Date().toLocaleDateString("en-CA");

if (!waterState || waterState.date !== waterToday) {
    waterState = {
        date: waterToday,
        amount: 0,
        history: []
    };
}

function saveWater() {
    localStorage.setItem(
        "planner_water",
        JSON.stringify(waterState)
    );

    renderWater();
}

function renderWater() {
    const amount = waterState.amount;
    const target = 2.5;
    const percentage = Math.min(
        100,
        Math.round((amount / target) * 100)
    );

    document.getElementById("water-current").textContent =
        amount.toFixed(2) + " L";
    document.getElementById("water-progress").style.width =
    percentage + "%";
    document.getElementById("water-percentage").textContent =
        percentage + "%";

    document.getElementById("water-fill").style.height =
        percentage + "%";

    const message = document.getElementById("water-message");

    if (amount >= target) {
        message.textContent = "Daily hydration target reached!";
    } else if (amount > 0) {
        message.textContent =
            (target - amount).toFixed(2) + " L remaining today.";
    } else {
        message.textContent = "Start tracking your hydration.";
    }
}

document.querySelectorAll("[data-water]").forEach(button => {
    button.addEventListener("click", () => {
        const value = Number(button.dataset.water);

        if (!Number.isFinite(value) || value <= 0) return;

        waterState.history.push(value);
        waterState.amount = Math.round(
            (waterState.amount + value) * 100
        ) / 100;

        saveWater();
    });
});

document.getElementById("water-undo")
    .addEventListener("click", () => {
        const lastAmount = waterState.history.pop();

        if (lastAmount === undefined) return;

        waterState.amount = Math.max(
            0,
            Math.round((waterState.amount - lastAmount) * 100) / 100
        );

        saveWater();
    });

renderWater();

// ===================================
// DAILY FOCUS SYSTEM
// ===================================

const focusStorageKey = "planner_focus_data";

let focusHistory = JSON.parse(
    localStorage.getItem(focusStorageKey) || "{}"
);

function getTodayPriorities() {
    const today = getTodayKey();

    if (!Array.isArray(focusHistory[today])) {
        focusHistory[today] = [];
    }

    return focusHistory[today];
}

function saveFocus() {
    localStorage.setItem(
        focusStorageKey,
        JSON.stringify(focusHistory)
    );
    renderFocus();
}

function renderFocus() {
    const list = document.getElementById("focus-list");
    const priorities = getTodayPriorities();

    list.innerHTML = "";

    priorities.forEach(priority => {
        const item = document.createElement("div");
        item.className = "focus-item";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = priority.done;

        checkbox.addEventListener("change", () => {
            priority.done = checkbox.checked;
            saveFocus();
        });

        const name = document.createElement("span");
        name.textContent = priority.text;

        if (priority.done) {
            name.classList.add("focus-completed");
        }

        const remove = document.createElement("button");
        remove.textContent = "×";
        remove.className = "focus-delete";

        remove.addEventListener("click", () => {
            focusHistory[getTodayKey()] =
                getTodayPriorities().filter(
                    p => p.id !== priority.id
                );

            saveFocus();
        });

        item.append(checkbox, name, remove);
        list.appendChild(item);
    });

    const completed = priorities.filter(p => p.done).length;
    const total = priorities.length;

    document.getElementById("focus-count").textContent =
        `${completed}/${total}`;

    document.getElementById("focus-progress-bar").style.width =
        (total ? completed / total * 100 : 0) + "%";

    document.getElementById("focus-progress-text").textContent =
        total === 0
            ? "Your mission starts here."
            : completed === total
                ? "All priorities completed. Excellent work!"
                : `${total - completed} priorities remaining. Keep going.`;

    document.getElementById("focus-input").disabled =
        total >= 3;

    document.querySelector("#focus-form button").disabled =
        total >= 3;
}

document.getElementById("focus-form")
    .addEventListener("submit", event => {
        event.preventDefault();

        const input = document.getElementById("focus-input");
        const text = input.value.trim();
        const priorities = getTodayPriorities();

        if (!text || priorities.length >= 3) return;

        priorities.push({
            id: Date.now(),
            text,
            done: false
        });

        input.value = "";
        saveFocus();
    });

renderFocus();
// =====================================

// =====================================
// PREMIUM NAVIGATION SYSTEM
// =====================================

const navButtons = document.querySelectorAll(
    ".navigation .nav-item[data-target]"
);

const moreButton = document.getElementById("more-nav");
const moreMenu = document.getElementById("nav-more-menu");

function navigateToSection(targetId, activeButton) {
    const section = document.getElementById(targetId);

    if (!section) return;

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    navButtons.forEach(button => {
        button.classList.remove("active");
    });

    if (activeButton) {
        activeButton.classList.add("active");
    }

    moreMenu.hidden = true;
}

navButtons.forEach(button => {
    button.addEventListener("click", () => {
        if (button.id === "more-nav") {
            moreMenu.hidden = !moreMenu.hidden;
            return;
        }

        navigateToSection(
            button.dataset.target,
            button
        );
    });
});

moreMenu.querySelectorAll("[data-target]").forEach(button => {
    button.addEventListener("click", () => {
        navigateToSection(button.dataset.target, moreButton);
    });
});
moreButton.addEventListener("click", () => {
    moreMenu.hidden = !moreMenu.hidden;
});
