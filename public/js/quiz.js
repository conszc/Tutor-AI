
document.addEventListener("DOMContentLoaded", () => {

    const token = sessionStorage.getItem("token");

    if (!token) {
        window.location.href = "/login.html";
        return;
    }

    const setupForm = document.getElementById("quizSetupForm");
    const quizForm = document.getElementById("quizForm");
    const questionsContainer = document.getElementById("quizQuestions");
    const status = document.getElementById("quizStatus");
    const results = document.getElementById("quizResults");
    const scoreDisplay = document.getElementById("quizScore");
    const feedback = document.getElementById("quizFeedback");
    const generateButton = document.getElementById("generateQuizButton");
    const submitButton = document.getElementById("submitQuizButton");

    let questions = [];

    // Generate a new quiz
    setupForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const topic = document.getElementById("quizTopic").value;
        const difficulty = document.getElementById("quizDifficulty").value;

        status.textContent = "Generating your quiz...";
        generateButton.disabled = true;
        quizForm.hidden = true;
        results.hidden = true;

        try {
            const response = await fetch("/api/quiz/generate", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    topic,
                    difficulty
                })
            });

            if (response.status === 401) {
                sessionStorage.removeItem("token");
                window.location.href = "/login.html";
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            questions = data.questions;

            displayQuestions();

            status.textContent = "Your quiz is ready!";

        } catch (error) {

            status.textContent =
                error.message || "Unable to generate quiz.";

        } finally {

            generateButton.disabled = false;
        }
    });

    // Display questions and answer choices
    function displayQuestions() {

        questionsContainer.replaceChildren();

        questions.forEach((question, index) => {

            const card = document.createElement("fieldset");
            card.className = "quiz-question";

            const heading = document.createElement("legend");

            heading.textContent =
                `${index + 1}. ${question.question}`;

            card.appendChild(heading);

            question.options.forEach((option, optionIndex) => {

                const label = document.createElement("label");
                label.className = "quiz-option";

                const input = document.createElement("input");

                input.type = "radio";
                input.name = `question${index}`;
                input.value = optionIndex;
                input.required = true;

                label.appendChild(input);

                label.appendChild(
                    document.createTextNode(option)
                );

                card.appendChild(label);
            });

            questionsContainer.appendChild(card);
        });

        submitButton.disabled = false;
        quizForm.hidden = false;
    }

    quizForm.addEventListener("submit", (event) => {

        event.preventDefault();

        let score = 0;

        feedback.replaceChildren();

        questions.forEach((question, index) => {

            const selected = document.querySelector(
                `input[name="question${index}"]:checked`
            );

            const isCorrect =
                selected !== null &&
                Number(selected.value) === question.correctAnswer;

            if (isCorrect) {
                score++;
            }

            const item = document.createElement("div");

            item.className = isCorrect
                ? "correct-answer"
                : "incorrect-answer";

            const heading = document.createElement("h3");

            heading.textContent =
                `Question ${index + 1}: ` +
                (isCorrect ? "Correct" : "Incorrect");

            const answer = document.createElement("p");

            answer.textContent =
                "Correct answer: " +
                question.options[question.correctAnswer];

            const explanation = document.createElement("p");

            explanation.textContent = question.explanation;

            item.append(heading, answer, explanation);

            feedback.appendChild(item);
        });

        const percentage = Math.round(
            (score / questions.length) * 100
        );

        scoreDisplay.textContent =
            `You scored ${score}/${questions.length} (${percentage}%)`;

        submitButton.disabled = true;

        results.hidden = false;

        results.scrollIntoView({
            behavior: "smooth"
        });
    });
});
