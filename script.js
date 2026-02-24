// ================= LOGIN FUNCTION =================
if (document.getElementById("loginForm")) {

    document.getElementById("loginForm").addEventListener("submit", function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        if (email === "admin@gmail.com" && password === "1234") {
            localStorage.setItem("loggedIn", "true");
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid Email or Password!");
        }
    });
}


// ================= PAGE PROTECTION =================
if (window.location.pathname.includes("dashboard.html")) {
    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.href = "index.html";
    }
}


// ================= GENDER SELECT (🔥 FIX ADDED) =================
function selectGender(element) {

    // Remove active from all boxes
    document.querySelectorAll(".gender-box").forEach(box => {
        box.classList.remove("active");
    });

    // Add active to clicked
    element.classList.add("active");

    // Store value in hidden input
    const genderInput = document.getElementById("genderInput");
    if (genderInput) {
        genderInput.value = element.textContent.trim();
    }
}


// ================= SAVE PATIENT DATA =================
function saveData() {

    let name = document.getElementById("name")?.value.trim() || "";
    let age = document.getElementById("age")?.value.trim() || "";
    let gender = document.getElementById("genderInput")?.value.trim() || "";
    let address = document.getElementById("address")?.value.trim() || "";
    let phone = document.getElementById("phone")?.value.trim() || "";

    if (!name || !age || !gender || !address || !phone) {
        alert("Please fill all fields including gender");
        return false;
    }

    if (isNaN(age) || age <= 0 || age > 120) {
        alert("Enter valid age");
        return false;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Enter valid 10-digit phone number");
        return false;
    }

    localStorage.setItem("patientData", JSON.stringify({
        name, age, gender, address, phone
    }));

    return true;
}


// ================= NEXT BUTTON =================
function goNext() {
    if (saveData()) {
        window.location.href = "prediction.html";
    }
}


// ================= IMAGE PREVIEW =================
if (document.getElementById("imageUpload")) {

    document.getElementById("imageUpload").addEventListener("change", function (event) {

        const reader = new FileReader();

        reader.onload = function () {
            const img = document.getElementById("preview");
            img.src = reader.result;
            img.style.display = "block";

            localStorage.setItem("uploadedImage", reader.result);
        };

        reader.readAsDataURL(event.target.files[0]);
    });
}


// ================= AI MODEL =================
let model;

async function loadModel() {

    let selectedModel = document.getElementById("modelType")?.value;

    if (!selectedModel) {
        alert("Please select model type");
        return false;
    }

    let URL = selectedModel === "lung"
        ? "./lungs-model/"
        : "./skin-model/";

    try {
        model = await tmImage.load(
            URL + "model.json",
            URL + "metadata.json"
        );
        return true;
    } catch (e) {
        console.error(e);
        return false;
    }
}


// ================= FINAL PREDICTION =================
async function verifyImage() {

    const resultBox = document.getElementById("result");
    const image = document.getElementById("preview");
    const fileInput = document.getElementById("imageUpload");

    if (!fileInput?.files[0]) {
        alert("Please upload image first");
        return;
    }

    resultBox.innerHTML = "Analyzing image...";

    const loaded = await loadModel();
    if (!loaded) {
        resultBox.innerHTML = "Model failed to load.";
        return;
    }

    const prediction = await model.predict(image);

    let highest = prediction.reduce((prev, current) =>
        prev.probability > current.probability ? prev : current
    );

    // If confidence is too low, the image is likely not a medical scan
    if (highest.probability < 0.70) {
        resultBox.innerHTML = `
            <h3 style="color:orange;">⚠ Invalid Image Detected</h3>
            <p>Please upload a clear medical scan (CT, MRI, or Dermoscopy).</p>
        `;
        return;
    }

    let percentage = (highest.probability * 100).toFixed(2);
    let isCancer = highest.className.toLowerCase() === "cancer";

    const finalResult = {
        status: isCancer ? "Cancer Positive" : "Cancer Negative",
        confidence: percentage + "%"
    };

    // 🔥 Clear old data first
    localStorage.removeItem("predictionResult");

    // 🔥 Save ONLY this result
    localStorage.setItem("predictionResult", JSON.stringify(finalResult));

    resultBox.innerHTML = `
        <h3 style="color:${isCancer ? "red" : "green"};">
            ${finalResult.status}
        </h3>
        <p>Confidence: ${finalResult.confidence}</p>
        <br>
        <button onclick="window.location.href='report.html'">
            View Report
        </button>
    `;
}

// ================= REPORT PAGE AUTO LOAD =================
if (window.location.pathname.includes("report.html")) {

    const resultData = JSON.parse(localStorage.getItem("predictionResult"));
    const patientData = JSON.parse(localStorage.getItem("patientData"));
    const imageData = localStorage.getItem("uploadedImage");

    if (!resultData || !patientData) {
        document.getElementById("reportContent").innerHTML =
            "<h3>No prediction data found</h3>";
    } else {

        document.getElementById("reportContent").innerHTML = `
            <h2>Diagnostic Report</h2>
            <hr>

            <p><strong>Name:</strong> ${patientData.name}</p>
            <p><strong>Age:</strong> ${patientData.age}</p>
            <p><strong>Gender:</strong> ${patientData.gender}</p>
            <p><strong>Phone:</strong> ${patientData.phone}</p>

            <br>

            <h3 style="color:${resultData.status.includes("Positive") ? "red" : "green"};">
                ${resultData.status}
            </h3>
            <p><strong>Confidence:</strong> ${resultData.confidence}</p>
            <p><strong>Stage:</strong> ${resultData.stage}</p>
            <p><strong>Doctor:</strong> ${resultData.doctor}</p>

            <br>

            <img src="${imageData}" width="200" />
        `;
    }
}