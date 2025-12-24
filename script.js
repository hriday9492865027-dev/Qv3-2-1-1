/**
 * Quikz - Main Application Logic
 */

// --- Data Management (LocalStorage) ---
const db = {
    get: (key) => {
        try {
            return JSON.parse(localStorage.getItem(`quikz_${key}`) || '[]');
        } catch (e) {
            console.error('Error parsing data for', key, e);
            return [];
        }
    },
    set: (key, data) => {
        try {
            localStorage.setItem(`quikz_${key}`, JSON.stringify(data));
        } catch (e) {
            console.error('Error saving data for', key, e);
            alert('Failed to save data! Storage might be full or disabled.');
        }
    },

    // Initial Seed Data
    init: () => {
        // Check if questions exist (strict null check)
        if (localStorage.getItem('quikz_questions') === null) {
            // Seed some sample questions
            const sampleQuestions = [
                { id: 'q1', subject: 'Math', unit: 'Algebra', text: 'What is 2 + 2?', options: ['3', '4', '5', '6'], correct: 1, level: 'easy' },
                { id: 'q2', subject: 'Math', unit: 'Algebra', text: 'Solve for x: 2x = 10', options: ['2', '5', '10', '20'], correct: 1, level: 'medium' },
                { id: 'q3', subject: 'Science', unit: 'Physics', text: 'What is the unit of Force?', options: ['Newton', 'Joule', 'Watt', 'Pascal'], correct: 0, level: 'easy' }
            ];
            db.set('questions', sampleQuestions);
        }

        // Fix: Check for teacher key, not users
        if (localStorage.getItem('quikz_teacher_key') === null) {
            // Seed a teacher key
            localStorage.setItem('quikz_teacher_key', 'TEACH123');
        }
    }
};

// --- State Management ---
const state = {
    currentUser: null, // { username, role, classSection? }
    currentQuiz: null, // { questions: [], timeLimit: 0, answers: {}, startTime: null, timerId: null }
    tempAssignment: {} // Holds data during assignment creation wizard
};

// --- App Navigation & UI ---
const app = {
    init: () => {
        db.init();
        app.checkSession();
        // Event Listeners for modals
        document.getElementById('confirm-assign-btn').addEventListener('click', teacher.finalizeAssignment);
    },

    checkSession: () => {
        const user = sessionStorage.getItem('quikz_user');
        if (user) {
            state.currentUser = JSON.parse(user);
            app.updateNav();
            if (state.currentUser.role === 'teacher') app.navigateTo('teacher-dashboard');
            else app.navigateTo('student-dashboard');
        } else {
            app.navigateTo('landing');
        }
    },

    navigateTo: (viewId) => {
        document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
        document.getElementById(`${viewId}-view`).classList.remove('hidden');

        // View specific initializations
        if (viewId === 'teacher-dashboard') teacher.loadDashboard();
        if (viewId === 'student-dashboard') student.loadDashboard();
        if (viewId === 'quiz-bank') teacher.initQuizBank();
        if (viewId === 'create-quiz') teacher.initCreateQuiz();
        if (viewId === 'practice-setup') student.initPractice();
    },

    updateNav: () => {
        const navHome = document.getElementById('nav-home-btn');
        const navLogout = document.getElementById('nav-logout-btn');

        if (state.currentUser) {
            navHome.classList.remove('hidden');
            navLogout.classList.remove('hidden');
            navHome.onclick = () => app.navigateTo(state.currentUser.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
            navLogout.onclick = auth.logout;
        } else {
            navHome.classList.add('hidden');
            navLogout.classList.add('hidden');
        }
    },

    showModal: (modalId) => document.getElementById(modalId).classList.remove('hidden'),
    closeModal: (modalId) => document.getElementById(modalId).classList.add('hidden'),

    returnToDashboard: () => {
        if (state.currentUser.role === 'teacher') app.navigateTo('teacher-dashboard');
        else app.navigateTo('student-dashboard');
    }
};

// --- Authentication ---
const auth = {
    switchTab: (role, type) => {
        // Toggle tabs
        document.querySelectorAll(`#${role}-auth-view .tab-btn`).forEach(b => b.classList.remove('active'));
        event.target.classList.add('active');

        // Toggle forms
        const formId = `${role}-${type}-form`;
        document.querySelectorAll(`#${role}-auth-view form`).forEach(f => f.classList.add('hidden'));
        document.getElementById(formId).classList.remove('hidden');
    },

    login: (user) => {
        state.currentUser = user;
        sessionStorage.setItem('quikz_user', JSON.stringify(user));
        app.updateNav();
        app.navigateTo(user.role === 'teacher' ? 'teacher-dashboard' : 'student-dashboard');
    },

    logout: () => {
        state.currentUser = null;
        sessionStorage.removeItem('quikz_user');
        app.updateNav();
        app.navigateTo('landing');
    }
};

// Validation Helper
const isValidUsername = (username) => {
    // strict requirement: alphanumeric, underscore allowed but not at start, no spaces
    return /^[a-zA-Z0-9][a-zA-Z0-9_]*$/.test(username);
};

// Teacher Auth Handlers
// Teacher Auth Handlers
document.getElementById('teacher-signin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const key = document.getElementById('teacher-signin-key').value;
    const username = document.getElementById('teacher-signin-username').value;
    const password = document.getElementById('teacher-signin-password').value; // Added password capture

    if (!isValidUsername(username)) {
        alert('Invalid Username! Usernames cannot contain spaces or special characters (except underscore), and cannot start with an underscore.');
        return;
    }

    // Simplified auth for demo
    if (key === localStorage.getItem('quikz_teacher_key')) {
        auth.login({ username, role: 'teacher' });
    } else {
        alert('Invalid Teacher Key');
    }
});

