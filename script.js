
const KEY = "vgProjectData";

function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#039;"
    })[c]);
}

function renderClientPage() {
    const project = JSON.parse(localStorage.getItem(KEY) || "null");

    if (!project) return;

    const d = project.details || {};

    const setText = (id, value) => {
        const el = document.getElementById(id);
        if (el) el.textContent = value || "Not provided";
    };

    setText("projectName", d.name);
    setText("clientName", d.client);
    setText("mobile", d.mobile);
    setText("dueDate", d.dueDate);
    setText("cost", d.cost ? "₹" + d.cost : "");
    setText("paymentStatus", d.paymentStatus);

    const image = document.getElementById("projectImage");

    if (image && d.image) {
        image.src = d.image;
    }

    // PROJECT WORK STATUS
    const container = document.getElementById("workStatus");

    if (container) {
        if (!project.stages || !project.stages.length) {
            container.innerHTML =
                '<p class="text-muted mb-0">Project stages will appear here soon.</p>';
        } else {
            const finished = project.stages.filter(
                s => s.status === "Finished"
            ).length;

            const progress = Math.round(
                finished / project.stages.length * 100
            );

            container.innerHTML = `
                <div class="mb-4">
                    <div class="d-flex justify-content-between mb-2">
                        <strong>Overall Progress</strong>
                        <strong>${progress}%</strong>
                    </div>
                    <div class="progress" style="height:9px">
                        <div class="progress-bar"
                             style="width:${progress}%; background:#F07818">
                        </div>
                    </div>
                </div>

                ${project.stages.map((stage, index) => {
                    let badge = "secondary";
                    let message = "Not Started";

                    if (stage.status === "Started") {
                        badge = "primary";
                        message = "Work Started";
                    }

                    if (stage.status === "Finished") {
                        badge = "success";
                        message = "Finished";
                    }

                    return `
                        <div class="admin-stage">
                            <div class="d-flex justify-content-between
                                        align-items-center gap-2">
                                <strong>${index + 1}. ${escapeText(stage.name)}</strong>
                                <span class="badge bg-${badge}">
                                    ${message}
                                </span>
                            </div>
                            <p class="text-muted small mt-2 mb-0">
                                ${escapeText(stage.name)} ${message}
                            </p>
                        </div>
                    `;
                }).join("")}
            `;
        }
    }

    // PROJECT DELIVERY
    const delivery = document.getElementById("projectDelivery");

    if (delivery) {
        delivery.classList.toggle("d-none", !project.completed);

        if (project.completed && project.deliveryUrl) {
            const link = document.getElementById("projectLink");
            link.href = project.deliveryUrl;
        }
    }

    // PROJECT CLOSED
    const closedButton = document.getElementById("closedButton");

    if (closedButton) {
        closedButton.disabled = !project.closedUnlocked;
        closedButton.textContent = project.closedUnlocked
            ? "✓ Project Closed"
            : "🔒 Project Closed";

        closedButton.classList.toggle(
            "btn-secondary", !project.closedUnlocked
        );

        closedButton.classList.toggle(
            "btn-orange", project.closedUnlocked
        );
    }
}

// INITIAL LOAD
renderClientPage();

// AUTOMATIC REFRESH WHEN ADMIN UPDATES ANOTHER TAB
window.addEventListener("storage", function(event) {
    if (event.key === KEY) {
        renderClientPage();
    }
});
