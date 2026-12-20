//alert("JavaScript is connected!");

// Array to store patient records
const patients = [];

// Generate unique patient ID
let patientCounter = 1;

function generatePatientID() {
    return "P" + String(patientCounter++).padStart(4, "0");
}

// Variable to track the patient being edited
let editingPatientID = null; 

// Store the selected sorting column
let sortColumn = "";

// Track ascending or descending order
let sortAscending = true;

// Store the selected filtering column
let filterColumn = "";

// Store the filtering value
let filterValue = "";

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
    updateStatistics();
    console.log(patientData);
}

// Display patients in table
function displayPatients() {

    const tableBody = document.getElementById("patientTableBody");

    tableBody.innerHTML = "";

    // Create a copy of the patient records
let displayedPatients = [...patients];


// FILTER PATIENT RECORDS
if (filterColumn && filterValue) {

    displayedPatients = displayedPatients.filter(patient => {

        let value;

        // Calculate age if filtering by age
        if (filterColumn === "age") {

            value = calculateAge(patient.dateOfBirth);

        } else {

            value = patient[filterColumn];
        }

        return String(value ?? "")
            .toLowerCase()
            .includes(filterValue);
    });
}


// SORT PATIENT RECORDS
if (sortColumn) {

    displayedPatients.sort((a, b) => {

        let valueA;
        let valueB;

        if (sortColumn === "age") {

            valueA = calculateAge(a.dateOfBirth);
            valueB = calculateAge(b.dateOfBirth);

        } else {

            valueA = a[sortColumn];
            valueB = b[sortColumn];
        }

        // Sort numerical values
        if (
            sortColumn === "age" ||
            sortColumn === "height" ||
            sortColumn === "weight" ||
            sortColumn === "bmi"
        ) {

            return sortAscending
                ? Number(valueA) - Number(valueB)
                : Number(valueB) - Number(valueA);
        }

        // Sort text values
        valueA = String(valueA ?? "").toLowerCase();
        valueB = String(valueB ?? "").toLowerCase();

        return sortAscending
            ? valueA.localeCompare(valueB)
            : valueB.localeCompare(valueA);
    });
}


// Display matching records
if (displayedPatients.length === 0) {

    tableBody.innerHTML = `
        <tr>
            <td colspan="14">
                No matching patient records found.
            </td>
        </tr>
    `;

    return;
}

displayedPatients.forEach(patient => {

        tableBody.innerHTML += `
            <tr>
                <td>${patient.patientID}</td>
                <td>${patient.firstName}</td>
                <td>${patient.lastName}</td>
                <td>${formatUKDate(patient.dateOfBirth)}</td>
                <td>${calculateAge(patient.dateOfBirth)}</td>
                <td>${patient.height} cm</td>
                <td>${patient.weight} kg</td>
                <td>${patient.sex}</td>
                <td>${patient.mobile}</td>
                <td>${patient.email}</td>
                <td>${patient.healthInformation}</td>
                <td>${patient.bmi}</td>
                <td>${patient.bmiCategory}</td>
                <td>
                    <button onclick="editPatient('${patient.patientID}')">Edit</button>
                    <button onclick="deletePatient('${patient.patientID}')">Delete</button>
                </td>
            </tr>
        `;
    });
}

