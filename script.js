document.addEventListener('DOMContentLoaded', () => {
    // --- Login Logic ---
    const loginBtn = document.getElementById('login-btn');
    const loginContainer = document.getElementById('login-container');
    const appContainer = document.getElementById('app-container');
    const errorMsg = document.getElementById('login-error');

    loginBtn.addEventListener('click', () => {
        const user = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        // Simple Client-Side Check (Demo Only)
        if (user === 'admin' && pass === 'steel123') {
            loginContainer.classList.add('hidden');
            appContainer.classList.remove('hidden');
        } else {
            errorMsg.textContent = "Invalid credentials. Try admin / steel123";
        }
    });

    // --- State Management ---
    const state = {
        scope1: 0,
        scope2: 0,
        scope3: 0,
        production: 1000
    };

    let chartInstance = null;

    // --- Tab Switching ---
    const tabs = document.querySelectorAll('.tab-btn');
    const contents = document.querySelectorAll('.tab-content');

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class from all
            tabs.forEach(t => t.classList.remove('active'));
            contents.forEach(c => c.classList.remove('active'));

            // Add active to clicked
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab');
            document.getElementById(targetId).classList.add('active');

            // If switching to summary, update chart
            if (targetId === 'summary') {
                updateChart();
            }
        });
    });

    // --- Calculation Logic ---

    // Helper to get value safely
    const getVal = (id) => {
        const el = document.getElementById(id);
        return el ? (parseFloat(el.value) || 0) : 0;
    };

    function calculateScope1() {
        let total = 0;
        // Sum all inputs with class 's1-input'
        document.querySelectorAll('.s1-input').forEach(input => {
            total += parseFloat(input.value) || 0;
        });

        state.scope1 = total;
        document.getElementById('s1-total-display').textContent = total.toFixed(2);
        updateSummary();
    }

    function calculateScope2() {
        let totalMWh = 0;
        // Sum all inputs with class 's2-input' (Electricity consumption)
        document.querySelectorAll('.s2-input').forEach(input => {
            totalMWh += parseFloat(input.value) || 0;
        });

        const factor = getVal('s2-factor');
        const total = totalMWh * factor;

        state.scope2 = total;
        document.getElementById('s2-total-display').textContent = total.toFixed(2);
        updateSummary();
    }

    function calculateScope3() {
        let total = 0;
        // Sum all inputs with class 's3-input'
        document.querySelectorAll('.s3-input').forEach(input => {
            total += parseFloat(input.value) || 0;
        });

        state.scope3 = total;
        document.getElementById('s3-total-display').textContent = total.toFixed(2);
        updateSummary();
    }

    function updateSummary() {
        state.production = getVal('steel-production') || 1; // Avoid divide by zero

        const grandTotal = state.scope1 + state.scope2 + state.scope3;
        const intensity = grandTotal / state.production;

        document.getElementById('grand-total').textContent = grandTotal.toFixed(2);
        document.getElementById('intensity').textContent = intensity.toFixed(2);

        updateTrafficLight(intensity);
    }

    function updateTrafficLight(intensity) {
        const lights = document.querySelectorAll('.light');
        lights.forEach(l => l.classList.remove('active'));
        const statusText = document.getElementById('status-text');

        if (intensity === 0 && state.scope1 === 0) {
            statusText.textContent = "Enter data to see status";
            statusText.style.color = "#94a3b8";
            return;
        }

        // Benchmarks (Arbitrary for demo: <1.5 Green, 1.5-2.5 Yellow, >2.5 Red)
        if (intensity < 1.5) {
            document.querySelector('.light.green').classList.add('active');
            statusText.textContent = "Low Emission Intensity (Good)";
            statusText.style.color = "var(--success)";
        } else if (intensity < 2.5) {
            document.querySelector('.light.yellow').classList.add('active');
            statusText.textContent = "Moderate Intensity (Needs Improvement)";
            statusText.style.color = "var(--warning)";
        } else {
            document.querySelector('.light.red').classList.add('active');
            statusText.textContent = "High Emission Intensity (Critical)";
            statusText.style.color = "var(--danger)";
        }
    }

    // --- Event Listeners ---

    // Attach listeners to all static inputs
    const inputs = document.querySelectorAll('input, select');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            calculateScope1();
            calculateScope2();
            calculateScope3();
        });
    });


    // --- Chart.js Integration ---
    function updateChart() {
        const ctx = document.getElementById('emissionsChart');
        if (!ctx) return;

        if (chartInstance) {
            chartInstance.destroy();
        }

        // Check if Chart is loaded
        if (typeof Chart === 'undefined') {
            ctx.parentElement.innerHTML = '<p style="text-align:center; color:#666;">Chart.js not loaded (No Internet?)</p>';
            return;
        }

        chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Scope 1 (Direct)', 'Scope 2 (Indirect)', 'Scope 3 (Precursors)'],
                datasets: [{
                    data: [state.scope1, state.scope2, state.scope3],
                    backgroundColor: ['#ef4444', '#eab308', '#0ea5e9'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: '#94a3b8' }
                    }
                }
            }
        });
    }
});
