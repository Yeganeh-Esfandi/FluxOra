const container = document.querySelector(".container");


// DARK MODE
function toggleDarkMode() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
}

window.onload = () => {
  if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
  }
};

function glassyMode(){
  document.body.classList.toggle("glassy");
  localStorage.setItem("theme", document.body.classList.contains("glassy") ? "glassy" : "light");
}
window.onload = () => {
  const mode = localStorage.getItem("theme-mode");

if(mode === "dark") document.body.classList.add("dark");
if(mode === "glassy") document.body.classList.add("glassy");

};

// TIME
let dateFormat = "MM/DD/YYYY";  
let timeFormat24 = true;        
function updateTime() {
    const now = new Date();
    const days = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    
    
    let dateStr;
    switch(dateFormat){
        case "DD/MM/YYYY":
            dateStr = `${now.getDate().toString().padStart(2,'0')}/${(now.getMonth()+1).toString().padStart(2,'0')}/${now.getFullYear()}`;
            break;
        case "YYYY/MM/DD":
            dateStr = `${now.getFullYear()}/${(now.getMonth()+1).toString().padStart(2,'0')}/${now.getDate().toString().padStart(2,'0')}`;
            break;
        case "MM/DD/YYYY":
        default:
            dateStr = `${(now.getMonth()+1).toString().padStart(2,'0')}/${now.getDate().toString().padStart(2,'0')}/${now.getFullYear()}`;
    }
    
    
    let hours = now.getHours();
    let minutes = now.getMinutes().toString().padStart(2,'0');
    let ampm = "";
    if(!timeFormat24){
        ampm = hours >= 12 ? " PM" : " AM";
        hours = hours % 12 || 12;
    }
    hours = hours.toString().padStart(2,'0');

    const timeStr = `${hours}:${minutes}${ampm}`;

    document.querySelector(".Time").textContent = `${dateStr} ${timeStr} (${days[now.getDay()]})`;
}


setInterval(updateTime, 1000);
updateTime(); 

document.getElementById("dateFormat").addEventListener("change", e => {
    dateFormat = e.target.value;
    updateTime();
});

document.getElementById("timeFormat").addEventListener("change", e => {
    timeFormat24 = e.target.value === "24";
    updateTime();
});


// POPUPS
function closPopOP() {
  document.querySelectorAll("#addStudent, #addCourse, #rmStudent, #rmCourse, #addAlarm, #settings-container")
    .forEach(form => form.style.display = "none");
  container.style.filter = "blur(0px)";
}

function addUser() {
  showPopup("addStudent");
}
function addLesson() {
  showPopup("addCourse");
}
function rmUser() {
  showPopup("rmStudent");
}
function rmLesson() {
  showPopup("rmCourse");
}
function showAlarm() {
  showPopup("addAlarm");
  loadDeletedStudents();
}
function SettingPopop() {
  showPopup("settings-container");
  loadDeletedStudents();
}
function showPopup(id) {
  document.getElementById(id).style.display = "block";
  container.style.filter = "blur(8px)";
}

// ================================
// CRUD ACTIONS
// ================================
function addStudent() {
  let id = document.getElementById("studentId").value;
  let name = document.getElementById("studentName").value;
  fetch(`/cgi-bin/student.cgi?action=addStudent&id=${id}&name=${encodeURIComponent(name)}`)
    .then(r => r.text()).then(t => document.getElementById("output").innerText = t);
}

function addCourse() {
  let id = document.getElementById("courseStudentId").value;
  let course = document.getElementById("courseName").value;
  fetch(`/cgi-bin/student.cgi?action=addCourse&id=${id}&course=${encodeURIComponent(course)}`)
    .then(r => r.text()).then(t => document.getElementById("output").innerText = t);
}

function removeStudent() {
  let id = document.getElementById("removeStudentId").value;
  fetch(`/cgi-bin/student.cgi?action=removeStudent&id=${id}`)
    .then(r => r.text()).then(t => document.getElementById("output").innerText = t);
}

function removeCourse() {
  let id = document.getElementById("removeCourseId").value;
  let course = document.getElementById("removeCourseName").value;
  fetch(`/cgi-bin/student.cgi?action=removeCourse&id=${id}&course=${encodeURIComponent(course)}`)
    .then(r => r.text()).then(t => document.getElementById("output").innerText = t);
}