document.getElementById('teacher-signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const key = document.getElementById('teacher-signup-key').value;
    const username = document.getElementById('teacher-signup-username').value;
    const password = document.getElementById('teacher-signup-password').value; // Added password capture

    if (!isValidUsername(username)) {
        alert('Invalid Username! Usernames cannot contain spaces or special characters (except underscore), and cannot start with an underscore.');
        return;
    }

    if (key === localStorage.getItem('quikz_teacher_key')) {
        // In a real app, we'd save the user. Here we just log them in.
        auth.login({ username, role: 'teacher' });
    } else {
        alert('Invalid Teacher Key');
    }
});

// Student Auth Handlers
document.getElementById('student-signin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('student-signin-username').value;
    const section = document.getElementById('student-signin-section').value;
    const password = document.getElementById('student-signin-password').value; // Added password capture

    if (!isValidUsername(username)) {
        alert('Invalid Username! Usernames cannot contain spaces or special characters (except underscore), and cannot start with an underscore.');
        return;
    }

    auth.login({ username, role: 'student', classSection: section });
});

document.getElementById('student-signup-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('student-signup-username').value;
    const section = document.getElementById('student-signup-section').value;
    const password = document.getElementById('student-signup-password').value; // Added password capture

    if (!isValidUsername(username)) {
        alert('Invalid Username! Usernames cannot contain spaces or special characters (except underscore), and cannot start with an underscore.');
        return;
    }

    auth.login({ username, role: 'student', classSection: section });
});


