// Student Result Management System - JavaScript


// Application state
const state = {
    students: [],
    subjects: [],
    results: [],
    activities: [
        { type: 'student', action: 'added', details: 'John Doe (S001)', time: '2 hours ago' },
        { type: 'result', action: 'updated', details: 'Jane Smith', time: 'Yesterday' },
        { type: 'subject', action: 'added', details: 'Mathematics', time: '2 days ago' }
    ]
};

// DOM Elements
const navLinks = document.querySelectorAll('.nav-link');
const contentSections = document.querySelectorAll('.content-section');
const totalStudentsEl = document.getElementById('total-students');
const totalSubjectsEl = document.getElementById('total-subjects');
const totalResultsEl = document.getElementById('total-results');
const topPerformerEl = document.getElementById('top-performer');
const activityListEl = document.getElementById('activity-list');
const studentForm = document.getElementById('student-form');
const resultForm = document.getElementById('result-form');
const subjectForm = document.getElementById('subject-form');
const resultStudentSelect = document.getElementById('result-student');
const marksContainer = document.getElementById('marks-container');
const calculateBtn = document.getElementById('calculate-btn');
const totalMarksEl = document.getElementById('total-marks');
const percentageEl = document.getElementById('percentage');
const overallGradeEl = document.getElementById('overall-grade');
const resultStatusEl = document.getElementById('result-status');
const searchInput = document.getElementById('search-input');
const filterClass = document.getElementById('filter-class');
const filterTerm = document.getElementById('filter-term');
const resultsTableBody = document.getElementById('results-table-body');
const resultDetailsModal = document.getElementById('result-details-modal');
const modalBody = document.getElementById('modal-body');
const subjectsListEl = document.getElementById('subjects-list');
const toast = document.getElementById('toast');

// Chart instance
let performanceChart = null;

// Initialize the application
function initApp() {
    // Load sample data
    loadSampleData();
    
    // Set up event listeners
    setupEventListeners();
    
    // Update dashboard stats
    updateDashboardStats();
    
    // Initialize chart
    initPerformanceChart();
    
    // Set current year in footer
    document.getElementById('current-year').textContent = new Date().getFullYear();
    
    // Show initial section (dashboard)
    showSection('dashboard');
}

// Load sample data for demonstration
function loadSampleData() {
    // Sample students
    state.students = [
        { id: 'S001', name: 'John Doe', class: '10', section: 'A', dob: '2006-05-15', gender: 'Male', email: 'john.doe@example.com', phone: '1234567890', address: '123 Main St, Anytown' },
        { id: 'S002', name: 'Jane Smith', class: '11', section: 'B', dob: '2005-08-22', gender: 'Female', email: 'jane.smith@example.com', phone: '9876543210', address: '456 Oak Ave, Somewhere' },
        { id: 'S003', name: 'Robert Johnson', class: '12', section: 'C', dob: '2004-11-30', gender: 'Male', email: 'robert.j@example.com', phone: '5551234567', address: '789 Pine Rd, Elsewhere' }
    ];
    
    // Sample subjects
    state.subjects = [
        { code: 'MATH101', name: 'Mathematics', class: '10', maxMarks: 100, description: 'Algebra, Geometry, Calculus' },
        { code: 'ENG102', name: 'English', class: '10', maxMarks: 100, description: 'Literature and Composition' },
        { code: 'SCI103', name: 'Science', class: '10', maxMarks: 100, description: 'Physics, Chemistry, Biology' },
        { code: 'SOC104', name: 'Social Studies', class: '10', maxMarks: 100, description: 'History, Geography, Civics' }
    ];
    
    // Sample results
    state.results = [
        { 
            id: 'R001', 
            studentId: 'S001', 
            studentName: 'John Doe',
            class: '10',
            term: 'Term 1',
            date: '2023-09-15',
            subjects: [
                { code: 'MATH101', name: 'Mathematics', marks: 85, maxMarks: 100, grade: 'A' },
                { code: 'ENG102', name: 'English', marks: 78, maxMarks: 100, grade: 'B+' },
                { code: 'SCI103', name: 'Science', marks: 92, maxMarks: 100, grade: 'A' },
                { code: 'SOC104', name: 'Social Studies', marks: 88, maxMarks: 100, grade: 'A-' }
            ],
            totalMarks: 343,
            percentage: 85.75,
            grade: 'A',
            status: 'Pass'
        }
    ];
}

