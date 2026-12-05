// =====================================================
// FAMILY BUDGET SYSTEM
// AUTHENTICATION JAVASCRIPT
// =====================================================


// ================= PAGE CHECK =================

document.addEventListener("DOMContentLoaded", function () {

    const currentUser =
        JSON.parse(localStorage.getItem("currentUser"));

    const loginForm =
        document.getElementById("loginForm");

    const registerForm =
        document.getElementById("registerForm");


    // Dashboard page protection
    if (!loginForm && !registerForm) {

        if (!currentUser) {
            window.location.href = "login.html";
        }

        return;
    }


    // Already logged in
    if (currentUser && loginForm) {
        window.location.href = "index.html";
    }

});


// ================= SHOW LOGIN =================

function showLogin() {

    document
        .getElementById("loginBox")
        .classList.remove("hidden");

    document
        .getElementById("registerBox")
        .classList.add("hidden");
}


// ================= SHOW REGISTER =================

function showRegister() {

    document
        .getElementById("loginBox")
        .classList.add("hidden");

    document
        .getElementById("registerBox")
        .classList.remove("hidden");
}


// ================= REGISTER =================

document
    .getElementById("registerForm")
    ?.addEventListener("submit", function (event) {

        event.preventDefault();


        const name =
            document
                .getElementById("registerName")
                .value
                .trim();


        const email =
            document
                .getElementById("registerEmail")
                .value
                .trim()
                .toLowerCase();


        const password =
            document
                .getElementById("registerPassword")
                .value;


        const confirmPassword =
            document
                .getElementById("confirmPassword")
                .value;


        // Password check
        if (password !== confirmPassword) {

            alert("Passwords do not match.");

            return;
        }


        // Existing users
        let users =
            JSON.parse(
                localStorage.getItem("familyUsers")
            ) || [];


        // Check duplicate email
        const alreadyExists =
            users.some(
                user => user.email === email
            );


        if (alreadyExists) {

            alert(
                "This email is already registered. Please login."
            );

            return;
        }


        // New user
        const user = {

            id: Date.now(),

            name: name,

            email: email,

            password: password

        };


        users.push(user);


        localStorage.setItem(
            "familyUsers",
            JSON.stringify(users)
        );


        alert(
            "Account created successfully! 🎉"
        );


        document
            .getElementById("registerForm")
            .reset();


        showLogin();

    });


// ================= LOGIN =================

document
    .getElementById("loginForm")
    ?.addEventListener("submit", function (event) {

        event.preventDefault();


        const email =
            document
                .getElementById("loginEmail")
                .value
                .trim()
                .toLowerCase();


        const password =
            document
                .getElementById("loginPassword")
                .value;


        const users =
            JSON.parse(
                localStorage.getItem("familyUsers")
            ) || [];


        // Find user
        const user =
            users.find(
                u =>
                    u.email === email &&
                    u.password === password
            );


        if (!user) {

            alert(
                "Invalid email or password."
            );

            return;
        }


        // Save current logged-in user
        localStorage.setItem(

            "currentUser",

            JSON.stringify({

                id: user.id,

                name: user.name,

                email: user.email

            })

        );


        window.location.href =
            "index.html";

    });


// ================= LOGOUT =================

function logout() {

    const confirmLogout =
        confirm(
            "Are you sure you want to logout?"
        );


    if (!confirmLogout) {
        return;
    }


    // Remove only login session
    localStorage.removeItem(
        "currentUser"
    );


    // Go to login
    window.location.replace(
        "login.html"
    );

}