// --- Teacher Features ---
const teacher = {
    loadDashboard: () => {
        const assignments = db.get('assignments').filter(a => a.teacher === state.currentUser.username);
        const list = document.getElementById('teacher-activity-list');
        if (assignments.length === 0) {
            list.innerHTML = '<p class="empty-state">No assignments created yet.</p>';
            return;
        }
        list.innerHTML = assignments.map(a => `
            <div class="card" style="margin-bottom: 1rem; padding: 1rem;">
                <h4>${a.subject} - ${a.unit}</h4>
                <p>Assigned to: ${a.classSection}</p>
                <p>Questions: ${a.questions.length}</p>
                <p>Status: <span style="font-weight:bold; color:${a.status === 'stopped' ? 'var(--error)' : 'var(--success)'}">${a.status === 'stopped' ? 'Stopped' : 'Active'}</span></p>
                <div style="margin-top: 10px;">
                    <button class="btn secondary" onclick="teacher.viewAssignmentResults('${a.id}')">View Results</button>
                    ${a.status !== 'stopped' ? `<button class="btn secondary" style="background-color: var(--error); color: white; border: none; margin-left: 10px;" onclick="teacher.stopAssignment('${a.id}')">Stop Quiz</button>` : ''}
                </div>
            </div>
        `).join('');
    },

    stopAssignment: (assignmentId) => {
        if (!confirm('Are you sure you want to stop this quiz? Students will no longer be able to start it.')) return;

        const assignments = db.get('assignments');
        const index = assignments.findIndex(a => a.id === assignmentId);

        if (index !== -1) {
            assignments[index].status = 'stopped';
            db.set('assignments', assignments);
            teacher.loadDashboard();
        }
    },

    // Quiz Bank
    initQuizBank: () => {
        const questions = db.get('questions');
        const subjects = [...new Set(questions.map(q => q.subject))];
        const units = [...new Set(questions.map(q => q.unit))];

        // Populate filters (simplified, ideally dependent on subject)
        const subjSelect = document.getElementById('bank-subject-select');
        subjSelect.innerHTML = '<option value="">Select Subject</option>' +
            ['Math', 'Science', 'History', 'English', 'CS'].map(s => `<option value="${s}">${s}</option>`).join('');

        const unitSelect = document.getElementById('bank-unit-select');
        unitSelect.innerHTML = '<option value="">Select Unit</option>' +
            ['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5'].map(u => `<option value="${u}">${u}</option>`).join('');

        teacher.loadBankQuestions();
    },

    loadBankQuestions: () => {
        const subject = document.getElementById('bank-subject-select').value;
        const unit = document.getElementById('bank-unit-select').value;
        let questions = db.get('questions');

        if (subject) questions = questions.filter(q => q.subject === subject);
        if (unit) questions = questions.filter(q => q.unit === unit);

        const list = document.getElementById('bank-questions-list');
        list.innerHTML = questions.map(q => `
            <div class="question-item">
                <div style="display:flex; justify-content:space-between;">
                    <strong>${q.subject} / ${q.unit} (${q.level})</strong>
                    <div>
                        <button class="btn text-btn" onclick="teacher.editQuestion('${q.id}')">Edit</button>
                        <button class="btn text-btn" style="color:var(--error)" onclick="teacher.deleteQuestion('${q.id}')">Delete</button>
                    </div>
                </div>
                <p>${q.text}</p>
            </div>
        `).join('');
    },

    addQuestion: (e) => {
        e.preventDefault();
        const subject = document.getElementById('bank-subject-select').value;
        const unit = document.getElementById('bank-unit-select').value;

        if (!subject || !unit) {
            alert('Please select a Subject and Unit first to add a question to.');
            return;
        }

        const editId = document.getElementById('edit-q-id').value;
        let questions = db.get('questions');

        if (editId) {
            // Update existing
            const index = questions.findIndex(q => q.id === editId);
            if (index !== -1) {
                questions[index] = {
                    ...questions[index],
                    subject,
                    unit,
                    text: document.getElementById('new-q-text').value,
                    options: [
                        document.getElementById('new-q-opt1').value,
                        document.getElementById('new-q-opt2').value,
                        document.getElementById('new-q-opt3').value,
                        document.getElementById('new-q-opt4').value
                    ],
                    correct: parseInt(document.getElementById('new-q-correct').value),
                    level: document.getElementById('new-q-level').value
                };
                db.set('questions', questions);
                teacher.cancelEdit(); // Reset form
            }
        } else {
            // Add new
            const newQ = {
                id: Date.now().toString(),
                subject,
                unit,
                text: document.getElementById('new-q-text').value,
                options: [
                    document.getElementById('new-q-opt1').value,
                    document.getElementById('new-q-opt2').value,
                    document.getElementById('new-q-opt3').value,
                    document.getElementById('new-q-opt4').value
                ],
                correct: parseInt(document.getElementById('new-q-correct').value),
                level: document.getElementById('new-q-level').value
            };
            questions.push(newQ);
            db.set('questions', questions);
            document.getElementById('add-question-form').reset();
        }

        teacher.loadBankQuestions();
    },

    deleteQuestion: (id) => {
        if (!confirm('Delete this question?')) return;
        const questions = db.get('questions').filter(q => q.id !== id);
        db.set('questions', questions);
        teacher.loadBankQuestions();
    },

    editQuestion: (id) => {
        const q = db.get('questions').find(q => q.id === id);
        if (!q) return;

        // Populate form
        document.getElementById('bank-subject-select').value = q.subject;
        document.getElementById('bank-unit-select').value = q.unit;
        document.getElementById('new-q-text').value = q.text;
        document.getElementById('new-q-opt1').value = q.options[0];
        document.getElementById('new-q-opt2').value = q.options[1];
        document.getElementById('new-q-opt3').value = q.options[2];
        document.getElementById('new-q-opt4').value = q.options[3];
        document.getElementById('new-q-correct').value = q.correct;
        document.getElementById('new-q-level').value = q.level;
        document.getElementById('edit-q-id').value = q.id;

        // UI updates
        document.getElementById('save-q-btn').textContent = 'Update Question';
        document.getElementById('cancel-edit-btn').classList.remove('hidden');

        // Scroll to form
        document.querySelector('.add-question-section').scrollIntoView({ behavior: 'smooth' });
    },

    cancelEdit: () => {
        document.getElementById('add-question-form').reset();
        document.getElementById('edit-q-id').value = '';
        document.getElementById('save-q-btn').textContent = 'Add Question';
        document.getElementById('cancel-edit-btn').classList.add('hidden');
    },

    // Create Assignment Wizard
    initCreateQuiz: () => {
        state.tempAssignment = {};
        teacher.goToAssignmentStep(1);
        // Populate subjects
        const subjSelect = document.getElementById('assign-subject');
        subjSelect.innerHTML = '<option value="">Select Subject</option>' +
            ['Math', 'Science', 'History', 'English', 'CS'].map(s => `<option value="${s}">${s}</option>`).join('');
    },

    updateAssignmentUnits: () => {
        const unitSelect = document.getElementById('assign-unit');
        unitSelect.innerHTML = '<option value="">Select Unit</option>' +
            ['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5'].map(u => `<option value="${u}">${u}</option>`).join('');
    },

    goToAssignmentStep: (step) => {
        document.querySelectorAll('.step-wizard .step').forEach(s => s.classList.add('hidden'));
        document.getElementById(`step-${step}`).classList.remove('hidden');

        if (step === 2) {
            state.tempAssignment.subject = document.getElementById('assign-subject').value;
            state.tempAssignment.unit = document.getElementById('assign-unit').value;
            if (!state.tempAssignment.subject || !state.tempAssignment.unit) {
                alert('Please select Subject and Unit');
                teacher.goToAssignmentStep(1);
                return;
            }
            // Reset to Auto mode by default when entering step 2
            document.querySelector('input[name="select-mode"][value="auto"]').checked = true;
            teacher.toggleSelectionMode('auto');
        }

        if (step === 3) {
            if (!state.tempAssignment.questions || state.tempAssignment.questions.length === 0) {
                alert('Please select at least one question.');
                // Return to step 2
                document.getElementById('step-3').classList.add('hidden');
                document.getElementById('step-2').classList.remove('hidden');
                return;
            }
        }
    },

    toggleSelectionMode: (mode) => {
        if (mode === 'auto') {
            document.getElementById('auto-select-container').classList.remove('hidden');
            document.getElementById('manual-select-container').classList.add('hidden');
            document.getElementById('assignment-questions-preview').innerHTML = ''; // Clear preview
            state.tempAssignment.questions = []; // Clear selection
        } else {
            document.getElementById('auto-select-container').classList.add('hidden');
            document.getElementById('manual-select-container').classList.remove('hidden');
            teacher.renderManualQuestions();
            state.tempAssignment.questions = []; // Start fresh
            document.getElementById('manual-selected-count').innerText = '0';
            document.getElementById('assignment-questions-preview').innerHTML = '';
        }
    },

    renderManualQuestions: () => {
        const questions = db.get('questions').filter(q =>
            q.subject === state.tempAssignment.subject &&
            q.unit === state.tempAssignment.unit
        );

        const list = document.getElementById('manual-questions-list');
        if (questions.length === 0) {
            list.innerHTML = '<p class="empty-state">No questions found for this unit.</p>';
            return;
        }

        list.innerHTML = questions.map(q => `
            <div class="question-item" style="display:flex; align-items:flex-start; gap:10px;">
                <input type="checkbox" id="q-select-${q.id}" onchange="teacher.toggleQuestionSelection('${q.id}')">
                <label for="q-select-${q.id}" style="cursor:pointer; width:100%">
                    <strong>[${q.level}]</strong> ${q.text}
                </label>
            </div>
        `).join('');
    },

    toggleQuestionSelection: (id) => {
        const checkbox = document.getElementById(`q-select-${id}`);
        const allQuestions = db.get('questions');
        const question = allQuestions.find(q => q.id === id);

        if (checkbox.checked) {
            state.tempAssignment.questions = state.tempAssignment.questions || [];
            state.tempAssignment.questions.push(question);
        } else {
            state.tempAssignment.questions = state.tempAssignment.questions.filter(q => q.id !== id);
        }

        document.getElementById('manual-selected-count').innerText = state.tempAssignment.questions.length;

        // Update preview
        document.getElementById('assignment-questions-preview').innerHTML = `
            <p>Selected ${state.tempAssignment.questions.length} questions.</p>
            <ul>${state.tempAssignment.questions.map(q => `<li>${q.text} (${q.level})</li>`).join('')}</ul>
        `;
    },

    autoGenerateQuestions: () => {
        const easyPct = parseInt(document.getElementById('level-easy-pct').value);
        const medPct = parseInt(document.getElementById('level-medium-pct').value);
        const hardPct = parseInt(document.getElementById('level-hard-pct').value);

        if (easyPct + medPct + hardPct !== 100) {
            alert('Percentages must add up to 100%');
            return;
        }

        const allQuestions = db.get('questions').filter(q =>
            q.subject === state.tempAssignment.subject &&
            q.unit === state.tempAssignment.unit
        );

        // Simple logic: grab questions based on pct. 
        // In a real app, we'd handle exact counts. Here we just take up to 10 questions total.
        const totalQ = 10;
        const easyCount = Math.round(totalQ * (easyPct / 100));
        const medCount = Math.round(totalQ * (medPct / 100));
        const hardCount = totalQ - easyCount - medCount;

        const selected = [
            ...allQuestions.filter(q => q.level === 'easy').slice(0, easyCount),
            ...allQuestions.filter(q => q.level === 'medium').slice(0, medCount),
            ...allQuestions.filter(q => q.level === 'hard').slice(0, hardCount)
        ];

        state.tempAssignment.questions = selected;

        document.getElementById('assignment-questions-preview').innerHTML = `
            <p>Selected ${selected.length} questions.</p>
            <ul>${selected.map(q => `<li>${q.text} (${q.level})</li>`).join('')}</ul>
        `;
    },

    confirmAssignment: () => {
        state.tempAssignment.classSection = document.getElementById('assign-class-section').value;
        if (!state.tempAssignment.classSection) {
            alert('Please select a class section');
            return;
        }

        // Check if timeLimit is already set for this specific flow
        if (!state.tempAssignment.timeLimit) {
            teacher.showTimerOptions();
            return;
        }

        app.showModal('confirmation-modal');
    },

    showTimerOptions: () => {
        app.showModal('timer-options-modal');
        document.getElementById('timer-choice-buttons').classList.remove('hidden');
        document.getElementById('custom-timer-input').classList.add('hidden');
    },

    resetTimerModal: () => {
        document.getElementById('timer-choice-buttons').classList.remove('hidden');
        document.getElementById('custom-timer-input').classList.add('hidden');
    },

    setTimer: (type) => {
        if (type === 'default') {
            // Default: 5 minutes per question
            const totalQuestions = state.tempAssignment.questions.length;
            state.tempAssignment.timeLimit = totalQuestions * 5 * 60; // in seconds
            app.closeModal('timer-options-modal');
            teacher.confirmAssignment();
        } else if (type === 'custom_view') {
            document.getElementById('timer-choice-buttons').classList.add('hidden');
            document.getElementById('custom-timer-input').classList.remove('hidden');
        } else if (type === 'custom_set') {
            const minutes = parseInt(document.getElementById('custom-time-minutes').value);
            if (!minutes || minutes <= 0) {
                alert('Please enter a valid time in minutes.');
                return;
            }
            state.tempAssignment.timeLimit = minutes * 60; // in seconds
            app.closeModal('timer-options-modal');
            teacher.confirmAssignment();
        }
    },

    finalizeAssignment: () => {
        const assignment = {
            id: Date.now().toString(),
            teacher: state.currentUser.username,
            ...state.tempAssignment,
            status: 'active'
        };

        const assignments = db.get('assignments');
        assignments.push(assignment);
        db.set('assignments', assignments);

        app.closeModal('confirmation-modal');
        app.navigateTo('teacher-dashboard');
    },

    viewAssignmentResults: (assignmentId) => {
        state.currentViewAssignmentId = assignmentId; // Store for back button
        const assignment = db.get('assignments').find(a => a.id === assignmentId);
        const results = db.get('results').filter(r => r.assignmentId === assignmentId);

        app.navigateTo('assignment-results');
        document.getElementById('results-assignment-title').innerText = `Results: ${assignment.subject} - ${assignment.unit} (${assignment.classSection})`;

        const list = document.getElementById('assignment-results-list');
        if (results.length === 0) {
            list.innerHTML = '<p class="empty-state">No students have taken this quiz yet.</p>';
            return;
        }

        list.innerHTML = results.map(r => `
            <div class="card" style="padding: 1rem; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4>${r.student}</h4>
                    <p>Score: ${r.score} / ${r.total}</p>
                    <p class="text-small">${new Date(r.timestamp).toLocaleString()}</p>
                </div>
                <button class="btn primary" onclick="teacher.viewStudentResult('${r.id}')">View Details</button>
            </div>
        `).join('');
    },

    viewStudentResult: (resultId) => {
        const result = db.get('results').find(r => r.id === resultId);
        const assignment = db.get('assignments').find(a => a.id === result.assignmentId);

        app.navigateTo('student-result-details');
        document.getElementById('details-student-name').innerText = `${result.student}'s Result`;
        document.getElementById('details-score').innerText = `Score: ${result.score} / ${result.total}`;

        const list = document.getElementById('student-answers-list');
        list.innerHTML = assignment.questions.map((q, index) => {
            const studentAnswerIdx = result.answers[q.id];
            const isCorrect = studentAnswerIdx === q.correct;
            const studentAnswerText = q.options[studentAnswerIdx] || 'Not Answered';
            const correctAnswerText = q.options[q.correct];

            return `
                <div class="question-item ${isCorrect ? 'correct-answer' : 'wrong-answer'}" style="border-left: 5px solid ${isCorrect ? 'var(--success)' : 'var(--error)'}; padding-left: 1rem;">
                    <p><strong>Q${index + 1}: ${q.text}</strong></p>
                    <p>Student Answer: <span style="color: ${isCorrect ? 'var(--success)' : 'var(--error)'}">${studentAnswerText}</span></p>
                    ${!isCorrect ? `<p>Correct Answer: <span style="color: var(--success)">${correctAnswerText}</span></p>` : ''}
                </div>
            `;
        }).join('');
    },

    backToAssignmentResults: () => {
        if (state.currentViewAssignmentId) {
            teacher.viewAssignmentResults(state.currentViewAssignmentId);
        } else {
            app.navigateTo('teacher-dashboard');
        }
    }
};