// Set up all event listeners
function setupEventListeners() {
    // Logout button
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('loggedIn');
            localStorage.removeItem('username');
            window.location.href = 'login.html';
        });
    }
    
    // Navigation
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            showSection(target);
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
        });
    });
    
    // Student form submission
    if (studentForm) {
        studentForm.addEventListener('submit', handleStudentFormSubmit);
        
        // Auto-generate student ID if empty
        const studentIdInput = document.getElementById('student-id');
        studentIdInput.addEventListener('blur', function() {
            if (!this.value.trim()) {
                const nextId = generateStudentId();
                this.value = nextId;
            }
        });
    }
    
    // Result form submission
    if (resultForm) {
        resultForm.addEventListener('submit', handleResultFormSubmit);
    }
    
    // Calculate button for results
    if (calculateBtn) {
        calculateBtn.addEventListener('click', calculateResult);
    }
    
    // Subject form submission
    if (subjectForm) {
        subjectForm.addEventListener('submit', handleSubjectFormSubmit);
    }
    
    // Search and filter for results
    if (searchInput) {
        searchInput.addEventListener('input', updateResultsTable);
    }
    
    if (filterClass) {
        filterClass.addEventListener('change', updateResultsTable);
    }
    
    if (filterTerm) {
        filterTerm.addEventListener('change', updateResultsTable);
    }
    
    // Close modal when clicking close button or outside modal
    const closeModalBtn = document.querySelector('.close-modal');
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', () => {
            resultDetailsModal.classList.remove('active');
        });
    }
    
    resultDetailsModal.addEventListener('click', (e) => {
        if (e.target === resultDetailsModal) {
            resultDetailsModal.classList.remove('active');
        }
    });
    
    // Initialize result student select
    updateStudentSelect();
    
    // Initialize subjects list
    updateSubjectsList();
}

// Show a specific section
function showSection(sectionId) {
    // Hide all sections
    contentSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show the selected section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Update specific content if needed
        if (sectionId === 'add-result') {
            updateMarksInputs();
        } else if (sectionId === 'view-results') {
            updateResultsTable();
        } else if (sectionId === 'manage-subjects') {
            updateSubjectsList();
        }
    }
}

// Update dashboard statistics
function updateDashboardStats() {
    totalStudentsEl.textContent = state.students.length;
    totalSubjectsEl.textContent = state.subjects.length;
    totalResultsEl.textContent = state.results.length;
    
    // Find top performer
    if (state.results.length > 0) {
        const topResult = state.results.reduce((prev, current) => {
            return (prev.percentage > current.percentage) ? prev : current;
        });
        topPerformerEl.textContent = topResult.studentName;
    } else {
        topPerformerEl.textContent = 'N/A';
    }
    
    // Update activity list
    updateActivityList();
}

// Update activity list
function updateActivityList() {
    activityListEl.innerHTML = '';
    
    state.activities.forEach(activity => {
        let iconClass = '';
        let iconBg = '';
        
        switch (activity.type) {
            case 'student':
                iconClass = 'fa-user-plus';
                iconBg = 'var(--primary-color)';
                break;
            case 'result':
                iconClass = 'fa-chart-bar';
                iconBg = 'var(--accent-color)';
                break;
            case 'subject':
                iconClass = 'fa-book';
                iconBg = 'var(--success-color)';
                break;
            default:
                iconClass = 'fa-info-circle';
                iconBg = 'var(--warning-color)';
        }
        
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        activityItem.innerHTML = `
            <i class="fas ${iconClass} activity-icon" style="background-color: ${iconBg}"></i>
            <div class="activity-details">
                <p>${activity.details} ${activity.action}</p>
                <span class="activity-time">${activity.time}</span>
            </div>
        `;
        
        activityListEl.appendChild(activityItem);
    });
}

