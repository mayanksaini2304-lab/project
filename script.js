let wasteData = JSON.parse(localStorage.getItem('ecoSysData')) || [];

// 1. NAVIGATION SYSTEM
function showPage(pageId) {
    document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));
    document.getElementById(`page-${pageId}`).classList.remove('hidden');
    
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('bg-emerald-600', 'text-white'));
    // (Logic for highlighting active button)
}

// 2. THEME ENGINE
function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.toggle('dark');
    document.getElementById('themeIcon').className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    document.getElementById('themeText').innerText = isDark ? 'Light Mode' : 'Dark Mode';
}

// 3. CHARTS
const pieCtx = document.getElementById('wastePieChart').getContext('2d');
const barCtx = document.getElementById('locationBarChart').getContext('2d');
let pieChart, barChart;

function initCharts() {
    pieChart = new Chart(pieCtx, {
        type: 'doughnut',
        data: { labels: [], datasets: [{ data: [], backgroundColor: ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444'], borderWidth: 0 }] },
        options: { cutout: '80%', plugins: { legend: { position: 'bottom' } } }
    });

    barChart = new Chart(barCtx, {
        type: 'bar',
        data: { labels: [], datasets: [{ label: 'kg', data: [], backgroundColor: '#10b981', borderRadius: 10 }] },
        options: { scales: { y: { beginAtZero: true, grid: { display: false } } } }
    });
}

// 4. CORE LOGIC & HEATMAP
function updateSystem() {
    const totals = {};
    const locTotals = {};
    let grandTotal = 0;

    wasteData.forEach(entry => {
        grandTotal += parseFloat(entry.qty);
        totals[entry.type] = (totals[entry.type] || 0) + parseFloat(entry.qty);
        locTotals[entry.loc] = (locTotals[entry.loc] || 0) + parseFloat(entry.qty);
    });

    // Update Stats
    document.getElementById('statTotal').innerText = `${grandTotal.toFixed(1)} kg`;
    document.getElementById('statScore').innerText = grandTotal > 100 ? 'B+' : 'A+';
    document.getElementById('carbonClock').innerText = `${(grandTotal * 2.3).toFixed(3)} kg`;

    // Update Charts
    pieChart.data.labels = Object.keys(totals);
    pieChart.data.datasets[0].data = Object.values(totals);
    pieChart.update();

    barChart.data.labels = Object.keys(locTotals);
    barChart.data.datasets[0].data = Object.values(locTotals);
    barChart.update();

    renderHeatmap(locTotals);
    renderMarket();
}

function renderHeatmap(locData) {
    const grid = document.getElementById('heatmapGrid');
    grid.innerHTML = '';
    const locations = ['Mess', 'Hostel A', 'Library', 'Admin', 'Labs', 'Cafeteria', 'Parking', 'Sports Complex', 'Gate 1', 'Auditorium'];
    
    locations.forEach(loc => {
        const qty = locData[loc] || 0;
        let color = 'bg-emerald-500';
        if (qty > 10) color = 'bg-orange-400';
        if (qty > 30) color = 'bg-red-500';

        grid.innerHTML += `
            <div class="p-4 ${color} text-white rounded-2xl shadow-inner text-center">
                <div class="text-[10px] font-bold uppercase opacity-80">${loc}</div>
                <div class="text-xl font-bold">${qty}kg</div>
            </div>
        `;
    });
    document.getElementById('statHotspots').innerText = Object.values(locData).filter(v => v > 30).length;
}

function renderMarket() {
    const marketGrid = document.getElementById('marketGrid');
    const items = [
        { name: "Lab Manuals", cat: "Paper", status: "Available" },
        { name: "Plastic Beakers", cat: "Plastic", status: "Refurbished" },
        { name: "CPU Fans", cat: "E-Waste", status: "For Parts" }
    ];
    marketGrid.innerHTML = items.map(i => `
        <div class="bg-white dark:bg-darkCard p-6 rounded-2xl border border-slate-100 dark:border-slate-800">
            <span class="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full font-bold">${i.cat}</span>
            <h4 class="text-lg font-bold mt-2">${i.name}</h4>
            <p class="text-xs text-slate-500 mb-4">${i.status}</p>
            <button class="w-full py-2 bg-slate-900 text-white rounded-lg text-sm">Claim Resource</button>
        </div>
    `).join('');
}

// 5. EVENT HANDLERS
document.getElementById('wasteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newEntry = {
        type: document.getElementById('wasteType').value,
        qty: document.getElementById('quantity').value,
        loc: document.getElementById('location').value
    };
    wasteData.push(newEntry);
    localStorage.setItem('ecoSysData', JSON.stringify(wasteData));
    updateSystem();
    showPage('dashboard');
    e.target.reset();
});

// INITIALIZE
initCharts();
updateSystem();