// Search patient records
function searchPatients() {

    const searchValue =
        document.getElementById("searchInput")
        .value
        .trim()
        .toLowerCase();

    const tableBody =
        document.getElementById("patientTableBody");

    tableBody.innerHTML = "";

    const matchingPatients =
        patients.filter(patient =>

            patient.patientID.toLowerCase().includes(searchValue) ||

            patient.firstName.toLowerCase().includes(searchValue) ||

            patient.lastName.toLowerCase().includes(searchValue)

        );

    if (matchingPatients.length === 0) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="14">
                    No matching patient records found.
                </td>
            </tr>
        `;

        return;
    }

    matchingPatients.forEach(patient => {

        tableBody.innerHTML += `
        <tr>
            <td>${patient.patientID}</td>
            <td>${patient.firstName}</td>
            <td>${patient.lastName}</td>
            <td>${formatUKDate(patient.dateOfBirth)}</td>
            <td>${calculateAge(patient.dateOfBirth)}</td>
            <td>${patient.height} cm</td>
            <td>${patient.weight} kg</td>
            <td>${patient.sex}</td>
            <td>${patient.mobile}</td>
            <td>${patient.email}</td>
            <td>${patient.healthInformation}</td>
            <td>${patient.bmi}</td>
            <td>${patient.bmiCategory}</td>
            <td>
                <button onclick="editPatient('${patient.patientID}')">
                    Edit
                </button>

                <button onclick="deletePatient('${patient.patientID}')">
                    Delete
                </button>
            </td>
        </tr>
        `;
    });
}

//function to clear search results and display all patients
function showAllPatients() {

    document.getElementById("searchInput").value = "";  
    displayPatients();
}

// Apply filter to patient records
function applyFilter() {

    // Get selected column
    filterColumn =
        document.getElementById("filterColumn").value;

    // Get filter value
    filterValue =
        document.getElementById("filterValue")
        .value.trim().toLowerCase();

    // Update displayed records
    displayPatients();
}


// Clear the filter
function clearFilter() {

    // Reset filtering variables
    filterColumn = "";
    filterValue = "";

    // Clear input field
    document.getElementById("filterValue").value = "";

    // Display patient records
    displayPatients();
}

// Sort patient records
function sortPatients(column) {

    // Reverse order if the same column is selected
    if (sortColumn === column) {

        sortAscending = !sortAscending;

    } else {

        // Set new sorting column
        sortColumn = column;

        // Start with ascending order
        sortAscending = true;
    }

    // Refresh patient table
    displayPatients();
}

function updateStatistics() {

    // Total number of patients
    document.getElementById("totalPatients").textContent =
        patients.length;

    let totalMaleBMI = 0;
    let maleCount = 0;

    let totalFemaleBMI = 0;
    let femaleCount = 0;

    let underweightCount = 0;
    let healthyCount = 0;
    let overweightCount = 0;
    let obeseCount = 0;

    let female50Plus = 0;

    patients.forEach(patient => {

        // Average BMI by sex
        if (patient.sex === "Male") {
            totalMaleBMI +=Number(patient.bmi);
            maleCount++;
        }

        if (patient.sex === "Female") {
            totalFemaleBMI += Number(patient.bmi);
            femaleCount++;
        }

        // BMI categories
        if (patient.bmi < 18.5) {
            underweightCount++;
        }
        else if (patient.bmi < 25) {
            healthyCount++;
        }
        else if (patient.bmi < 30) {
            overweightCount++;
        }
        else {
            obeseCount++;
        }

        // Female patients aged 50+
        if (
            patient.sex === "Female" &&
            calculateAge(patient.dateOfBirth) >= 50
        ) {
            female50Plus++;
        }
    });

    document.getElementById("averageMaleBMI").textContent =
        maleCount > 0
            ? (totalMaleBMI / maleCount).toFixed(1)
            : 0;

    document.getElementById("averageFemaleBMI").textContent =
        femaleCount > 0
            ? (totalFemaleBMI / femaleCount).toFixed(1)
            : 0;

    document.getElementById("underweightCount").textContent =
        underweightCount;

    document.getElementById("healthyCount").textContent =
        healthyCount;

    document.getElementById("overweightCount").textContent =
        overweightCount;

    document.getElementById("obeseCount").textContent =
        obeseCount;

    document.getElementById("female50Plus").textContent =
        female50Plus;
}

//Function to edit patient record
function editPatient(patientID) {

    // Find the selected patient
    const patient = patients.find(
        p => p.patientID === patientID
    );

    // Stop if patient is not found
    if (!patient) {
        alert("Patient not found.");
        return;
    }

    // Store ID of patient being edited
    editingPatientID = patientID;

    // Populate form fields
    document.getElementById("firstName").value =
        patient.firstName;

    document.getElementById("lastName").value =
        patient.lastName;

    document.getElementById("dateOfBirth").value =
        patient.dateOfBirth;

    document.getElementById("height").value =
        patient.height;

    document.getElementById("weight").value =
        patient.weight;

    document.getElementById("sex").value =
        patient.sex;

    document.getElementById("mobile").value =
        patient.mobile;

    document.getElementById("email").value =
        patient.email;

    document.getElementById("healthInformation").value =
        patient.healthInformation;

    // Change button text
    document.querySelector(
        "#patientForm button[type='submit']"
    ).textContent = "Update Patient Record";
    updateStatistics();
}

//Function to delete patient record
function deletePatient(patientID) {
    if (!confirm("Are you sure you want to delete this patient record?")) {
        return;
    }
    const index = patients.findIndex(p => p.patientID === patientID);
    if (index !== -1) {
        patients.splice(index, 1);
        savePatientsToLocalStorage();
        displayPatients();
        alert("Patient record deleted successfully.");
        updateStatistics();
    }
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

    // Update existing patient if in edit mode
    if (editingPatientID) {

        const validation = validatePatient(patient);

        if (validation !== true) {
          alert(validation);
          return;
    }

        const existingPatient =
            patients.find(
                p => p.patientID === editingPatientID
            );

        existingPatient.firstName = patient.firstName;
        existingPatient.lastName = patient.lastName;
        existingPatient.dateOfBirth = patient.dateOfBirth;
        existingPatient.height = patient.height;
        existingPatient.weight = patient.weight;
        existingPatient.sex = patient.sex;
        existingPatient.mobile = patient.mobile;
        existingPatient.email = patient.email;
        existingPatient.healthInformation = patient.healthInformation;

        // Recalculate BMI
        existingPatient.bmi =
            calculateBMI(
                patient.weight,
                patient.height
            );

        existingPatient.bmiCategory =
            getBMICategory(
                existingPatient.bmi
            );

        savePatientsToLocalStorage();

        displayPatients();
        updateStatistics();

        alert("Patient details updated successfully.");

          this.reset();

        // Exit edit mode
        editingPatientID = null;

        document.querySelector(
            "#patientForm button[type='submit']"
        ).textContent =
            "Submit Patient Registration";

    } else {

        // Create new patient
        addPatient(patient);

    }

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
    updateStatistics();

//continue patientCounter
    patientCounter = patients.length + 1; 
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

// Enable sorting when a table heading is selected
document.querySelectorAll("th[data-sort]").forEach(header => {

    // Make heading keyboard accessible
    header.tabIndex = 0;

    // Sort when clicked
    header.addEventListener("click", function() {

        sortPatients(this.dataset.sort);
    });

    // Sort using keyboard
    header.addEventListener("keydown", function(event) {

        if (event.key === "Enter" || event.key === " ") {

            event.preventDefault();

            sortPatients(this.dataset.sort);
        }
    });
});

console.log(patients);