// Initialize performance chart
function initPerformanceChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    // Sample data for chart
    const labels = ['Class 10', 'Class 11', 'Class 12'];
    const data = {
        labels: labels,
        datasets: [
            {
                label: 'Average Percentage',
                data: [75, 82, 78],
                backgroundColor: 'rgba(74, 111, 165, 0.5)',
                borderColor: 'rgba(74, 111, 165, 1)',
                borderWidth: 2,
                tension: 0.4
            },
            {
                label: 'Pass Rate (%)',
                data: [92, 88, 95],
                backgroundColor: 'rgba(23, 162, 184, 0.5)',
                borderColor: 'rgba(23, 162, 184, 1)',
                borderWidth: 2,
                tension: 0.4
            }
        ]
    };
    
    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                },
                tooltip: {
                    mode: 'index',
                    intersect: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: 50,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    };
    
    performanceChart = new Chart(ctx, config);
}

// Generate a new student ID
function generateStudentId() {
    const lastId = state.students.length > 0 
        ? parseInt(state.students[state.students.length - 1].id.substring(1)) 
        : 0;
    return `S${(lastId + 1).toString().padStart(3, '0')}`;
}

// Handle student form submission
function handleStudentFormSubmit(e) {
    e.preventDefault();
    
    const student = {
        id: document.getElementById('student-id').value,
        name: document.getElementById('student-name').value,
        class: document.getElementById('student-class').value,
        section: document.getElementById('student-section').value,
        dob: document.getElementById('student-dob').value,
        gender: document.getElementById('student-gender').value,
        email: document.getElementById('student-email').value,
        phone: document.getElementById('student-phone').value,
        address: document.getElementById('student-address').value
    };
    
    // Add to state
    state.students.push(student);
    
    // Add activity
    state.activities.unshift({
        type: 'student',
        action: 'added',
        details: `${student.name} (${student.id})`,
        time: 'Just now'
    });
    
    // Update dashboard
    updateDashboardStats();
    
    // Update student select in result form
    updateStudentSelect();
    
    // Show success message
    showToast('Student added successfully!');
    
    // Reset form
    studentForm.reset();
    
    // Generate new ID for next student
    document.getElementById('student-id').value = generateStudentId();
}

// Update student select dropdown
function updateStudentSelect() {
    if (!resultStudentSelect) return;
    
    resultStudentSelect.innerHTML = '<option value="">Select Student</option>';
    
    state.students.forEach(student => {
        const option = document.createElement('option');
        option.value = student.id;
        option.textContent = `${student.name} (${student.id}) - Class ${student.class}${student.section}`;
        resultStudentSelect.appendChild(option);
    });
}

// Update marks input fields based on selected class
function updateMarksInputs() {
    if (!marksContainer) return;
    
    const selectedClass = document.getElementById('result-student').value 
        ? state.students.find(s => s.id === document.getElementById('result-student').value)?.class
        : '10'; // Default to class 10
    
    // Filter subjects for selected class
    const classSubjects = state.subjects.filter(subject => subject.class === selectedClass);
    
    marksContainer.innerHTML = '';
    
    if (classSubjects.length === 0) {
        marksContainer.innerHTML = '<div class="marks-row"><div class="subject-name">No subjects found for this class. Please add subjects first.</div></div>';
        return;
    }
    
    classSubjects.forEach(subject => {
        const marksRow = document.createElement('div');
        marksRow.className = 'marks-row';
        marksRow.innerHTML = `
            <div class="subject-name">${subject.name} (${subject.code})</div>
            <input type="number" class="marks-input" data-subject="${subject.code}" placeholder="Enter marks" min="0" max="${subject.maxMarks}" value="">
            <span class="grade-display" id="grade-${subject.code}">-</span>
        `;
        marksContainer.appendChild(marksRow);
    });
    
    // Add event listeners to marks inputs
    const marksInputs = document.querySelectorAll('.marks-input');
    marksInputs.forEach(input => {
        input.addEventListener('input', calculateResult);
    });
}

