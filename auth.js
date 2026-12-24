
// VG PROJECTS - DEMO AUTHENTICATION

const ADMIN_EMAIL = "vamsinaidana@gmail.com";
const ADMIN_PASSWORD = "admin@123";

const AUTH_KEY = "vgAdminLoggedIn";

window.VGAuth = {

    isLoggedIn() {
        return localStorage.getItem(AUTH_KEY) === "true";
    },

    requireLogin() {
        const loginScreen = document.getElementById("loginScreen");
        const protectedContent = document.getElementById("protectedContent");

        if (!loginScreen || !protectedContent) return false;

        if (this.isLoggedIn()) {
            loginScreen.classList.add("d-none");
            protectedContent.classList.remove("d-none");
            return true;
        }

        loginScreen.classList.remove("d-none");
        protectedContent.classList.add("d-none");
        return false;
    },

    logout() {
        localStorage.removeItem(AUTH_KEY);
        window.location.reload();
    }
};

// LOGIN FORM
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("loginForm");

    if (!form) return;

    VGAuth.requireLogin();

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const error = document.getElementById("loginError");

        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {

            localStorage.setItem(AUTH_KEY, "true");

            error.textContent = "";

            VGAuth.requireLogin();

            // Refresh page to initialize protected page scripts
            window.location.reload();

        } else {
            error.textContent = "Invalid email or password!";
        }
    });
});
