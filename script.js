const API_URL = 'http://localhost:3000/api';

let currentState = {
    exercises: [],
    currentExerciseIndex: 0
};

// DOM Elements
const elements = {
    exerciseTitle: document.getElementById('exercise-title'),
    exerciseDesc: document.getElementById('exercise-desc'),
    difficultyBadge: document.getElementById('difficulty-badge'),
    userPrompt: document.getElementById('user-prompt'),
    submitBtn: document.getElementById('submit-btn'),
    feedbackSection: document.getElementById('feedback-section'),
    feedbackContent: document.getElementById('feedback-content'),
    prevBtn: document.getElementById('prev-btn'),
    nextBtn: document.getElementById('next-btn'),
    exerciseCounter: document.getElementById('exercise-counter')
};

async function init() {
    try {
        const response = await fetch(`${API_URL}/exercises`);
        currentState.exercises = await response.json();
        renderExercise();
    } catch (error) {
        console.error("Failed to load exercises", error);
        elements.exerciseTitle.textContent = "Error loading exercises.";
    }

    elements.submitBtn.addEventListener('click', handleSubmit);
    elements.prevBtn.addEventListener('click', () => navigateExercise(-1));
    elements.nextBtn.addEventListener('click', () => navigateExercise(1));
}

function renderExercise() {
    const exercise = currentState.exercises[currentState.currentExerciseIndex];

    // Update text
    elements.exerciseTitle.textContent = exercise.title;
    elements.exerciseDesc.textContent = exercise.description;

    // Update badge styling
    elements.difficultyBadge.textContent = exercise.difficulty;
    const colors = { 'Principiante': '#2ea043', 'Intermedio': '#f0883e', 'Avanzado': '#da3633' };
    elements.difficultyBadge.style.color = colors[exercise.difficulty] || '#58a6ff';

    // Update controls
    elements.exerciseCounter.textContent = `${currentState.currentExerciseIndex + 1} / ${currentState.exercises.length}`;
    elements.prevBtn.disabled = currentState.currentExerciseIndex === 0;
    elements.nextBtn.disabled = currentState.currentExerciseIndex === currentState.exercises.length - 1;

    // Reset input and feedback
    elements.userPrompt.value = '';
    elements.feedbackSection.classList.add('feedback-hidden');
    elements.feedbackContent.innerHTML = '';
}

function navigateExercise(direction) {
    currentState.currentExerciseIndex += direction;
    renderExercise();
}

async function handleSubmit() {
    const prompt = elements.userPrompt.value.trim();
    if (!prompt) return;

    // Visual loading state
    elements.submitBtn.disabled = true;
    elements.submitBtn.textContent = "Evaluando...";
    elements.feedbackSection.classList.remove('feedback-hidden');
    elements.feedbackContent.innerHTML = '<span style="color:var(--text-secondary)">Estableciendo conexión neuronal con el instructor...</span>';

    const exerciseId = currentState.exercises[currentState.currentExerciseIndex].id;

    try {
        const response = await fetch(`${API_URL}/evaluate-prompt`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, exerciseId })
        });

        const data = await response.json();

        if (data.error) {
            elements.feedbackContent.innerHTML = `<span style="color: #da3633">Error: ${data.error}</span>`;
        } else {
            // Parse Markdown
            elements.feedbackContent.innerHTML = marked.parse(data.result);
        }

    } catch (error) {
        elements.feedbackContent.innerHTML = `<span style="color: #da3633">Error de Red: No se pudo conectar con el servidor.</span>`;
    } finally {
        elements.submitBtn.disabled = false;
        elements.submitBtn.textContent = "Evaluar Prompt";
    }
}

init();