document.getElementById('add-question-form').addEventListener('submit', teacher.addQuestion);


// --- Student Features ---
const student = {
    loadDashboard: () => {
        const allAssignments = db.get('assignments');
        const allResults = db.get('results');
        // Filter by student's section and active status
        const myAssignments = allAssignments.filter(a =>
            a.classSection === state.currentUser.classSection &&
            a.status !== 'stopped'
        );

        const list = document.getElementById('pending-assignments-list');
        if (myAssignments.length === 0) {
            list.innerHTML = '<p class="empty-state">No pending assignments.</p>';
            return;
        }

        list.innerHTML = myAssignments.map(a => {
            const hasTaken = allResults.some(r =>
                r.assignmentId === a.id &&
                r.student === state.currentUser.username
            );

            return `
            <div class="card" style="padding: 1rem;">
                <h4>${a.subject} - ${a.unit}</h4>
                <p>${a.questions.length} Questions</p>
                ${hasTaken
                    ? `<button class="btn secondary" disabled style="opacity: 0.6; cursor: not-allowed; background-color: var(--secondary-color); color: white;">Completed</button>`
                    : `<button class="btn primary" onclick="student.startAssignment('${a.id}')">Start Quiz</button>`
                }
            </div>
        `}).join('');
    },

    initPractice: () => {
        const subjSelect = document.getElementById('practice-subject');
        subjSelect.innerHTML = '<option value="">Select Subject</option>' +
            ['Math', 'Science', 'History', 'English', 'CS'].map(s => `<option value="${s}">${s}</option>`).join('');
    },

    updatePracticeUnits: () => {
        const unitSelect = document.getElementById('practice-unit');
        unitSelect.innerHTML = '<option value="">Select Unit</option>' +
            ['Unit 1', 'Unit 2', 'Unit 3', 'Unit 4', 'Unit 5'].map(u => `<option value="${u}">${u}</option>`).join('');
    },

    startAssignment: (assignmentId) => {
        const allResults = db.get('results');
        const hasTaken = allResults.some(r =>
            r.assignmentId === assignmentId &&
            r.student === state.currentUser.username
        );

        if (hasTaken) {
            alert('You have already attempted this quiz.');
            student.loadDashboard();
            return;
        }

        const assignment = db.get('assignments').find(a => a.id === assignmentId);
        if (assignment.status === 'stopped') {
            alert('This assignment has been stopped by the teacher.');
            student.loadDashboard(); // Refresh to remove it from list
            return;
        }
        quiz.start(assignment.questions, assignmentId, assignment.timeLimit);
    },

    startPractice: (e) => {
        e.preventDefault();
        const subject = document.getElementById('practice-subject').value;
        const unit = document.getElementById('practice-unit').value;
        const count = parseInt(document.getElementById('practice-count').value);

        const allQuestions = db.get('questions').filter(q => q.subject === subject && q.unit === unit);
        // Randomize and slice
        const selected = allQuestions.sort(() => 0.5 - Math.random()).slice(0, count);

        if (selected.length === 0) {
            alert('No questions found for this subject/unit in the Quiz Bank.');
            return;
        }

        quiz.start(selected);
    }
};