// Calculate result based on entered marks
function calculateResult() {
    const marksInputs = document.querySelectorAll('.marks-input');
    let totalMarks = 0;
    let totalMaxMarks = 0;
    let allSubjectsHaveMarks = true;
    
    marksInputs.forEach(input => {
        const marks = parseFloat(input.value) || 0;
        const subjectCode = input.getAttribute('data-subject');
        const subject = state.subjects.find(s => s.code === subjectCode);
        
        if (subject) {
            totalMaxMarks += subject.maxMarks;
            totalMarks += marks;
            
            // Calculate grade for this subject
            const grade = calculateGrade(marks, subject.maxMarks);
            document.getElementById(`grade-${subjectCode}`).textContent = grade;
            
            // Update color based on grade
            const gradeEl = document.getElementById(`grade-${subjectCode}`);
            gradeEl.className = 'grade-display';
            if (grade === 'F') {
                gradeEl.classList.add('fail-grade');
            }
        }
        
        // Check if all subjects have marks
        if (!input.value.trim()) {
            allSubjectsHaveMarks = false;
        }
    });
    
    // Update total marks and percentage
    totalMarksEl.textContent = totalMarks;
    
    if (totalMaxMarks > 0) {
        const percentage = (totalMarks / totalMaxMarks) * 100;
        percentageEl.textContent = `${percentage.toFixed(2)}%`;
        
        // Calculate overall grade
        const overallGrade = calculateGrade(totalMarks, totalMaxMarks);
        overallGradeEl.textContent = overallGrade;
        
        // Determine status
        const status = overallGrade === 'F' ? 'Fail' : 'Pass';
        resultStatusEl.textContent = status;
        
        // Update status color
        resultStatusEl.className = '';
        if (status === 'Pass') {
            resultStatusEl.classList.add('pass-status');
        } else {
            resultStatusEl.classList.add('fail-status');
        }
    } else {
        percentageEl.textContent = '0%';
        overallGradeEl.textContent = '-';
        resultStatusEl.textContent = '-';
    }
    
    return allSubjectsHaveMarks;
}

// Calculate grade based on marks
function calculateGrade(marks, maxMarks) {
    if (maxMarks === 0) return 'F';
    
    const percentage = (marks / maxMarks) * 100;
    
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B+';
    if (percentage >= 60) return 'B';
    if (percentage >= 50) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
}

// Handle result form submission
function handleResultFormSubmit(e) {
    e.preventDefault();
    
    // Check if all marks are entered
    const allMarksEntered = calculateResult();
    if (!allMarksEntered) {
        showToast('Please enter marks for all subjects', 'warning');
        return;
    }
    
    const studentId = document.getElementById('result-student').value;
    const student = state.students.find(s => s.id === studentId);
    
    if (!student) {
        showToast('Please select a valid student', 'warning');
        return;
    }
    
    const term = document.getElementById('result-term').value;
    if (!term) {
        showToast('Please select an examination term', 'warning');
        return;
    }
    
    // Collect subject marks
    const marksInputs = document.querySelectorAll('.marks-input');
    const resultSubjects = [];
    let totalMarks = 0;
    let totalMaxMarks = 0;
    
    marksInputs.forEach(input => {
        const marks = parseFloat(input.value) || 0;
        const subjectCode = input.getAttribute('data-subject');
        const subject = state.subjects.find(s => s.code === subjectCode);
        
        if (subject) {
            totalMaxMarks += subject.maxMarks;
            totalMarks += marks;
            
            resultSubjects.push({
                code: subject.code,
                name: subject.name,
                marks: marks,
                maxMarks: subject.maxMarks,
                grade: calculateGrade(marks, subject.maxMarks)
            });
        }
    });
    
    // Calculate overall result
    const percentage = totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100 : 0;
    const overallGrade = calculateGrade(totalMarks, totalMaxMarks);
    const status = overallGrade === 'F' ? 'Fail' : 'Pass';
    
    // Create result object
    const result = {
        id: `R${(state.results.length + 1).toString().padStart(3, '0')}`,
        studentId: studentId,
        studentName: student.name,
        class: student.class,
        term: term,
        date: new Date().toISOString().split('T')[0],
        subjects: resultSubjects,
        totalMarks: totalMarks,
        percentage: percentage,
        grade: overallGrade,
        status: status
    };
    
    // Add to state
    state.results.push(result);
    
    // Add activity
    state.activities.unshift({
        type: 'result',
        action: 'added',
        details: `${student.name}`,
        time: 'Just now'
    });
    
    // Update dashboard
    updateDashboardStats();
    
    // Show success message
    showToast('Result added successfully!');
    
    // Reset form
    resultForm.reset();
    updateMarksInputs();
    calculateResult();
    
    // Update results table if we're on that view
    if (document.getElementById('view-results').classList.contains('active')) {
        updateResultsTable();
    }
}

