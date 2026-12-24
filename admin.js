
const STORAGE_KEY = "vgProjectData";

let project = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
    details: {},
    stages: [],
    completed: false,
    deliveryUrl: "",
    closedUnlocked: false
};

const $ = (id) => document.getElementById(id);


// SAVE DATA
function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
}


// ESCAPE HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// LOAD PROJECT DETAILS
function loadProject() {

    const d = project.details || {};

    $("aProjectName").value = d.name || "";
    $("aClientName").value = d.client || "";
    $("aMobile").value = d.mobile || "";
    $("aDueDate").value = d.dueDate || "";
    $("aCost").value = d.cost || "";
    $("aPaymentStatus").value = d.paymentStatus || "Pending";

    $("deliveryUrl").value = project.deliveryUrl || "";
    $("unlockClosed").checked = !!project.closedUnlocked;

    renderStages();
    renderDelivery();
}


// SAVE PROJECT DETAILS
$("projectForm").addEventListener("submit", async function(e) {

    e.preventDefault();

    project.details = {
        ...project.details,
        name: $("aProjectName").value.trim(),
        client: $("aClientName").value.trim(),
        mobile: $("aMobile").value.trim(),
        dueDate: $("aDueDate").value,
        cost: $("aCost").value,
        paymentStatus: $("aPaymentStatus").value
    };

    const file = $("aProjectImage").files[0];

    if (file) {

        if (!file.type.startsWith("image/")) {
            alert("Please select a valid image.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Choose an image below 2 MB.");
            return;
        }

        try {

            project.details.image = await new Promise((resolve, reject) => {

                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;

                reader.readAsDataURL(file);

            });

        } catch {

            alert("Image upload failed.");
            return;

        }
    }

    saveData();

    $("saveMessage").textContent =
        "Project details saved successfully!";

    $("saveMessage").style.color = "green";

});


// ADD NEW STAGE
$("stageForm").addEventListener("submit", function(e) {

    e.preventDefault();

    if (project.completed) {
        alert("Project is already completed.");
        return;
    }

    const name = $("stageName").value.trim();

    if (!name) return;

    project.stages.push({

        id: Date.now().toString() +
            Math.random().toString(36).slice(2),

        name: name,
        status: "Not Started"

    });

    $("stageName").value = "";

    saveData();
    renderStages();

});


// RENDER STAGES
function renderStages() {

    const container = $("adminStages");

    if (!container) return;

    if (!project.stages.length) {

        container.innerHTML =
            '<p class="text-muted">No project stages added yet.</p>';

        return;
    }

    container.innerHTML = project.stages.map((stage, index) => `

        <div class="admin-stage">

            <div class="d-flex justify-content-between align-items-center gap-2 mb-2">

                <h6>${index + 1}. ${escapeHTML(stage.name)}</h6>

                <span class="stage-status">
                    ${escapeHTML(stage.status)}
                </span>

            </div>

            <div class="stage-actions">

                <button type="button"
                    class="btn btn-sm btn-outline-primary"
                    data-action="start"
                    data-id="${escapeHTML(stage.id)}"
                    ${stage.status !== "Not Started" || project.completed ? "disabled" : ""}>
                    Start
                </button>

                <button type="button"
                    class="btn btn-sm btn-outline-success"
                    data-action="finish"
                    data-id="${escapeHTML(stage.id)}"
                    ${stage.status !== "Started" || project.completed ? "disabled" : ""}>
                    Finish
                </button>

                <button type="button"
                    class="btn btn-sm btn-outline-danger"
                    data-action="delete"
                    data-id="${escapeHTML(stage.id)}">
                    Delete
                </button>

            </div>

        </div>

    `).join("");

}


// HANDLE STAGE BUTTONS
const stagesContainer = $("adminStages");

if (stagesContainer) {

    stagesContainer.addEventListener("click", function(e) {

        const button = e.target.closest("button[data-action]");

        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        const stage = project.stages.find(item => item.id === id);

        if (!stage) return;

        // DELETE STAGE
        if (action === "delete") {

            const confirmDelete = confirm(
                `Are you sure you want to delete "${stage.name}"?`
            );

            if (!confirmDelete) return;

            project.stages = project.stages.filter(
                item => item.id !== id
            );

            // Reset completion if stage is deleted
            project.completed = false;
            project.closedUnlocked = false;
            project.deliveryUrl = "";

            $("deliveryUrl").value = "";
            $("unlockClosed").checked = false;

            saveData();

            renderStages();
            renderDelivery();

            alert("Stage deleted successfully!");

            return;
        }

        // LOCK START AND FINISH AFTER COMPLETION
        if (project.completed) {
            alert("Project is completed.");
            return;
        }

        // START STAGE
        if (action === "start" && stage.status === "Not Started") {

            stage.status = "Started";

        }

        // FINISH STAGE
        else if (action === "finish" && stage.status === "Started") {

            stage.status = "Finished";

        }

        saveData();

        renderStages();

    });

}

// DELETE ENTIRE PROJECT
$("deleteProject").addEventListener("click", function() {

    const confirmDelete = confirm(
        "Are you sure? This will permanently delete all project information, image, stages and delivery link."
    );

    if (!confirmDelete) return;

    // Reset complete project data
    project = {
        details: {},
        stages: [],
        completed: false,
        deliveryUrl: "",
        closedUnlocked: false
    };

    // Save empty project to LocalStorage
    saveData();

    // Clear project form
    $("projectForm").reset();

    // Clear delivery information
    $("deliveryUrl").value = "";

    // Reset closed project checkbox
    $("unlockClosed").checked = false;

    // Clear messages
    $("saveMessage").textContent = "";
    $("deliveryMessage").textContent = "";

    // Refresh admin dashboard
    renderStages();
    renderDelivery();

    alert("Entire project deleted successfully!");

});



// COMPLETE PROJECT
$("completeProject").addEventListener("click", function() {

    const url = $("deliveryUrl").value.trim();

    if (!project.stages.length) {
        alert("Please add project stages first.");
        return;
    }

    if (!project.stages.every(stage => stage.status === "Finished")) {
        alert("Please finish all project stages first.");
        return;
    }

    if (!url) {
        alert("Please enter the project delivery link.");
        return;
    }

    try {

        const parsedUrl = new URL(url);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            throw new Error("Invalid URL");
        }

    } catch {

        alert("Please enter a valid project URL.");
        return;

    }

    project.deliveryUrl = url;
    project.completed = true;

    saveData();

    renderStages();
    renderDelivery();

    alert("Project successfully completed!");

});


// UNLOCK CLOSED PROJECT
$("unlockClosed").addEventListener("change", function() {

    if (!project.completed && this.checked) {

        alert("Complete the project before unlocking.");

        this.checked = false;

        return;
    }

    project.closedUnlocked = this.checked;

    saveData();

    renderDelivery();

});


// DELIVERY STATUS
function renderDelivery() {

    const message = $("deliveryMessage");

    if (project.completed) {

        message.textContent =
            "Project successfully completed. Delivery link is ready.";

        message.style.color = "green";

    } else {

        message.textContent =
            "Project is not completed yet.";

        message.style.color = "#777";

    }

    $("completeProject").disabled = project.completed;

    $("unlockClosed").disabled = !project.completed;

}


// INITIALIZE
loadProject();
