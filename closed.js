
const CLOSED_STORAGE_KEY = "vgProjectData";

function escapeClosedHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function renderClosedProject() {

    if (!window.VGAuth || !VGAuth.isLoggedIn()) return;

    const container = document.getElementById("closedProjectData");

    if (!container) return;

    const project = JSON.parse(
        localStorage.getItem(CLOSED_STORAGE_KEY) || "null"
    );

    if (!project || !project.completed || !project.closedUnlocked) {
        container.innerHTML = `
            <div class="alert alert-warning">
                <h5>Closed Project Not Available</h5>
                <p class="mb-0">
                    This project has not been completed or unlocked by Admin yet.
                </p>
            </div>
        `;
        return;
    }

    const details = project.details || {};

    const projectName = details.projectName || details.aProjectName || "N/A";
    const clientName = details.clientName || details.aClientName || "N/A";
    const mobile = details.mobile || details.aMobile || "N/A";
    const dueDate = details.dueDate || details.aDueDate || "N/A";
    const cost = details.cost || details.aCost || "N/A";
    const paymentStatus =
        details.paymentStatus || details.aPaymentStatus || "N/A";

    const image =
        details.image || details.projectImage || project.image || "";

    const stages = project.stages || [];

    const safeDeliveryUrl = (() => {
        try {
            const url = new URL(project.deliveryUrl);
            return ["http:", "https:"].includes(url.protocol)
                ? url.href
                : "";
        } catch {
            return "";
        }
    })();

    const imageHTML = image
        ? `<img src="${escapeClosedHTML(image)}"
                alt="Project image"
                class="img-fluid rounded-3"
                style="width:100%;max-height:320px;object-fit:cover;">`
        : `<div class="bg-light rounded-3 p-5 text-center text-muted">
                No project image available
           </div>`;

    const stageHTML = stages.length
        ? stages.map((stage, index) => `
            <div class="d-flex justify-content-between align-items-center
                        border-bottom py-3 gap-3">
                <div>
                    <strong>${index + 1}. ${escapeClosedHTML(stage.name)}</strong>
                </div>
                <span class="badge ${
                    stage.status === "Finished"
                        ? "bg-success"
                        : stage.status === "Started"
                            ? "bg-primary"
                            : "bg-secondary"
                }">
                    ${escapeClosedHTML(stage.status || "Not Started")}
                </span>
            </div>
        `).join("")
        : `<p class="text-muted">No work stages recorded.</p>`;

    container.innerHTML = `
        <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <div class="row g-4">

                <div class="col-lg-7">
                    <h4 class="fw-bold mb-4">Project Information</h4>

                    <div class="row g-3">
                        <div class="col-md-6">
                            <small class="text-muted">Project Name</small>
                            <h6>${escapeClosedHTML(projectName)}</h6>
                        </div>

                        <div class="col-md-6">
                            <small class="text-muted">Client Name</small>
                            <h6>${escapeClosedHTML(clientName)}</h6>
                        </div>

                        <div class="col-md-6">
                            <small class="text-muted">Mobile Number</small>
                            <h6>${escapeClosedHTML(mobile)}</h6>
                        </div>

                        <div class="col-md-6">
                            <small class="text-muted">Project Due Date</small>
                            <h6>${escapeClosedHTML(dueDate)}</h6>
                        </div>

                        <div class="col-md-6">
                            <small class="text-muted">Project Cost</small>
                            <h6>${escapeClosedHTML(cost)}</h6>
                        </div>

                        <div class="col-md-6">
                            <small class="text-muted">Payment Status</small>
                            <h6>${escapeClosedHTML(paymentStatus)}</h6>
                        </div>
                    </div>
                </div>

                <div class="col-lg-5">
                    <h4 class="fw-bold mb-3">Project Image</h4>
                    ${imageHTML}
                </div>

            </div>
        </div>

        <div class="card border-0 shadow-sm rounded-4 p-4 mb-4">
            <h4 class="fw-bold mb-3">Complete Work History</h4>
            ${stageHTML}
        </div>

        <div class="card border-0 shadow-sm rounded-4 p-4">
            <h4 class="fw-bold mb-2">Final Project Delivery</h4>

            <p class="text-success fw-semibold">
                ✓ Project Successfully Completed
            </p>

            ${
                safeDeliveryUrl
                    ? `<a href="${escapeClosedHTML(safeDeliveryUrl)}"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="btn btn-orange">
                          Open Delivered Project
                       </a>`
                    : `<p class="text-muted">No valid delivery link available.</p>`
            }
        </div>
    `;
}

document.addEventListener("DOMContentLoaded", renderClosedProject);
