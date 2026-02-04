let currentQuestionIndex = 0;
let questionsData = [];
let userAnswers = {};

// Load questions from JSON file
async function loadQuestions() {
    try {
        const response = await fetch('questions.json');
        const data = await response.json();
        questionsData = data.questions; // Extract questions array from the wrapper object
        initializeQuiz();
    } catch (error) {
        console.error('Error loading questions:', error);
        document.getElementById('questionContainer').innerHTML = 
            '<p style="color: red; text-align: center;">Error loading questions. Please make sure questions.json is in the same directory.</p>';
    }
}

// Initialize the quiz
function initializeQuiz() {
    if (questionsData.length === 0) {
        return;
    }
    
    renderQuestion();
    updateProgress();
    updateButtons();
}

// Render the current question
function renderQuestion() {
    const question = questionsData[currentQuestionIndex];
    const container = document.getElementById('questionContainer');
    
    let optionsHTML = '';
    question.options.forEach((option, index) => {
        const optionLetter = String.fromCharCode(97 + index); // a, b, c, d
        optionsHTML += `
            <div class="option" onclick="selectOption(this, ${index})">
                <input type="radio" name="${question.id}" id="${question.id}${optionLetter}" value="${index}">
                <label for="${question.id}${optionLetter}">${option}</label>
            </div>
        `;
    });
    
    container.innerHTML = `
        <div class="question-card active" data-question-id="${question.id}">
            <div class="question-number">Question ${currentQuestionIndex + 1} of ${questionsData.length}</div>
            <div class="topic-badge">${question.topic}</div>
            <div class="question-text">${question.question}</div>
            <div class="options">
                ${optionsHTML}
            </div>
            <div class="explanation-box" id="explanation-${question.id}">
                <h4>💡 Explanation</h4>
                <p>${question.explanation}</p>
            </div>
        </div>
    `;
    
    // Restore previous answer if exists
    if (userAnswers[question.id] !== undefined) {
        const selectedIndex = userAnswers[question.id];
        const options = container.querySelectorAll('.option');
        const radio = options[selectedIndex].querySelector('input[type="radio"]');
        radio.checked = true;
        options[selectedIndex].classList.add('selected');
    }
}

// Handle option selection
function selectOption(element, optionIndex) {
    const question = questionsData[currentQuestionIndex];
    const input = element.querySelector('input[type="radio"]');
    input.checked = true;
    
    // Remove selected class from all options
    const siblings = element.parentElement.querySelectorAll('.option');
    siblings.forEach(sib => sib.classList.remove('selected'));
    
    // Add selected class to clicked option
    element.classList.add('selected');
    
    // Save the answer
    userAnswers[question.id] = optionIndex;
}

// Update progress bar
function updateProgress() {
    const progress = ((currentQuestionIndex) / questionsData.length) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

// Navigate to next question
function nextQuestion() {
    if (currentQuestionIndex < questionsData.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
        updateProgress();
        updateButtons();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        // Show results
        showResults();
    }
}

// Navigate to previous question
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        renderQuestion();
        updateProgress();
        updateButtons();
        
        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// Update navigation buttons
function updateButtons() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    prevBtn.disabled = currentQuestionIndex === 0;
    
    if (currentQuestionIndex === questionsData.length - 1) {
        nextBtn.textContent = 'Submit';
    } else {
        nextBtn.textContent = 'Next';
    }
}

// Calculate and show results
function showResults() {
    let score = 0;
    
    // Calculate score
    questionsData.forEach((question) => {
        if (userAnswers[question.id] === question.answerIndex) {
            score++;
        }
    });
    
    const total = questionsData.length;
    const percentage = Math.round((score / total) * 100);
    
    // Update progress to 100%
    document.getElementById('progressFill').style.width = '100%';
    
    // Hide question container and navigation
    document.getElementById('questionContainer').style.display = 'none';
    document.getElementById('navigation').style.display = 'none';
    
    // Show results
    const resultsDiv = document.getElementById('results');
    const scoreDisplay = document.getElementById('scoreDisplay');
    const scoreMessage = document.getElementById('scoreMessage');
    
    scoreDisplay.textContent = `${score}/${total}`;
    
    if (percentage >= 80) {
        scoreMessage.textContent = '🌟 Excellent work! You really know your stuff!';
    } else if (percentage >= 60) {
        scoreMessage.textContent = '👍 Good job! You did well!';
    } else if (percentage >= 40) {
        scoreMessage.textContent = '💪 Keep practicing! You\'re making progress!';
    } else {
        scoreMessage.textContent = '📚 Keep learning! Review the material and try again!';
    }
    
    resultsDiv.classList.add('active');
}

// Restart the quiz
function restartQuiz() {
    currentQuestionIndex = 0;
    userAnswers = {};
    
    // Reset display
    document.getElementById('questionContainer').style.display = 'block';
    document.getElementById('navigation').style.display = 'flex';
    document.getElementById('results').classList.remove('active');
    
    // Render first question
    renderQuestion();
    updateProgress();
    updateButtons();
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Load questions when page loads
document.addEventListener('DOMContentLoaded', loadQuestions);