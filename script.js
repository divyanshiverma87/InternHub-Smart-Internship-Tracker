// ================= Select Elements =================

const company = document.getElementById("company");
const role = document.getElementById("role");
const status = document.getElementById("status");
const deadline = document.getElementById("deadline");
const locationInput = document.getElementById("location");

const addBtn = document.querySelector(".add-btn");
const saveBtn = document.getElementById("save-btn");
const formSection = document.querySelector(".form-section");
const tableBody = document.getElementById("internship-list");
const search = document.getElementById("search");
const applicationsCount = document.getElementById("applications-count");
const interviewsCount = document.getElementById("interviews-count");
const selectedCount = document.getElementById("selected-count");
const rejectedCount = document.getElementById("rejected-count");
const darkBtn = document.getElementById("dark-btn");
const lightBtn = document.getElementById("light-btn");
const sort = document.getElementById("sort");
const exportBtn = document.getElementById("export-btn");
const toast = document.getElementById("toast");

// ================= Variables =================

let internships = [];
let editIndex = -1;

// ================= Load Local Storage =================

if (localStorage.getItem("internships")) {
    internships = JSON.parse(localStorage.getItem("internships"));
}

// ================= Hide Form Initially =================

formSection.style.display = "none";

// ================= Show / Hide Form =================

addBtn.onclick = function () {

    if (formSection.style.display === "none") {
        formSection.style.display = "block";
    } else {
        formSection.style.display = "none";
    }

};

// ================= Display Data =================

function displayInternships() {

    tableBody.innerHTML = "";

    for (let i = 0; i < internships.length; i++) {

        const row = document.createElement("tr");
        const today = new Date();
        const deadlineDate = new Date(internships[i].deadline);

        const difference =(deadlineDate - today) / (1000 * 60 * 60 * 24);

    row.innerHTML = `
        <td>${internships[i].company}</td>
        <td>${internships[i].role}</td>

        <td>
        <span class="status-badge ${internships[i].status.toLowerCase()}">
            ${internships[i].status}
        </span>
    </td>

    <td>
        ${new Date(internships[i].deadline).toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            year: "numeric"
        })}
    </td>

    <td>${internships[i].location}</td>

    <td>
        <button class="edit-btn" data-index="${i}">
            Edit
        </button>

        <button class="delete-btn" data-index="${i}">
            Delete
        </button>
    </td>
`;
        if (difference >= 0 && difference <= 3) {

            row.classList.add("deadline-soon");

        }

        tableBody.appendChild(row);

    }

}

displayInternships();
updateDashboard();
function updateDashboard() {

    applicationsCount.innerText = internships.length;

    let interviews = 0;
    let selected = 0;
    let rejected = 0;

    for (let i = 0; i < internships.length; i++) {

        if (internships[i].status === "Interview") {
            interviews++;
        }

        if (internships[i].status === "Selected") {
            selected++;
        }

        if (internships[i].status === "Rejected") {
            rejected++;
        }

    }

    interviewsCount.innerText = interviews;
    selectedCount.innerText = selected;
    rejectedCount.innerText = rejected;

}
// ================= Save Internship =================

saveBtn.onclick = function () {

    if (
        company.value.trim() === "" ||
        role.value.trim() === "" ||
        deadline.value === "" ||
        locationInput.value.trim() === ""
    ) {
        alert("Please fill all fields!");
        return;
    }

    const internship = {
        company: company.value,
        role: role.value,
        status: status.value,
        deadline: deadline.value,
        location: locationInput.value
    };

    if (editIndex === -1) {
        internships.push(internship);
    } else {
        internships[editIndex] = internship;
        editIndex = -1;
    }

    localStorage.setItem("internships", JSON.stringify(internships));

    displayInternships();
    updateDashboard();

    company.value = "";
    role.value = "";
    status.selectedIndex = 0;
    deadline.value = "";
    locationInput.value = "";

    formSection.style.display = "none";

    showToast("Internship Saved Successfully!");

};

// ================= Edit & Delete =================

tableBody.onclick = function (event) {

    const index = event.target.dataset.index;

    if (event.target.classList.contains("delete-btn")) {

        internships.splice(index, 1);

        localStorage.setItem(
            "internships",
            JSON.stringify(internships)
        );

        displayInternships();
        updateDashboard();
    }

    if (event.target.classList.contains("delete-btn")) {

    let confirmDelete = confirm("Are you sure you want to delete this internship?");

    if (confirmDelete) {

        internships.splice(index, 1);

        localStorage.setItem(
            "internships",
            JSON.stringify(internships)
        );

        displayInternships();
        updateDashboard();
        showToast("Internship Deleted Successfully!","delete");

        }

    }
}
// ================= Search =================

search.onkeyup = function () {

    let value = search.value.toLowerCase();

    const rows = tableBody.getElementsByTagName("tr");

    for (let i = 0; i < rows.length; i++) {

        if (
            rows[i].innerText.toLowerCase().includes(value)
        ) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }

    }

};
// ================= Dark Mode =================

darkBtn.onclick = function () {

    document.body.classList.add("dark-mode");

};

lightBtn.onclick = function () {

    document.body.classList.remove("dark-mode");

};
sort.onchange = function () {

    if (sort.value === "company") {

        internships.sort(function (a, b) {
            return a.company.localeCompare(b.company);
        });

    }

    else if (sort.value === "deadline") {

        internships.sort(function (a, b) {
            return new Date(a.deadline) - new Date(b.deadline);
        });

    }

    else if (sort.value === "status") {

        internships.sort(function (a, b) {
            return a.status.localeCompare(b.status);
        });

    }

    displayInternships();
    updateDashboard();

};
exportBtn.onclick = function () {

    let csv = "Company,Role,Status,Deadline,Location\n";

    for (let i = 0; i < internships.length; i++) {

        csv +=
            internships[i].company + "," +
            internships[i].role + "," +
            internships[i].status + "," +
            internships[i].deadline + "," +
            internships[i].location + "\n";

    }

    const blob = new Blob([csv], {
        type: "text/csv"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "internships.csv";

    link.click();
    showToast("CSV Downloaded Successfully!");

};
function showToast(message, type) {

    toast.innerText = message;

    toast.className = "toast";

    if (type === "success") {
        toast.classList.add("success");
    }

    if (type === "delete") {
        toast.classList.add("delete");
    }

    if (type === "export") {
        toast.classList.add("export");
    }

    toast.classList.add("show");

    setTimeout(function () {
        toast.classList.remove("show");
    }, 2000);

}