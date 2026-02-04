let allQuestionsData = [];
let currentTopicQuestions = [];
let currentQuestionIndex = 0;
let selectedTopic = '';
let userAnswers = {};
let currentAnswer = null;
let score = 0;

// Load questions from JSON file
async function loadQuestions() {
    try {
        const response = await fetch('questions.json');
        const data = await response.json();
        allQuestionsData = data.questions;
        displayTopicSelection();
    } catch (error) {
        console.error('Error loading questions:', error);
        document.getElementById('topicList').innerHTML = 
            '<p style="color: red; text-align: center;">Error loading questions. Please make sure questions.json is in the same directory.</p>';
    }
}

// Get unique topics from questions
function getUniqueTopics() {
    const topics = {};
    allQuestionsData.forEach(question => {
        if (!topics[question.topic]) {
            topics[question.topic] = 0;
        }
        topics[question.topic]++;
    });
    return topics;
}

// Display topic selection screen
function displayTopicSelection() {
    const topics = getUniqueTopics();
    const topicList = document.getElementById('topicList');
    
    let topicsHTML = '';
    for (const [topic, count] of Object.entries(topics)) {
        topicsHTML += `
            <div class="topic-card" onclick="selectTopic('${topic}')">
                <h3>${topic}</h3>
                <p>${count} question${count > 1 ? 's' : ''}</p>
            </div>
        `;
    }
    
    // Add "All Topics" option
    topicsHTML = `
        <div class="topic-card" onclick="selectTopic('All Topics')">
            <h3>All Topics</h3>
            <p>${allQuestionsData.length} questions</p>
        </div>
    ` + topicsHTML;
    
    topicList.innerHTML = topicsHTML;
}

// Select a topic and start quiz
function selectTopic(topic) {
    selectedTopic = topic;
    
    if (topic === 'All Topics') {
        currentTopicQuestions = [...allQuestionsData];
    } else {
        currentTopicQuestions = allQuestionsData.filter(q => q.topic === topic);
    }
    
    // Shuffle questions for variety
    currentTopicQuestions = shuffleArray(currentTopicQuestions);
    
    // Reset quiz state
    currentQuestionIndex = 0;
    userAnswers = {};
    currentAnswer = null;
    score = 0;
    
    // Show quiz screen
    document.getElementById('topicSelection').style.display = 'none';
    document.getElementById('quizScreen').style.display = 'block';
    
    // Display first question
    displayQuestion();
    updateProgress();
}

// Shuffle array helper function
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Display the current question
function displayQuestion() {
    const question = currentTopicQuestions[currentQuestionIndex];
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
            <div class="question-number">Question ${currentQuestionIndex + 1} of ${currentTopicQuestions.length}</div>
            <div class="topic-badge">${question.topic}</div>
            <div class="question-text">${question.question}</div>
            <div class="options">
                ${optionsHTML}
            </div>
        </div>
    `;
    
    // Hide feedback area
    document.getElementById('feedbackArea').style.display = 'none';
    
    // Show navigation, enable submit button
    document.getElementById('navigation').style.display = 'flex';
    document.getElementById('submitBtn').disabled = true;
    
    // Reset current answer
    currentAnswer = null;
}

// Handle option selection
function selectOption(element, optionIndex) {
    const input = element.querySelector('input[type="radio"]');
    input.checked = true;
    
    // Remove selected class from all options
    const siblings = element.parentElement.querySelectorAll('.option');
    siblings.forEach(sib => sib.classList.remove('selected'));
    
    // Add selected class to clicked option
    element.classList.add('selected');
    
    // Enable submit button
    document.getElementById('submitBtn').disabled = false;
    
    // Save the selected answer
    currentAnswer = optionIndex;
}

// Submit answer and show feedback
function submitAnswer() {
    if (currentAnswer === null) {
        return;
    }
    
    const question = currentTopicQuestions[currentQuestionIndex];
    const isCorrect = currentAnswer === question.answerIndex;
    
    // Save answer
    userAnswers[question.id] = {
        selected: currentAnswer,
        correct: question.answerIndex,
        isCorrect: isCorrect
    };
    
    if (isCorrect) {
        score++;
    }
    
    // Highlight correct/incorrect answer
    const options = document.querySelectorAll('.option');
    options.forEach((option, index) => {
        const input = option.querySelector('input[type="radio"]');
        input.disabled = true;
        option.style.pointerEvents = 'none';
        
        if (index === question.answerIndex) {
            option.classList.add('correct');
        } else if (index === currentAnswer && !isCorrect) {
            option.classList.add('incorrect');
        }
    });
    
    // Show feedback
    showFeedback(isCorrect, question.explanation);
    
    // Hide submit button
    document.getElementById('navigation').style.display = 'none';
}

// Show feedback after answer submission
function showFeedback(isCorrect, explanation) {
    const feedbackArea = document.getElementById('feedbackArea');
    const feedbackIcon = document.getElementById('feedbackIcon');
    const feedbackTitle = document.getElementById('feedbackTitle');
    const feedbackExplanation = document.getElementById('feedbackExplanation');
    
    if (isCorrect) {
        feedbackArea.className = 'feedback-area correct';
        feedbackIcon.textContent = '✅';
        feedbackTitle.textContent = 'Correct!';
    } else {
        feedbackArea.className = 'feedback-area incorrect';
        feedbackIcon.textContent = '❌';
        feedbackTitle.textContent = 'Incorrect';
    }
    
    feedbackExplanation.textContent = explanation;
    feedbackArea.style.display = 'block';
}

// Continue to next question
function continueToNext() {
    if (currentQuestionIndex < currentTopicQuestions.length - 1) {
        currentQuestionIndex++;
        displayQuestion();
        updateProgress();
    } else {
        // Show results
        showResults();
    }
}

// Update progress bar
function updateProgress() {
    const progress = ((currentQuestionIndex) / currentTopicQuestions.length) * 100;
    document.getElementById('progressFill').style.width = progress + '%';
}

// Show results
function showResults() {
    const total = currentTopicQuestions.length;
    const percentage = Math.round((score / total) * 100);
    
    // Update progress to 100%
    document.getElementById('progressFill').style.width = '100%';
    
    // Hide quiz screen
    document.getElementById('quizScreen').style.display = 'none';
    
    // Show results
    const resultsDiv = document.getElementById('results');
    const scoreDisplay = document.getElementById('scoreDisplay');
    const scoreMessage = document.getElementById('scoreMessage');
    
    scoreDisplay.textContent = `${score}/${total}`;
    
    if (percentage === 100) {
        scoreMessage.textContent = '🌟 Perfect Score! You\'re a master of ' + selectedTopic + '!';
    } else if (percentage >= 80) {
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

// Back to topic selection
function backToTopics() {
    // Hide quiz and results
    document.getElementById('quizScreen').style.display = 'none';
    document.getElementById('results').classList.remove('active');
    
    // Show topic selection
    document.getElementById('topicSelection').style.display = 'block';
    
    // Reset progress
    document.getElementById('progressFill').style.width = '0%';
}

// Restart current quiz
function restartQuiz() {
    // Hide results
    document.getElementById('results').classList.remove('active');
    
    // Restart with same topic
    selectTopic(selectedTopic);
}

// Load questions when page loads
document.addEventListener('DOMContentLoaded', loadQuestions);