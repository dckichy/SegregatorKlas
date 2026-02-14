let currentClass = '';
let selectedGroup = 'Grupa 1';
let editingStudentIndex = null;

// --- FUNKCJE POMOCNICZE DO ZARZĄDZANIA WIDOKIEM I ANIMACJAMI ---

function showSection(sectionId) {
    const sections = {
        main: document.querySelector('main'),
        classDetails: document.getElementById('classDetails'),
        studentDetails: document.getElementById('studentDetails')
    };

    Object.keys(sections).forEach(id => {
        const section = sections[id];
        if (id === sectionId) {
            section.classList.remove('hidden');
            void section.offsetWidth; // Wymuszenie reflow dla animacji
            section.classList.add('fade-in');
        } else {
            section.classList.add('hidden');
            section.classList.remove('fade-in');
        }
    });
}

function getAllStudents() {
    return JSON.parse(localStorage.getItem('segregatorStudents')) || {};
}

function saveAllStudents(data) {
    localStorage.setItem('segregatorStudents', JSON.stringify(data));
}

// --- GŁÓWNA NAWIGACJA ---

function openClass(className) {
    currentClass = className;
    document.getElementById('className').textContent = `Klasa: ${className}`;
    loadStudents();
    showSection('classDetails');
}

function goBack() {
    hideAddStudentForm();
    showSection('main');
}

function goBackToClass() {
    hideEditStudentForm();
    showSection('classDetails');
}

// --- DODAWANIE UCZNIA ---

function showAddStudentForm() {
    document.getElementById('addStudentForm').classList.remove('hidden');
    selectGroup('Grupa 1');
}

function hideAddStudentForm() {
    document.getElementById('addStudentForm').classList.add('hidden');
    document.getElementById('studentName').value = '';
    document.getElementById('studentDescriptionInput').value = '';
}

function selectGroup(group) {
    selectedGroup = group;
    document.getElementById('group1Btn').classList.toggle('selected', group === 'Grupa 1');
    document.getElementById('group2Btn').classList.toggle('selected', group === 'Grupa 2');
}

function addStudent() {
    const name = document.getElementById('studentName').value.trim();
    const description = document.getElementById('studentDescriptionInput').value.trim();

    if (name === '') {
        alert('Imię i nazwisko nie mogą być puste!');
        return;
    }

    const allStudents = getAllStudents();
    if (!allStudents[currentClass]) {
        allStudents[currentClass] = [];
    }
    allStudents[currentClass].push({ name, description, group: selectedGroup });

    saveAllStudents(allStudents);
    loadStudents();
    hideAddStudentForm();
}

// --- WYŚWIETLANIE I ZARZĄDZANIE UCZNIAMI W KLASIE ---

function loadStudents() {
    const allStudents = getAllStudents();
    const studentsForClass = allStudents[currentClass] || [];

    const group1Container = document.getElementById('group1');
    const group2Container = document.getElementById('group2');

    group1Container.innerHTML = '';
    group2Container.innerHTML = '';

    studentsForClass.forEach((student, index) => {
        const studentCard = document.createElement('div');
        studentCard.className = 'student-card';
        studentCard.innerHTML = `
            <h4>${student.name}</h4>
            <button class="delete-btn" onclick="event.stopPropagation(); deleteStudent(${index})">✖</button>
        `;

        studentCard.addEventListener('click', () => {
            showStudentDetails(student, index);
        });

        const targetContainer = student.group === 'Grupa 1' ? group1Container : group2Container;
        targetContainer.appendChild(studentCard);
    });
}

function deleteStudent(indexToDelete) {
    if (confirm('Czy na pewno chcesz usunąć tego ucznia?')) {
        const allStudents = getAllStudents();
        const studentsForClass = allStudents[currentClass] || [];
        studentsForClass.splice(indexToDelete, 1);
        allStudents[currentClass] = studentsForClass;
        saveAllStudents(allStudents);
        loadStudents();
    }
}

function showStudentDetails(student, index) {
    editingStudentIndex = index;
    document.getElementById('studentClassName').textContent = `Klasa: ${currentClass}`;
    document.getElementById('studentGroupName').textContent = `Grupa: ${student.group}`;
    document.getElementById('studentFullName').textContent = student.name;
    // Ustawienie opisu w elemencie <p id="studentDescription">
    document.getElementById('studentDescription').textContent = student.description || 'Brak opisu';
    showSection('studentDetails');
}

// --- EDYCJA UCZNIA ---

function showEditStudentForm() {
    const allStudents = getAllStudents();
    const student = allStudents[currentClass][editingStudentIndex];

    document.getElementById('editStudentName').value = student.name;
    document.getElementById('editStudentDescription').value = student.description || '';

    selectEditGroup(student.group);
    document.getElementById('editStudentForm').classList.remove('hidden');
}

function hideEditStudentForm() {
    document.getElementById('editStudentForm').classList.add('hidden');
}

function selectEditGroup(group) {
    document.getElementById('editGroup1Btn').classList.toggle('selected', group === 'Grupa 1');
    document.getElementById('editGroup2Btn').classList.toggle('selected', group === 'Grupa 2');
}

function saveEditedStudent() {
    const newName = document.getElementById('editStudentName').value.trim();
    const newDescription = document.getElementById('editStudentDescription').value.trim();
    const newGroup = document.querySelector('#editStudentForm .group-btn.selected').textContent;

    if (newName === '') {
        alert('Imię i nazwisko nie mogą być puste!');
        return;
    }

    const allStudents = getAllStudents();
    allStudents[currentClass][editingStudentIndex] = {
        name: newName,
        description: newDescription,
        group: newGroup
    };

    saveAllStudents(allStudents);
    loadStudents();
    hideEditStudentForm();
    goBackToClass();
}

// --- INICJALIZACJA APLIKACJI ---

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('classDetails').classList.add('hidden');
    document.getElementById('studentDetails').classList.add('hidden');
});