document.getElementById('practice-setup-form').addEventListener('submit', student.startPractice);


// --- Quiz Engine ---
const quiz = {
    start: (questions, assignmentId = null, timeLimit = null) => {
        // Calculate default time limit if not provided (5 mins per question)
        const computedTimeLimit = timeLimit || (questions.length * 5 * 60);

        state.currentQuiz = {
            questions: questions,
            assignmentId: assignmentId,
            currentIndex: 0,
            answers: {},
            timeLimit: computedTimeLimit,
            startTime: Date.now(),
            timerId: null,
            tempAnswer: null // Track current unsaved selection
        };

        app.navigateTo('quiz-interface');
        // Init temp answer for first question
        const firstQ = questions[0];
        state.currentQuiz.tempAnswer = undefined; // Will be set in render or just undefined if no save

        quiz.renderQuestion();
        quiz.startTimer();
    },

    renderQuestion: () => {
        const q = state.currentQuiz.questions[state.currentQuiz.currentIndex];
        document.getElementById('current-q-num').innerText = state.currentQuiz.currentIndex + 1;
        document.getElementById('total-q-num').innerText = state.currentQuiz.questions.length;

        const container = document.getElementById('quiz-container');
        container.innerHTML = `
            <div class="quiz-question">${q.text}</div>
            <div class="quiz-options">
                ${q.options.map((opt, idx) => `
                    <div class="quiz-option ${state.currentQuiz.tempAnswer === idx ? 'selected' : ''}" 
                         onclick="quiz.selectOption(${idx})">
                        ${opt}
                    </div>
                `).join('')}
            </div>
            <div style="text-align: center; margin-top: 5px; min-height: 1.2em;">
                ${state.currentQuiz.answers[q.id] !== undefined ? '<span style="color: var(--success); font-weight: bold;">Answer Saved</span>' : '<span style="color: var(--text-light); font-style: italic;">Not Saved</span>'}
            </div>
        `;

        // Button states
        document.getElementById('prev-q-btn').classList.toggle('hidden', state.currentQuiz.currentIndex === 0);
        document.getElementById('next-q-btn').classList.toggle('hidden', state.currentQuiz.currentIndex === state.currentQuiz.questions.length - 1);

        // Show submit only if all questions attempted (or logic as per user req)
        // User req: "submit should able to clicked by the student only after attempting every question"
        const allAnswered = state.currentQuiz.questions.every(q => state.currentQuiz.answers[q.id] !== undefined);
        const isLast = state.currentQuiz.currentIndex === state.currentQuiz.questions.length - 1;

        // Logic: Show submit button if all answered OR if we are at the end? 
        // Requirement says "after attempting every question". 
        // We'll show it always but validate on click, or just show on last page if all answered.
        // Let's show it on the last page, but disable if not complete? 
        // Simplest: Show on last page, alert if not complete.
        if (isLast) {
            document.getElementById('submit-quiz-btn').classList.remove('hidden');
        } else {
            document.getElementById('submit-quiz-btn').classList.add('hidden');
        }
    },

    selectOption: (idx) => {
        state.currentQuiz.tempAnswer = idx;
        quiz.renderQuestion(); // Re-render to show selection
    },

    saveAnswer: () => {
        const q = state.currentQuiz.questions[state.currentQuiz.currentIndex];
        if (state.currentQuiz.tempAnswer === undefined || state.currentQuiz.tempAnswer === null) {
            alert('Please select an option first.');
            return;
        }
        state.currentQuiz.answers[q.id] = state.currentQuiz.tempAnswer;
        quiz.renderQuestion(); // To update "Saved" status
    },

    clearAnswer: () => {
        const q = state.currentQuiz.questions[state.currentQuiz.currentIndex];
        state.currentQuiz.tempAnswer = undefined;
        delete state.currentQuiz.answers[q.id];
        quiz.renderQuestion();
    },

    nextQuestion: () => {
        if (state.currentQuiz.currentIndex < state.currentQuiz.questions.length - 1) {
            state.currentQuiz.currentIndex++;
            // Load saved answer into temp for viewing/editing
            const q = state.currentQuiz.questions[state.currentQuiz.currentIndex];
            state.currentQuiz.tempAnswer = state.currentQuiz.answers[q.id];
            quiz.renderQuestion();
        }
    },

    prevQuestion: () => {
        if (state.currentQuiz.currentIndex > 0) {
            state.currentQuiz.currentIndex--;
            // Load saved answer into temp for viewing/editing
            const q = state.currentQuiz.questions[state.currentQuiz.currentIndex];
            state.currentQuiz.tempAnswer = state.currentQuiz.answers[q.id];
            quiz.renderQuestion();
        }
    },

    startTimer: () => {
        const timerEl = document.getElementById('quiz-timer');
        state.currentQuiz.timerId = setInterval(() => {
            state.currentQuiz.timeLimit--;

            const mins = Math.floor(state.currentQuiz.timeLimit / 60);
            const secs = state.currentQuiz.timeLimit % 60;
            timerEl.innerText = `Time: ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

            if (state.currentQuiz.timeLimit <= 0) {
                clearInterval(state.currentQuiz.timerId);
                alert('Time is up! Submitting quiz.');
                quiz.submitQuiz(true);
            }
        }, 1000);
    },

    submitQuiz: (force = false) => {
        // Check if all answered
        const allAnswered = state.currentQuiz.questions.every(q => state.currentQuiz.answers[q.id] !== undefined);
        if (!force && !allAnswered) {
            alert('Please answer all questions before submitting.');
            return;
        }

        clearInterval(state.currentQuiz.timerId);

        // Calculate Score
        let score = 0;
        state.currentQuiz.questions.forEach(q => {
            if (state.currentQuiz.answers[q.id] === q.correct) {
                score += 10; // 10 points per question
            }
        });

        const totalPossible = state.currentQuiz.questions.length * 10;

        // Save Result
        if (state.currentQuiz.assignmentId) {
            const result = {
                id: Date.now().toString(),
                assignmentId: state.currentQuiz.assignmentId,
                student: state.currentUser.username,
                score: score,
                total: totalPossible,
                answers: state.currentQuiz.answers,
                timestamp: new Date().toISOString()
            };
            const results = db.get('results');
            results.push(result);
            db.set('results', results);
        }

        // Show Results
        app.navigateTo('results');
        document.getElementById('final-score').innerText = score;
        document.getElementById('total-score').innerText = totalPossible;

        if (score === totalPossible) document.getElementById('result-message').innerText = "Perfect Score! Outstanding!";
        else if (score > totalPossible * 0.7) document.getElementById('result-message').innerText = "Great job! Keep it up.";
        else document.getElementById('result-message').innerText = "Good effort. Keep practicing!";
    }
};

// Initialize App
app.init();