// Update results table with filtering
function updateResultsTable() {
    if (!resultsTableBody) return;
    
    let filteredResults = [...state.results];
    
    // Apply search filter
    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        filteredResults = filteredResults.filter(result => 
            result.studentName.toLowerCase().includes(searchTerm) || 
            result.studentId.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply class filter
    const classFilter = filterClass.value;
    if (classFilter) {
        filteredResults = filteredResults.filter(result => result.class === classFilter);
    }
    
    // Apply term filter
    const termFilter = filterTerm.value;
    if (termFilter) {
        filteredResults = filteredResults.filter(result => result.term === termFilter);
    }
    
    // Update table
    resultsTableBody.innerHTML = '';
    
    if (filteredResults.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = `<td colspan="9" class="no-data">No results found matching your criteria.</td>`;
        resultsTableBody.appendChild(row);
        return;
    }
    
    filteredResults.forEach(result => {
        const row = document.createElement('tr');
        
        // Determine status badge class
        let statusClass = '';
        if (result.status === 'Pass') {
            statusClass = 'pass-badge';
        } else {
            statusClass = 'fail-badge';
        }
        
        row.innerHTML = `
            <td>${result.studentId}</td>
            <td>${result.studentName}</td>
            <td>Class ${result.class}</td>
            <td>${result.term}</td>
            <td>${result.totalMarks}</td>
            <td>${result.percentage.toFixed(2)}%</td>
            <td><span class="grade-badge">${result.grade}</span></td>
            <td><span class="status-badge ${statusClass}">${result.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn btn-primary view-result-btn" data-id="${result.id}">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="action-btn btn-danger delete-result-btn" data-id="${result.id}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </td>
        `;
        
        resultsTableBody.appendChild(row);
    });
    
    // Add event listeners to action buttons
    document.querySelectorAll('.view-result-btn').forEach(btn => {
        btn.addEventListener('click', () => viewResultDetails(btn.getAttribute('data-id')));
    });
    
    document.querySelectorAll('.delete-result-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteResult(btn.getAttribute('data-id')));
    });
}

// View result details
function viewResultDetails(resultId) {
    const result = state.results.find(r => r.id === resultId);
    
    if (!result) {
        showToast('Result not found', 'error');
        return;
    }
    
    // Build modal content
    let modalHTML = `
        <div class="result-details">
            <div class="student-info">
                <h4>Student Information</h4>
                <p><strong>Name:</strong> ${result.studentName}</p>
                <p><strong>ID:</strong> ${result.studentId}</p>
                <p><strong>Class:</strong> ${result.class}</p>
                <p><strong>Term:</strong> ${result.term}</p>
                <p><strong>Date:</strong> ${result.date}</p>
            </div>
            
            <div class="subject-scores">
                <h4>Subject-wise Scores</h4>
                <table class="subject-table">
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Marks Obtained</th>
                            <th>Maximum Marks</th>
                            <th>Grade</th>
                        </tr>
                    </thead>
                    <tbody>
    `;
    
    result.subjects.forEach(subject => {
        modalHTML += `
            <tr>
                <td>${subject.name} (${subject.code})</td>
                <td>${subject.marks}</td>
                <td>${subject.maxMarks}</td>
                <td><span class="grade-badge">${subject.grade}</span></td>
            </tr>
        `;
    });
    
    modalHTML += `
                    </tbody>
                </table>
            </div>
            
            <div class="result-summary-modal">
                <h4>Result Summary</h4>
                <div class="summary-grid">
                    <div class="summary-item-modal">
                        <span>Total Marks:</span>
                        <strong>${result.totalMarks}</strong>
                    </div>
                    <div class="summary-item-modal">
                        <span>Percentage:</span>
                        <strong>${result.percentage.toFixed(2)}%</strong>
                    </div>
                    <div class="summary-item-modal">
                        <span>Overall Grade:</span>
                        <strong class="grade-badge">${result.grade}</strong>
                    </div>
                    <div class="summary-item-modal">
                        <span>Status:</span>
                        <strong class="status-badge ${result.status === 'Pass' ? 'pass-badge' : 'fail-badge'}">${result.status}</strong>
                    </div>
                </div>
            </div>
            
            <div class="modal-actions">
                <button class="btn btn-primary print-result-btn">
                    <i class="fas fa-print"></i> Print Result
                </button>
                <button class="btn btn-secondary close-modal-btn">
                    <i class="fas fa-times"></i> Close
                </button>
            </div>
        </div>
    `;
    
    modalBody.innerHTML = modalHTML;
    resultDetailsModal.classList.add('active');
    
    // Add event listeners for modal buttons
    document.querySelector('.close-modal-btn')?.addEventListener('click', () => {
        resultDetailsModal.classList.remove('active');
    });
    
    document.querySelector('.print-result-btn')?.addEventListener('click', () => {
        printResult(result);
    });
}

