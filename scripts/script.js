//alert("JavaScript is connected!");

// Array to store patient records
const patients = [];

// Generate unique patient ID
let patientCounter = 1;

function generatePatientID() {
    return "P" + String(patientCounter++).padStart(4, "0");
}

// Calculate age from date of birth
function calculateAge(dateOfBirth) {

    const dob = new Date(dateOfBirth);
    const today = new Date();

    let age = today.getFullYear() - dob.getFullYear();

    const monthDifference = today.getMonth() - dob.getMonth();

    if (
        monthDifference < 0 ||
        (monthDifference === 0 && today.getDate() < dob.getDate())
    ) {
        age--;
    }

    return age;
}

// Format date as UK format
function formatUKDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-GB");
}

// Validate patient data
function validatePatient(patient) {

    // First Name
    if (
        !patient.firstName ||
        patient.firstName.length < 2 ||
        patient.firstName.length > 20
    ) {
        return "First name must be between 2 and 20 characters.";
    }

    // Last Name
    if (
        !patient.lastName ||
        patient.lastName.length < 2 ||
        patient.lastName.length > 30
    ) {
        return "Last name must be between 2 and 30 characters.";
    }

    // Date of Birth
    if (isNaN(new Date(patient.dateOfBirth).getTime())) {
        return "Date of birth is not valid.";
    }

    const age = calculateAge(patient.dateOfBirth);

    if (age < 0 || age > 120) {
        return "Age must be between 0 and 120 years.";
    }

    // Height
    if (patient.height < 30 || patient.height > 200) {
        return "Height must be between 30 and 200 cm.";
    }

    // Weight
    if (patient.weight < 1 || patient.weight > 200) {
        return "Weight must be between 1 and 200 kg.";
    }

    // Sex
    if (
        patient.sex !== "Male" &&
        patient.sex !== "Female"
    ) {
        return "Sex must be Male or Female.";
    }

    // Mobile
    if (patient.mobile.length !== 11) {
        return "Mobile number must contain 11 digits.";
    }

    if (!patient.mobile.startsWith("07")) {
        return "Mobile number must start with 07.";
    }

    // Email
    if (!patient.email.includes("@")) {
        return "Email address must contain @.";
    }

    if (!patient.email.includes(".")) {
        return "Email address must contain a full stop.";
    }

    return true;
}

// Calculate BMI
function calculateBMI(weight, height) {

    const heightInMetres = height / 100;

    const bmi = weight / (heightInMetres * heightInMetres);

    return bmi.toFixed(1);
}

// Determine BMI category
function getBMICategory(bmi) {

    bmi = Number(bmi);

    if (bmi < 18.5) {
        return "Underweight";
    }

    if (bmi < 25) {
        return "Normal";
    }

    if (bmi < 30) {
        return "Overweight";
    }

    return "Obese";
}

// Add patient function
function addPatient(patientData) {

    const validation = validatePatient(patientData);

    if (validation !== true) {
        alert(validation);
        return;
    }

    patientData.patientID = generatePatientID();

    patientData.bmi = calculateBMI(
        patientData.weight,
        patientData.height
    );

    patientData.bmiCategory = getBMICategory(
        patientData.bmi
    );

    patients.push(patientData);

    savePatientsToLocalStorage();

    displayPatients();

    console.log("Patient added successfully.");
    console.log(patientData);
}

// Display patients in table
function displayPatients() {

    const tableBody = document.getElementById("patientTableBody");

    tableBody.innerHTML = "";

    patients.forEach(patient => {

        tableBody.innerHTML += `
            <tr>
                <td>${patient.patientID}</td>
                <td>${patient.firstName}</td>
                <td>${patient.lastName}</td>
                <td>${formatUKDate(patient.dateOfBirth)}</td>
                <td>${patient.height} cm</td>
                <td>${patient.weight} kg</td>
                <td>${patient.sex}</td>
                <td>${patient.mobile}</td>
                <td>${patient.email}</td>
                <td>${patient.healthInformation}</td>
                <td>${patient.bmi}</td>
                <td>${patient.bmiCategory}</td>
            </tr>
        `;
    });
}

// Form submission
document.getElementById("patientForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const patient = {
        firstName: document.getElementById("firstName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        dateOfBirth: document.getElementById("dateOfBirth").value,
        height: Number(document.getElementById("height").value),
        weight: Number(document.getElementById("weight").value),
        sex: document.getElementById("sex").value,
        mobile: document.getElementById("mobile").value.trim(),
        email: document.getElementById("email").value.trim(),
        healthInformation: document.getElementById("healthInformation").value.trim()
    };

    addPatient(patient);

    this.reset();
});

//Save Patients to localStorage
function savePatientsToLocalStorage() {
    localStorage.setItem("patients", JSON.stringify(patients));
}

//load Patients from localStorage
function loadPatientsFromLocalStorage() {
    const storedPatients = localStorage.getItem("patients");
    if (storedPatients) {

        const loadedPatients = JSON.parse(storedPatients);

    patients.push(...loadedPatients);
    }
    displayPatients();

}

//load saved patient records
loadPatientsFromLocalStorage();

// Example patient - remove after testing local storage functionality
//addPatient({
//   firstName: "Wednesday",
//    lastName: "Adams",
//    dateOfBirth: "2000-06-04",
//    height: 180,
//    weight: 75,
//    sex: "Female",
//    mobile: "07712345678",
//    email: "w.adams@example.com",
//    healthInformation: "N/A"
//});

console.log(patients);