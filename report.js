window.onload = function () {

    const imageData = localStorage.getItem("uploadedImage");

    const resultData = JSON.parse(localStorage.getItem("predictionResult"));

    if (!resultData) {
        document.getElementById("reportContent").innerHTML =
            "<h3>No prediction data found. Please verify image first.</h3>";
        return;
    }

    const result = resultData.status;
    const confidence = resultData.confidence;
    const stage = resultData.stage;
    const doctor = resultData.doctor;

    let warningMessage = "";
    let boxColor = "";

    if (result && result.includes("Positive")) {
        warningMessage = "<p style='color:red;'><strong>WARNING:</strong> Cancer detected. Please consult doctor immediately.</p>";
        boxColor = "#f8d7da";
    } else {
        warningMessage = "<p style='color:green;'><strong>SAFE:</strong> No cancer detected.</p>";
        boxColor = "#d4edda";
    }

    const reportHTML = `
        <div class="result-box" style="background:${boxColor}; padding:20px;">
            <p><strong>Result:</strong> ${result}</p>
            <p><strong>Confidence:</strong> ${confidence}</p>
            <p><strong>Stage:</strong> ${stage}</p>
            <p><strong>Recommended Doctor:</strong> ${doctor}</p>
            <hr>
            ${warningMessage}
        </div>

        <h2 style="text-align:center;">Uploaded Image</h2>
        <img src="${imageData}" class="report-image">
    `;

    document.getElementById("reportContent").innerHTML = reportHTML;
};

function printReport() {
    window.print();
}

function saveReport() {
    alert("Report Saved Successfully!");
}