// Print result
function printResult(result) {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Result - ${result.studentName}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
                .student-info { margin-bottom: 20px; }
                table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                th, td { border: 1px solid #000; padding: 8px; text-align: left; }
                th { background-color: #f2f2f2; }
                .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
                .summary-item { text-align: center; padding: 10px; border: 1px solid #000; }
                .footer { text-align: center; margin-top: 30px; font-size: 12px; }
                @media print {
                    body { margin: 0; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>Student Result Management System</h1>
                <h2>Academic Result</h2>
            </div>
            
            <div class="student-info">
                <p><strong>Student Name:</strong> ${result.studentName}</p>
                <p><strong>Student ID:</strong> ${result.studentId}</p>
                <p><strong>Class:</strong> ${result.class}</p>
                <p><strong>Term:</strong> ${result.term}</p>
                <p><strong>Date:</strong> ${result.date}</p>
            </div>
            
            <table>
                <thead>
                    <tr>
                        <th>Subject</th>
                        <th>Code</th>
                        <th>Marks Obtained</th>
                        <th>Maximum Marks</th>
                        <th>Grade</th>
                    </tr>
                </thead>
                <tbody>
    `);
    
    result.subjects.forEach(subject => {
        printWindow.document.write(`
            <tr>
                <td>${subject.name}</td>
                <td>${subject.code}</td>
                <td>${subject.marks}</td>
                <td>${subject.maxMarks}</td>
                <td>${subject.grade}</td>
            </tr>
        `);
    });
    
    printWindow.document.write(`
                </tbody>
            </table>
            
            <div class="summary">
                <div class="summary-item">
                    <strong>Total Marks</strong><br>
                    ${result.totalMarks}
                </div>
                <div class="summary-item">
                    <strong>Percentage</strong><br>
                    ${result.percentage.toFixed(2)}%
                </div>
                <div class="summary-item">
                    <strong>Overall Grade</strong><br>
                    ${result.grade}
                </div>
                <div class="summary-item">
                    <strong>Status</strong><br>
                    ${result.status}
                </div>
            </div>
            
            <div class="footer">
                <p>This is a computer-generated document. No signature is required.</p>
                <p>&copy; ${new Date().getFullYear()} Student Result Management System</p>
            </div>
            
            <div class="no-print" style="margin-top: 20px;">
                <button onclick="window.print()">Print</button>
                <button onclick="window.close()">Close</button>
            </div>
        </body>
        </html>
    `);
    
    printWindow.document.close();
}

// Delete result
function deleteResult(resultId) {
    if (confirm('Are you sure you want to delete this result? This action cannot be undone.')) {
        const index = state.results.findIndex(r => r.id === resultId);
        if (index !== -1) {
            state.results.splice(index, 1);
            
            // Update dashboard
            updateDashboardStats();
            
            // Update table
            updateResultsTable();
            
            showToast('Result deleted successfully');
        }
    }
}

// Handle subject form submission
function handleSubjectFormSubmit(e) {
    e.preventDefault();
    
    const subject = {
        code: document.getElementById('subject-code').value,
        name: document.getElementById('subject-name').value,
        class: document.getElementById('subject-class').value,
        maxMarks: parseInt(document.getElementById('subject-max-marks').value),
        description: document.getElementById('subject-description').value
    };
    
    // Check if subject code already exists
    const existingSubject = state.subjects.find(s => s.code === subject.code);
    if (existingSubject) {
        showToast('Subject code already exists. Please use a different code.', 'warning');
        return;
    }
    
    // Add to state
    state.subjects.push(subject);
    
    // Add activity
    state.activities.unshift({
        type: 'subject',
        action: 'added',
        details: `${subject.name}`,
        time: 'Just now'
    });
    
    // Update dashboard
    updateDashboardStats();
    
    // Show success message
    showToast('Subject added successfully!');
    
    // Reset form
    subjectForm.reset();
    
    // Update subjects list
    updateSubjectsList();
    
    // Update marks inputs if we're on the add result page
    if (document.getElementById('add-result').classList.contains('active')) {
        updateMarksInputs();
    }
}

// Update subjects list
function updateSubjectsList() {
    if (!subjectsListEl) return;
    
    subjectsListEl.innerHTML = '';
    
    if (state.subjects.length === 0) {
        subjectsListEl.innerHTML = `
            <div class="no-subjects">
                <i class="fas fa-book-open"></i>
                <p>No subjects added yet. Add your first subject using the form above.</p>
            </div>
        `;
        return;
    }
    
    // Group subjects by class
    const subjectsByClass = {};
    state.subjects.forEach(subject => {
        if (!subjectsByClass[subject.class]) {
            subjectsByClass[subject.class] = [];
        }
        subjectsByClass[subject.class].push(subject);
    });
    
    // Display subjects by class
    for (const className in subjectsByClass) {
        // Add class header
        const classHeader = document.createElement('h4');
        classHeader.textContent = `Class ${className}`;
        classHeader.style.marginTop = '1.5rem';
        classHeader.style.marginBottom = '0.5rem';
        classHeader.style.color = 'var(--primary-color)';
        subjectsListEl.appendChild(classHeader);
        
        // Add subjects for this class
        subjectsByClass[className].forEach(subject => {
            const subjectCard = document.createElement('div');
            subjectCard.className = 'subject-card';
            subjectCard.innerHTML = `
                <div class="subject-card-header">
                    <span class="subject-name">${subject.name}</span>
                    <span class="subject-code">${subject.code}</span>
                </div>
                <div class="subject-details">
                    <p><strong>Maximum Marks:</strong> ${subject.maxMarks}</p>
                    <p><strong>Description:</strong> ${subject.description || 'No description provided'}</p>
                </div>
                <div class="subject-actions">
                    <button class="btn btn-warning edit-subject-btn" data-code="${subject.code}">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn btn-danger delete-subject-btn" data-code="${subject.code}">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            `;
            subjectsListEl.appendChild(subjectCard);
        });
    }
    
    // Add event listeners to subject buttons
    document.querySelectorAll('.edit-subject-btn').forEach(btn => {
        btn.addEventListener('click', () => editSubject(btn.getAttribute('data-code')));
    });
    
    document.querySelectorAll('.delete-subject-btn').forEach(btn => {
        btn.addEventListener('click', () => deleteSubject(btn.getAttribute('data-code')));
    });
}

// Edit subject (placeholder function)
function editSubject(subjectCode) {
    const subject = state.subjects.find(s => s.code === subjectCode);
    if (subject) {
        // Populate form with subject data
        document.getElementById('subject-code').value = subject.code;
        document.getElementById('subject-name').value = subject.name;
        document.getElementById('subject-class').value = subject.class;
        document.getElementById('subject-max-marks').value = subject.maxMarks;
        document.getElementById('subject-description').value = subject.description || '';
        
        // Change form button to update
        const submitBtn = subjectForm.querySelector('button[type="submit"]');
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Subject';
        submitBtn.dataset.mode = 'update';
        submitBtn.dataset.code = subject.code;
        
        showToast('Subject loaded for editing. Update and save changes.');
    }
}

// Delete subject
function deleteSubject(subjectCode) {
    if (confirm('Are you sure you want to delete this subject? This will also delete all associated marks.')) {
        const index = state.subjects.findIndex(s => s.code === subjectCode);
        if (index !== -1) {
            state.subjects.splice(index, 1);
            
            // Also remove this subject from all results
            state.results.forEach(result => {
                result.subjects = result.subjects.filter(s => s.code !== subjectCode);
                // Recalculate result totals
                if (result.subjects.length > 0) {
                    result.totalMarks = result.subjects.reduce((sum, s) => sum + s.marks, 0);
                    const totalMaxMarks = result.subjects.reduce((sum, s) => sum + s.maxMarks, 0);
                    result.percentage = totalMaxMarks > 0 ? (result.totalMarks / totalMaxMarks) * 100 : 0;
                    result.grade = calculateGrade(result.totalMarks, totalMaxMarks);
                    result.status = result.grade === 'F' ? 'Fail' : 'Pass';
                } else {
                    // If no subjects left, remove the result
                    const resultIndex = state.results.findIndex(r => r.id === result.id);
                    if (resultIndex !== -1) {
                        state.results.splice(resultIndex, 1);
                    }
                }
            });
            
            // Update dashboard
            updateDashboardStats();
            
            // Update subjects list
            updateSubjectsList();
            
            showToast('Subject deleted successfully');
        }
    }
}

// Show toast notification
function showToast(message, type = 'success') {
    const toastIcon = toast.querySelector('.toast-icon');
    const toastMessage = toast.querySelector('.toast-message');
    
    // Set icon based on type
    switch (type) {
        case 'success':
            toastIcon.className = 'fas fa-check-circle toast-icon';
            toast.style.backgroundColor = 'var(--success-color)';
            break;
        case 'warning':
            toastIcon.className = 'fas fa-exclamation-circle toast-icon';
            toast.style.backgroundColor = 'var(--warning-color)';
            break;
        case 'error':
            toastIcon.className = 'fas fa-times-circle toast-icon';
            toast.style.backgroundColor = 'var(--danger-color)';
            break;
        default:
            toastIcon.className = 'fas fa-info-circle toast-icon';
            toast.style.backgroundColor = 'var(--accent-color)';
    }
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Additional CSS for dynamic elements
const additionalStyles = `
    .grade-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        background-color: #e8f4fd;
        color: var(--primary-color);
        font-weight: 600;
        font-size: 0.9rem;
    }
    
    .status-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-weight: 600;
        font-size: 0.9rem;
    }
    
    .pass-badge {
        background-color: #d4edda;
        color: #155724;
    }
    
    .fail-badge {
        background-color: #f8d7da;
        color: #721c24;
    }
    
    .fail-grade {
        color: var(--danger-color);
        font-weight: 700;
    }
    
    .pass-status {
        color: var(--success-color);
    }
    
    .fail-status {
        color: var(--danger-color);
    }
    
    .subject-table {
        width: 100%;
        border-collapse: collapse;
        margin: 1rem 0;
    }
    
    .subject-table th, .subject-table td {
        border: 1px solid #ddd;
        padding: 0.75rem;
        text-align: left;
    }
    
    .subject-table th {
        background-color: #f2f2f2;
    }
    
    .summary-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin: 1rem 0;
    }
    
    .summary-item-modal {
        background-color: #f9f9f9;
        padding: 1rem;
        border-radius: var(--border-radius);
        text-align: center;
    }
    
    .summary-item-modal span {
        display: block;
        font-size: 0.9rem;
        color: #666;
        margin-bottom: 0.5rem;
    }
    
    .summary-item-modal strong {
        font-size: 1.5rem;
        color: var(--primary-color);
    }
    
    .modal-actions {
        display: flex;
        gap: 1rem;
        margin-top: 1.5rem;
        justify-content: flex-end;
    }
`;

// Inject additional styles
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);