async function loadDeletedStudents() {
  try {
    const response = await fetch('/cgi-bin/student.cgi?action=showDeleted');
    const deletedStudents = await response.json();

    const ul = document.getElementById('deletedList');
    ul.innerHTML = '';

    deletedStudents.forEach(student => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${student.name}</strong> (ID: ${student.id})`;

      if (Array.isArray(student.courses) && student.courses.length > 0) {
        // استخراج نام درس‌ها از آبجکت‌ها
        const courseNames = student.courses.map(c => c.name);
        li.innerHTML += `<br>Courses: ${courseNames.join(", ")}`;
      }

      ul.appendChild(li);
    });
  } catch (err) {
    console.error(err);
    document.getElementById('deletedList').innerHTML = 'Error loading deleted students';
  }
}


// ================================
// DISPLAY ALL STUDENTS
// ================================
function displayStudents() {
  const box = document.getElementById("output");
  box.style.display = "block";

  fetch("/cgi-bin/student.cgi?action=display")
    .then(r => r.json())
    .then(data => {
      data.sort((a, b) => a.id - b.id);

      const output = data.map(s => {
        const courses = s.courses.length ? s.courses.join(", ") : "";
        return `${s.id}: ${s.name} (${courses})`;
      }).join("\n");

      box.innerText = output;

      box.style.animation = "none";
      box.offsetHeight;
      box.style.animation = "slide-top 0.4s ease";
    });
}

const rootStyles = getComputedStyle(document.documentElement);
const baseColors = [
  rootStyles.getPropertyValue('--primary').trim(),
  rootStyles.getPropertyValue('--primary-light').trim(),
  rootStyles.getPropertyValue('--primary-dark').trim(),
  rootStyles.getPropertyValue('--accent').trim(),
  rootStyles.getPropertyValue('--warning').trim()
];

function getColorForLabel(label, storageKey) {
  let saved = JSON.parse(localStorage.getItem(storageKey) || "{}");

  if (saved[label]) return saved[label];

  const hue = Math.random() * 360;
  const saturation = 65 + Math.random() * 20;
  const lightness = 45 + Math.random() * 15;

  const color = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  saved[label] = color;

  localStorage.setItem(storageKey, JSON.stringify(saved));

  return color;
}

async function fetchAllStudents() {
  const active = await fetch("/cgi-bin/student.cgi?action=getStudents").then(r => r.json());
  const deleted = await fetch("/cgi-bin/student.cgi?action=showDeleted").then(r => r.json());
  deleted.forEach(s => s.status = "deleted");
  active.forEach(s => s.status = "added");
  return [...active, ...deleted];
}

function renderCharts(students) {
  // ======= STUDENT CHART =======
  const pieStudent = document.getElementById("pieChartStudent");
  const studentList = document.querySelector(".studentList");
  if (!pieStudent || !studentList) return;

  // Count added and deleted students
  let added = 0, deleted = 0;
  students.forEach(s => s.status === "deleted" ? deleted++ : added++);

  // Count students by number of courses
  const courseGroups = {};
  students.forEach(s => {
    const c = s.courses.length;
    courseGroups[c] = (courseGroups[c] || 0) + 1;
  });

  const labels = ["Added", "Deleted", ...Object.keys(courseGroups).map(x => x + " Courses")];
  const values = [added, deleted, ...Object.values(courseGroups)];
  const colors = labels.map(label => getColorForLabel(label, "studentColors"));


  // Create percentage list
  let html = "";
  const total = values.reduce((a, b) => a + b, 0);
  labels.forEach((l, i) => {
    const p = ((values[i] / total) * 100).toFixed(1);
    html += `<div style="display:flex;align-items:center;gap:6px;margin:4px 0;">
            <span style="width:12px;height:12px;background:${colors[i]};display:inline-block;border-radius:3px"></span>
            ${l}: ${p}%
        </div>`;
  });
  studentList.innerHTML = html;

  new Chart(pieStudent.getContext("2d"), {
    type: 'pie',
    data: { labels, datasets: [{ data: values, backgroundColor: colors }] },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: { legend: { display: false } }
    }
  });

  
  const pieCourse = document.getElementById("pieChartCourse");
  const courseList = document.querySelector(".courseList");
  if (!pieCourse || !courseList) return;

  
  const activeStudents = students.filter(s => s.status === "added");

  const courseFreq = {};
  activeStudents.forEach(s => s.courses.forEach(c => {
    const name = typeof c === "string" ? c : c.name;
    courseFreq[name] = (courseFreq[name] || 0) + 1;
  }));

  const cLabels = Object.keys(courseFreq);
  const cValues = Object.values(courseFreq);
  const cColors = cLabels.map(label => getColorForLabel(label, "courseColors"));



  const cTotal = cValues.reduce((a, b) => a + b, 0);
  courseList.innerHTML = cLabels.map((l, i) => {
    const p = ((cValues[i] / cTotal) * 100).toFixed(1);
    return `<div style="display:flex;align-items:center;gap:6px;margin:4px 0;">
            <span style="width:12px;height:12px;background:${cColors[i]};display:inline-block;border-radius:3px"></span>
            ${l}: ${p}%
        </div>`;
  }).join('');

  new Chart(pieCourse.getContext("2d"), {
    type: 'pie',
    data: { labels: cLabels, datasets: [{ data: cValues, backgroundColor: cColors }] },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: { legend: { display: false } }
    }
  });
}


window.addEventListener("DOMContentLoaded", async () => {
  try {
    const allStudents = await fetchAllStudents();
    renderCharts(allStudents);
  } catch (e) {
    console.error("Chart load error:", e);
  }
});





const buttons = document.querySelectorAll(".tab-btn");
const contents = document.querySelectorAll(".tab-content");


buttons.forEach(btn => {
  btn.addEventListener("click", () => {
    
    buttons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    
    const tab = btn.getAttribute("data-tab");
    contents.forEach(c => c.classList.remove("active"));
    document.getElementById(tab).classList.add("active");
  });
});

const langMap = {
    en: "English",
    fa: "Persian",
    es: "Spanish",
    ar: "Arabic",
    ru: "Russian",
    zh: "Chinese",
    ja: "Japanese",
    pt: "Portuguese",
    hi: "Hindi",
    bn: "Bengali",
    pa: "Punjabi"
};

document.getElementById("languages").addEventListener("change", function () {
    changeLanguage(this.value);
});

function changeLanguage(lang) {
    const select = document.getElementById("languages");
    const value = select.value;

    const gtFrame = document.querySelector("iframe.goog-te-menu-frame");
    if (gtFrame) {
        const frameDoc = gtFrame.contentDocument || gtFrame.contentWindow.document;
        const items = frameDoc.querySelectorAll(".goog-te-menu2-item span.text");

        items.forEach(item => {
            if (item.textContent.trim().toLowerCase().includes(value.toLowerCase())) {
                item.click();
            }
        });
    } else {
        
        setTimeout(() => changeLanguage(lang), 500);
    }
}



