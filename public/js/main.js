
document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // SIGNUP PAGE
    // =====================================

   const signupForm = document.getElementById("signupForm");

if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("message");

        if (!username || !email || !password) {
            message.textContent = "Please fill in all fields.";
            return;
        }

        message.textContent = "Creating your account...";

        try {
            const response = await fetch("/api/auth/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    email,
                    password
                })
            });

            const contentType = response.headers.get("content-type");

            console.log("Current page:", window.location.href);
            console.log("Request URL:", response.url);
            console.log("Response status:", response.status);
            console.log("Content-Type:", contentType);
            console.log("Redirected:", response.redirected);

            if (!contentType || !contentType.includes("application/json")) {
                throw new Error(
                    `Server returned a non-JSON response (${response.status}). Check the console.`
                );
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Signup failed.");
            }

            message.textContent = "Account created successfully!";

            signupForm.reset();

            window.location.href = "/login.html";

        } catch (error) {
            console.error("Signup error:", error.message);
            message.textContent = error.message;
        }
    });
}

    // =====================================
    // LOGIN PAGE
    // =====================================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const message = document.getElementById("message");

            message.textContent = "Logging in...";

            try {
                const response = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email,
                        password
                    })
                });

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Login failed.");
                }

                sessionStorage.setItem("token", data.token);

                sessionStorage.setItem("user", JSON.stringify(data.user));

                message.textContent = "Login successful!";

                // Open the dashboard
                window.location.href = "dashboard.html";

            } catch (error) {
                message.textContent = error.message;
            }
        });
    }


    // =====================================
    // DASHBOARD PAGE
    // =====================================

    const tutorForm = document.getElementById("tutorForm");

    if (tutorForm) {

        const token = sessionStorage.getItem("token");

        if (!token) {
            window.location.href = "login.html";
            return;
        }

        const savedUser = sessionStorage.getItem("user");

        if (savedUser) {
            const user = JSON.parse(savedUser);

            const dashboardUsername =
                document.getElementById("dashboardUsername");

            const welcomeUsername =
                document.getElementById("welcomeUsername");

            const userAvatar =
                document.getElementById("userAvatar");

            if (dashboardUsername) {
                dashboardUsername.textContent = user.username;
            }

            if (welcomeUsername) {
                welcomeUsername.textContent = user.username;
            }

            if (userAvatar) {
                userAvatar.textContent = user.username.charAt(0).toUpperCase();
            }
        }


        // =====================================
        // AI TUTOR CHAT
        // =====================================

        const chatContainer = document.getElementById("chatContainer");
        const tutorMessage = document.getElementById("tutorMessage");
        const status = document.getElementById("tutorMessageStatus");
        const sendButton = document.getElementById("sendMessageButton");

        function addChatMessage(text, sender) {
            const messageElement = document.createElement("div");

            messageElement.classList.add("chat-message", sender);
            messageElement.textContent = text;

            chatContainer.appendChild(messageElement);

            chatContainer.scrollTop = chatContainer.scrollHeight;

            return messageElement;
        }


        tutorForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const message = tutorMessage.value.trim();

            if (!message) {
                status.textContent = "Please enter a question.";
                return;
            }

            addChatMessage(message, "user-message");

            tutorMessage.value = "";
            status.textContent = "TutorAI is thinking...";

            sendButton.disabled = true;

            const loadingMessage = addChatMessage(
                "TutorAI is preparing your answer...",
                "ai-message"
            );

            try {
                const response = await fetch("/api/tutor/ask", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        message: message
                    })
                });

                const data = await response.json();

                if (response.status === 401) {
                    sessionStorage.removeItem("token");
                    sessionStorage.removeItem("user");

                    window.location.href = "login.html";
                    return;
                }

                if (!response.ok) {
                    throw new Error(data.message || "Unable to get a response.");
                }

                loadingMessage.textContent = data.reply;

                status.textContent = "";

            } catch (error) {
                loadingMessage.textContent = error.message;
                status.textContent = "Something went wrong. Please try again.";

            } finally {
                sendButton.disabled = false;
                tutorMessage.focus();
            }
        });


        // =====================================
        // PROGRAMMING TOPIC BUTTONS
        // =====================================

        const topicButtons = document.querySelectorAll(".topic-button");

        topicButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const topic = button.dataset.topic;

                tutorMessage.value =
                    `Can you help me learn ${topic}? Explain the basics and give me an example.`;

                tutorMessage.focus();
            });
        });


        // =====================================
        // LOGOUT
        // =====================================

        const logoutButton = document.getElementById("logoutButton");

        if (logoutButton) {
            logoutButton.addEventListener("click", () => {
                sessionStorage.removeItem("token");
                sessionStorage.removeItem("user");

                window.location.href = "login.html";
            });
        }
    }

});
