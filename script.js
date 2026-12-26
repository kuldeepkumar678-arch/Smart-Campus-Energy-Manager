let campusData = [];

// Load CSV dataset
async function loadCampusData() {
    const recommendation = document.getElementById("recommendation");
   
    try {
        recommendation.innerText = "Loading campus dataset...";

        const response = await fetch(
            "./smart_campus_demo_dataset_14_days.csv"
        );

        if (!response.ok) {
            throw new Error("CSV file not found. Check its filename.");
        }

        const csvText = await response.text();

        const lines = csvText.trim().split(/\r?\n/);

        const headers = lines[0].replace(/^\uFEFF/, "")
            .split(",").map(h => h.trim());

        const demandIndex = headers.indexOf(
            "demand_kWh_per_hour_synthetic"
        );

        const solarIndex = headers.indexOf(
            "solar_generation_kWh_per_hour_synthetic"
        );

        const hourIndex = headers.indexOf("hour_start");

        if ([demandIndex, solarIndex, hourIndex].includes(-1)) {
            throw new Error("Required CSV columns are missing.");
        }

        campusData = lines.slice(1).map(line => {
            const values = line.split(",");

            return {
                hour: values[hourIndex]?.trim(),
                demand: Number(values[demandIndex]),
                solar: Number(values[solarIndex])
            };
        });

        campusData = campusData.filter(row =>
            row.hour &&
            Number.isFinite(row.demand) &&
            Number.isFinite(row.solar)
        );

        if (campusData.length === 0) {
            throw new Error("No valid readings found in CSV.");
        }

        calculateEnergy();

    } catch (error) {
        console.error("Dataset error:", error);
        recommendation.innerText =
            "Dataset loading failed: " + error.message;
    }
}


// Calculate energy from the CSV dataset
function calculateEnergy() {

    if (campusData.length === 0) {
        document.getElementById("recommendation").innerText =
            "Please wait for the dataset to load.";
        return;
    }

    const tariff = Number(
        document.getElementById("tariff").value
    );

    if (!Number.isFinite(tariff) || tariff < 0) {
        alert("Enter a valid non-negative electricity tariff.");
        return;
    }

    // Group readings by hour
    const hourlyData = {};

    campusData.forEach(row => {

        if (!hourlyData[row.hour]) {
            hourlyData[row.hour] = {
                demand: 0,
                solar: 0,
                count: 0
            };
        }

        hourlyData[row.hour].demand += row.demand;
        hourlyData[row.hour].solar += row.solar;
        hourlyData[row.hour].count++;
    });

    let totalDemand = 0;
    let totalSolar = 0;
    let totalSolarUsed = 0;

    // Calculate average daily energy profile
    Object.values(hourlyData).forEach(hour => {

        const avgDemand = hour.demand / hour.count;
        const avgSolar = hour.solar / hour.count;

        totalDemand += avgDemand;
        totalSolar += avgSolar;

        totalSolarUsed += Math.min(
            avgDemand,
            avgSolar
        );
    });
    renderHourlyCharts(hourlyData);

    // Energy calculations
    const grid = Math.max(
        0,
        totalDemand - totalSolarUsed
    );

    const solarSufficiency = totalDemand > 0
        ? (totalSolarUsed / totalDemand) * 100
        : 0;

    const solarSelfConsumption = totalSolar > 0
        ? (totalSolarUsed / totalSolar) * 100
        : 0;

    const savings = totalSolarUsed * tariff;

    // Display dashboard values
    document.getElementById("demand").innerText =
        totalDemand.toFixed(2) + " kWh";

    document.getElementById("solarUsed").innerText =
        totalSolarUsed.toFixed(2) + " kWh";

    document.getElementById("grid").innerText =
        grid.toFixed(2) + " kWh";

    document.getElementById("utilisation").innerText =
        solarSufficiency.toFixed(2) + "%";

    document.getElementById("savings").innerText =
        "₹ " + savings.toFixed(2);

    // Generate recommendation
    let message =
        "14-day synthetic demonstration dataswt loaded successfully.";
        if (grid > 0) {
        message +=
            "Use solar energy first. Estimated grid requirement: " +
            grid.toFixed(2) + " kWh. ";
    } else {
        message +=
            "Solar generation meets the estimated demand. ";
    }

    message +=
        "Solar self-consumption: " +
        solarSelfConsumption.toFixed(2) + "%.";

    document.getElementById("recommendation").innerText =
        message;
}


// Load dataset when website opens
window.addEventListener("DOMContentLoaded", loadCampusData);
// Create hourly energy analysis graphs
let demandChartInstance = null;
let solarChartInstance = null;

function renderHourlyCharts(hourlyData) {

    const hours = Object.keys(hourlyData).sort();

    const demandValues = hours.map(hour =>
        hourlyData[hour].demand /
        hourlyData[hour].count
    );

    const solarValues = hours.map(hour =>
        hourlyData[hour].solar /
        hourlyData[hour].count
    );

    // Remove old charts before updating
    if (demandChartInstance) {
        demandChartInstance.destroy();
    }

    if (solarChartInstance) {
        solarChartInstance.destroy();
    }

    // Demand graph
    demandChartInstance = new Chart(
        document.getElementById("demandChart"),
        {
            type: "line",
            data: {
                labels: hours,
                datasets: [{
                    label: "Energy Demand (kWh)",
                    data: demandValues,
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Energy (kWh)"
                        }
                    }
                }
            }
        }
    );

    // Solar generation graph
    solarChartInstance = new Chart(
        document.getElementById("solarChart"),
        {
            type: "line",
            data: {
                labels: hours,
                datasets: [{
                    label: "Solar Generation (kWh)",
                    data: solarValues,
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: "Energy (kWh)"
                        }
                    }
                }
            }
        }
    );
}