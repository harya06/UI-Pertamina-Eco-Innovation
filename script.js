/* ========================================
   COASTAL IOT FLOOD MONITORING DASHBOARD
   JavaScript - Data & Interactivity
   ======================================== */

// ==================== DUMMY DATA ====================

const nodesData = [
    {
        id: "NODE-01",
        name: "Node 1",
        location: "Kampung Pesisir",
        waterLevel_cm: 42,
        floatSwitch: false,
        rain: false,
        tilt_deg: 2.1,
        battery_percent: 85,
        online: true,
        rssi: -62,
        lastUpdate: new Date()
    },
    {
        id: "NODE-02",
        name: "Node 2",
        location: "Kanal Industri",
        waterLevel_cm: 58,
        floatSwitch: true,
        rain: true,
        tilt_deg: 4.5,
        battery_percent: 71,
        online: true,
        rssi: -68,
        lastUpdate: new Date(Date.now() - 60000)
    }
];

// Historical data for charts
const historicalData = {
    timestamps: generateTimeLabels(24),
    waterLevel: {
        node1: generateRandomData(24, 30, 55),
        node2: generateRandomData(24, 40, 70)
    },
    floatSwitch: {
        node1: generateBinaryData(24, 0.1),
        node2: generateBinaryData(24, 0.3)
    },
    rain: generateRainData(24),
    tilt: {
        node1: generateRandomData(24, 1, 4),
        node2: generateRandomData(24, 3, 6)
    }
};

// System logs
let systemLogs = [
    { timestamp: new Date(Date.now() - 30000), node: "NODE-02", sensor: "Float Switch", event: "Float switch ON – air mencapai ambang batas", status: "warning" },
    { timestamp: new Date(Date.now() - 60000), node: "NODE-02", sensor: "Ultrasonic", event: "Water level meningkat: 58 cm (threshold: 50 cm)", status: "warning" },
    { timestamp: new Date(Date.now() - 120000), node: "NODE-02", sensor: "Raindrop", event: "Hujan terdeteksi", status: "info" },
    { timestamp: new Date(Date.now() - 180000), node: "NODE-01", sensor: "System", event: "Data berhasil disinkronkan", status: "success" },
    { timestamp: new Date(Date.now() - 300000), node: "GATEWAY", sensor: "LoRa", event: "Koneksi stabil, RSSI: -62 dBm", status: "info" },
    { timestamp: new Date(Date.now() - 600000), node: "NODE-02", sensor: "Battery", event: "Battery level: 71% (warning threshold: 30%)", status: "info" },
    { timestamp: new Date(Date.now() - 900000), node: "SYSTEM", sensor: "-", event: "Sistem monitoring aktif", status: "success" }
];

// Command history
let commandHistory = [];

// Chart instances
let charts = {};

// ==================== UTILITY FUNCTIONS ====================

function generateTimeLabels(hours) {
    const labels = [];
    const now = new Date();
    for (let i = hours - 1; i >= 0; i--) {
        const time = new Date(now - i * 3600000);
        labels.push(time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
    }
    return labels;
}

function generateRandomData(count, min, max) {
    const data = [];
    let value = min + Math.random() * (max - min);
    for (let i = 0; i < count; i++) {
        value += (Math.random() - 0.5) * 10;
        value = Math.max(min, Math.min(max, value));
        data.push(Math.round(value * 10) / 10);
    }
    return data;
}

function generateBinaryData(count, probability) {
    return Array.from({ length: count }, () => Math.random() < probability ? 1 : 0);
}

function generateRainData(count) {
    return Array.from({ length: count }, () => Math.floor(Math.random() * 3));
}

function formatTimestamp(date) {
    return date.toLocaleString('id-ID', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return `${seconds} detik lalu`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)} menit lalu`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} jam lalu`;
    return `${Math.floor(seconds / 86400)} hari lalu`;
}

function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    const icons = {
        success: '✅',
        warning: '⚠️',
        error: '❌',
        info: 'ℹ️'
    };
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;
    
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 5000);
}

function addLog(node, sensor, event, status) {
    systemLogs.unshift({
        timestamp: new Date(),
        node,
        sensor,
        event,
        status
    });
    if (systemLogs.length > 100) systemLogs.pop();
    
    if (document.getElementById('logs').classList.contains('active')) {
        renderLogs();
    }
    updateAlertList();
}

// ==================== INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSidebar();
    initDateTime();
    initDashboard();
    initNodeTable();
    initCharts();
    initLogs();
    initManagement();
    initControl();
    startDataSimulation();
});

// ==================== NAVIGATION ====================

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(sec => sec.classList.remove('active'));

            item.classList.add('active');
            const sectionId = item.dataset.section;
            document.getElementById(sectionId).classList.add('active');

            // Reinitialize charts when switching to charts section
            if (sectionId === 'charts') {
                setTimeout(initDetailedCharts, 100);
            }

            addLog('SYSTEM', '-', `Navigasi ke ${item.querySelector('.nav-text').textContent}`, 'info');
        });
    });
}

function initSidebar() {
    const toggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');

    toggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
        // On mobile, toggle open class
        if (window.innerWidth <= 992) {
            sidebar.classList.toggle('open');
        }
    });
}

// ==================== DATE TIME ====================

function initDateTime() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

function updateDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('id-ID', dateOptions);
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('id-ID', { hour12: false });
    document.getElementById('lastUpdate').textContent = now.toLocaleTimeString('id-ID', { hour12: false });
}

// ==================== DASHBOARD ====================

function initDashboard() {
    updateDashboardCards();
    initDashboardChart();
    updateAlertList();
    
    document.getElementById('refreshDashboard').addEventListener('click', () => {
        updateDashboardCards();
        showToast('success', 'Dashboard Diperbarui', 'Data sensor terbaru telah dimuat');
    });
}

function updateDashboardCards() {
    // Calculate averages
    const onlineNodes = nodesData.filter(n => n.online);
    const avgWater = onlineNodes.reduce((sum, n) => sum + n.waterLevel_cm, 0) / onlineNodes.length;
    const avgBattery = onlineNodes.reduce((sum, n) => sum + n.battery_percent, 0) / onlineNodes.length;
    const anyFloatOn = onlineNodes.some(n => n.floatSwitch);
    const anyRain = onlineNodes.some(n => n.rain);
    const maxTilt = Math.max(...onlineNodes.map(n => n.tilt_deg));

    // Update water level card
    document.getElementById('waterLevelValue').textContent = Math.round(avgWater);
    const waterStatus = document.getElementById('waterLevelStatus');
    const waterThreshold = document.getElementById('waterThresholdFill');
    
    if (avgWater >= 60) {
        waterStatus.innerHTML = '<span class="status-dot danger"></span><span class="status-text">SIAGA</span>';
        waterThreshold.style.background = 'linear-gradient(90deg, var(--status-safe), var(--status-warning), var(--status-danger))';
    } else if (avgWater >= 40) {
        waterStatus.innerHTML = '<span class="status-dot warning"></span><span class="status-text">WASPADA</span>';
        waterThreshold.style.background = 'linear-gradient(90deg, var(--status-safe), var(--status-warning))';
    } else {
        waterStatus.innerHTML = '<span class="status-dot safe"></span><span class="status-text">AMAN</span>';
    }
    waterThreshold.style.width = `${Math.min(100, (avgWater / 100) * 100)}%`;

    // Update float switch card
    const floatDisplay = document.getElementById('floatSwitchDisplay');
    const floatStatus = document.getElementById('floatSwitchStatus');
    if (anyFloatOn) {
        floatDisplay.innerHTML = '<span class="switch-indicator on"></span><span class="switch-text">ON</span>';
        floatStatus.innerHTML = '<span class="status-dot danger"></span><span class="status-text">Air Menyentuh Ambang</span>';
    } else {
        floatDisplay.innerHTML = '<span class="switch-indicator off"></span><span class="switch-text">OFF</span>';
        floatStatus.innerHTML = '<span class="status-dot safe"></span><span class="status-text">Normal</span>';
    }

    // Update rain card
    const rainDisplay = document.getElementById('rainDisplay');
    const rainStatus = document.getElementById('rainStatus');
    if (anyRain) {
        rainDisplay.innerHTML = '<span class="rain-icon">🌧️</span><span class="rain-text">Hujan</span>';
        rainStatus.innerHTML = '<span class="status-dot warning"></span><span class="status-text">Hujan Terdeteksi</span>';
    } else {
        rainDisplay.innerHTML = '<span class="rain-icon">☀️</span><span class="rain-text">Cerah</span>';
        rainStatus.innerHTML = '<span class="status-dot safe"></span><span class="status-text">Tidak Hujan</span>';
    }

    // Update tilt card
    document.getElementById('tiltValue').textContent = maxTilt.toFixed(1);
    const tiltStatus = document.getElementById('tiltStatus');
    if (maxTilt >= 5) {
        tiltStatus.innerHTML = '<span class="status-dot warning"></span><span class="status-text">Perubahan Terdeteksi</span>';
    } else {
        tiltStatus.innerHTML = '<span class="status-dot safe"></span><span class="status-text">Normal</span>';
    }

    // Update battery card
    document.getElementById('batteryPercent').textContent = `${Math.round(avgBattery)}%`;
    document.getElementById('batteryFill').style.width = `${avgBattery}%`;
    const batteryStatus = document.getElementById('batteryStatus');
    if (avgBattery < 30) {
        batteryStatus.innerHTML = '<span class="status-dot danger"></span><span class="status-text">Low</span>';
    } else if (avgBattery < 50) {
        batteryStatus.innerHTML = '<span class="status-dot warning"></span><span class="status-text">Medium</span>';
    } else {
        batteryStatus.innerHTML = '<span class="status-dot safe"></span><span class="status-text">Baik</span>';
    }

    // Update avg water display
    document.getElementById('avgWaterLevel').textContent = `${Math.round(avgWater)} cm`;
}

function initDashboardChart() {
    const ctx = document.getElementById('dashboardWaterChart');
    if (!ctx) return;

    if (charts.dashboardWater) charts.dashboardWater.destroy();

    charts.dashboardWater = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historicalData.timestamps.slice(-12),
            datasets: [
                {
                    label: 'Node 1',
                    data: historicalData.waterLevel.node1.slice(-12),
                    borderColor: '#38bdf8',
                    backgroundColor: 'rgba(56, 189, 248, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3
                },
                {
                    label: 'Node 2',
                    data: historicalData.waterLevel.node2.slice(-12),
                    borderColor: '#22d3ee',
                    backgroundColor: 'rgba(34, 211, 238, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 3
                }
            ]
        },
        options: getChartOptions('cm')
    });
}

function updateAlertList() {
    const container = document.getElementById('alertList');
    const alerts = systemLogs.filter(log => log.status === 'warning' || log.status === 'error').slice(0, 5);
    
    const icons = { warning: '⚠️', error: '🚨', danger: '🚨' };
    
    container.innerHTML = alerts.map(alert => `
        <div class="alert-item">
            <div class="alert-icon ${alert.status}">${icons[alert.status] || '⚠️'}</div>
            <div class="alert-content">
                <div class="title">${alert.node} - ${alert.sensor}</div>
                <div class="desc">${alert.event}</div>
            </div>
            <div class="alert-time">${formatTimeAgo(alert.timestamp)}</div>
        </div>
    `).join('') || '<div class="empty-state"><span class="empty-icon">✅</span><span class="empty-text">Tidak ada peringatan</span></div>';
}

// ==================== NODE TABLE ====================

function initNodeTable() {
    renderNodeTable();
    renderNodeDetails();

    document.getElementById('nodeSearch').addEventListener('input', (e) => {
        renderNodeTable(e.target.value);
    });

    document.getElementById('refreshNodes').addEventListener('click', () => {
        renderNodeTable();
        renderNodeDetails();
        showToast('success', 'Data Node Diperbarui', 'Tabel dan detail node telah dimuat ulang');
    });
}

function renderNodeTable(searchTerm = '') {
    const tbody = document.getElementById('nodeTableBody');
    const filtered = nodesData.filter(node =>
        node.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    tbody.innerHTML = filtered.map(node => {
        const waterClass = node.waterLevel_cm >= 60 ? 'danger' : node.waterLevel_cm >= 40 ? 'warning' : 'safe';
        const statusClass = node.online ? (node.waterLevel_cm >= 50 ? 'warning' : 'safe') : 'offline';
        const statusText = node.online ? (node.waterLevel_cm >= 60 ? 'Siaga' : node.waterLevel_cm >= 40 ? 'Waspada' : 'Aman') : 'Offline';

        return `
            <tr>
                <td><strong>${node.id}</strong></td>
                <td>${node.location}</td>
                <td><span class="badge badge-${waterClass}">${node.waterLevel_cm} cm</span></td>
                <td>${node.floatSwitch ? '<span class="badge badge-danger">ON</span>' : '<span class="badge badge-safe">OFF</span>'}</td>
                <td>${node.rain ? '🌧️ Ya' : '☀️ Tidak'}</td>
                <td>${node.tilt_deg.toFixed(1)}°</td>
                <td>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <div style="width: 50px; height: 8px; background: var(--bg-elevated); border-radius: 4px; overflow: hidden;">
                            <div style="width: ${node.battery_percent}%; height: 100%; background: ${node.battery_percent > 50 ? 'var(--status-safe)' : node.battery_percent > 30 ? 'var(--status-warning)' : 'var(--status-danger)'};"></div>
                        </div>
                        <span>${node.battery_percent}%</span>
                    </div>
                </td>
                <td><span class="badge badge-${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn btn-outline" onclick="viewNodeDetail('${node.id}')" style="padding: 8px 12px; font-size: 0.8rem;">
                        Detail
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderNodeDetails() {
    const container = document.getElementById('nodeDetailsGrid');
    
    container.innerHTML = nodesData.map(node => `
        <div class="node-detail-card">
            <div class="node-detail-header">
                <div class="node-info">
                    <div class="node-avatar">${node.name.split(' ')[1]}</div>
                    <div class="node-meta">
                        <h4>${node.id}</h4>
                        <span>${node.location}</span>
                    </div>
                </div>
                <span class="badge ${node.online ? 'badge-safe' : 'badge-offline'}">${node.online ? 'Online' : 'Offline'}</span>
            </div>
            <div class="node-detail-body">
                <div class="sensor-readings">
                    <div class="reading-item">
                        <div class="reading-icon">🌊</div>
                        <div class="reading-label">Tinggi Air</div>
                        <div class="reading-value">${node.waterLevel_cm} cm</div>
                    </div>
                    <div class="reading-item">
                        <div class="reading-icon">${node.floatSwitch ? '🔴' : '🟢'}</div>
                        <div class="reading-label">Float Switch</div>
                        <div class="reading-value">${node.floatSwitch ? 'ON' : 'OFF'}</div>
                    </div>
                    <div class="reading-item">
                        <div class="reading-icon">${node.rain ? '🌧️' : '☀️'}</div>
                        <div class="reading-label">Status Hujan</div>
                        <div class="reading-value">${node.rain ? 'Hujan' : 'Cerah'}</div>
                    </div>
                    <div class="reading-item">
                        <div class="reading-icon">📐</div>
                        <div class="reading-label">Kemiringan</div>
                        <div class="reading-value">${node.tilt_deg.toFixed(1)}°</div>
                    </div>
                    <div class="reading-item">
                        <div class="reading-icon">🔋</div>
                        <div class="reading-label">Baterai</div>
                        <div class="reading-value">${node.battery_percent}%</div>
                    </div>
                    <div class="reading-item">
                        <div class="reading-icon">📶</div>
                        <div class="reading-label">RSSI</div>
                        <div class="reading-value">${node.rssi} dBm</div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

function viewNodeDetail(nodeId) {
    const node = nodesData.find(n => n.id === nodeId);
    if (node) {
        showToast('info', `Detail ${node.id}`, `Lokasi: ${node.location}, Water: ${node.waterLevel_cm}cm, Battery: ${node.battery_percent}%`);
    }
}

// ==================== CHARTS ====================

function initCharts() {
    initDetailedCharts();
}

function getChartOptions(yLabel = '') {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#94a3b8',
                    font: { family: 'Inter', size: 12 }
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(71, 85, 105, 0.3)' },
                ticks: { color: '#64748b', font: { size: 10 } }
            },
            y: {
                grid: { color: 'rgba(71, 85, 105, 0.3)' },
                ticks: { color: '#64748b', font: { size: 10 } },
                title: {
                    display: !!yLabel,
                    text: yLabel,
                    color: '#94a3b8'
                }
            }
        }
    };
}

function initDetailedCharts() {
    // Water Level Chart
    const waterCtx = document.getElementById('waterLevelChart');
    if (waterCtx) {
        if (charts.waterLevel) charts.waterLevel.destroy();
        charts.waterLevel = new Chart(waterCtx, {
            type: 'line',
            data: {
                labels: historicalData.timestamps,
                datasets: [
                    {
                        label: 'Node 1 - Kampung Pesisir',
                        data: historicalData.waterLevel.node1,
                        borderColor: '#38bdf8',
                        backgroundColor: 'rgba(56, 189, 248, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Node 2 - Kanal Industri',
                        data: historicalData.waterLevel.node2,
                        borderColor: '#22d3ee',
                        backgroundColor: 'rgba(34, 211, 238, 0.1)',
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Threshold (50 cm)',
                        data: Array(24).fill(50),
                        borderColor: '#ef4444',
                        borderDash: [5, 5],
                        fill: false,
                        pointRadius: 0
                    }
                ]
            },
            options: getChartOptions('Tinggi Air (cm)')
        });
    }

    // Float Switch Chart
    const floatCtx = document.getElementById('floatSwitchChart');
    if (floatCtx) {
        if (charts.floatSwitch) charts.floatSwitch.destroy();
        charts.floatSwitch = new Chart(floatCtx, {
            type: 'bar',
            data: {
                labels: historicalData.timestamps.slice(-12),
                datasets: [
                    {
                        label: 'Node 1',
                        data: historicalData.floatSwitch.node1.slice(-12),
                        backgroundColor: '#38bdf8',
                        borderRadius: 4
                    },
                    {
                        label: 'Node 2',
                        data: historicalData.floatSwitch.node2.slice(-12),
                        backgroundColor: '#22d3ee',
                        borderRadius: 4
                    }
                ]
            },
            options: {
                ...getChartOptions('Status (0=OFF, 1=ON)'),
                scales: {
                    ...getChartOptions().scales,
                    y: {
                        ...getChartOptions().scales.y,
                        max: 1.5,
                        ticks: {
                            stepSize: 1,
                            callback: (value) => value === 0 ? 'OFF' : value === 1 ? 'ON' : ''
                        }
                    }
                }
            }
        });
    }

    // Rain Chart
    const rainCtx = document.getElementById('rainChart');
    if (rainCtx) {
        if (charts.rain) charts.rain.destroy();
        charts.rain = new Chart(rainCtx, {
            type: 'bar',
            data: {
                labels: historicalData.timestamps.slice(-12),
                datasets: [{
                    label: 'Intensitas Hujan',
                    data: historicalData.rain.slice(-12),
                    backgroundColor: historicalData.rain.slice(-12).map(v => 
                        v === 0 ? 'rgba(100, 116, 139, 0.5)' : 
                        v === 1 ? 'rgba(56, 189, 248, 0.7)' : 
                        'rgba(59, 130, 246, 0.9)'
                    ),
                    borderRadius: 6
                }]
            },
            options: {
                ...getChartOptions('Intensitas'),
                scales: {
                    ...getChartOptions().scales,
                    y: {
                        ...getChartOptions().scales.y,
                        max: 3,
                        ticks: {
                            stepSize: 1,
                            callback: (value) => ['Tidak', 'Ringan', 'Lebat'][value] || ''
                        }
                    }
                }
            }
        });
    }

    // Tilt Chart
    const tiltCtx = document.getElementById('tiltChart');
    if (tiltCtx) {
        if (charts.tilt) charts.tilt.destroy();
        charts.tilt = new Chart(tiltCtx, {
            type: 'line',
            data: {
                labels: historicalData.timestamps,
                datasets: [
                    {
                        label: 'Node 1',
                        data: historicalData.tilt.node1,
                        borderColor: '#38bdf8',
                        backgroundColor: 'rgba(56, 189, 248, 0.1)',
                        fill: true,
                        tension: 0.3
                    },
                    {
                        label: 'Node 2',
                        data: historicalData.tilt.node2,
                        borderColor: '#eab308',
                        backgroundColor: 'rgba(234, 179, 8, 0.1)',
                        fill: true,
                        tension: 0.3
                    }
                ]
            },
            options: getChartOptions('Kemiringan (°)')
        });
    }
}

// ==================== LOGS ====================

function initLogs() {
    renderLogs();

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderLogs(btn.dataset.filter);
        });
    });

    document.getElementById('exportLogs').addEventListener('click', () => {
        const logText = systemLogs.map(log => 
            `[${formatTimestamp(log.timestamp)}] [${log.status.toUpperCase()}] ${log.node} | ${log.sensor} | ${log.event}`
        ).join('\n');
        
        const blob = new Blob([logText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `coastal_iot_logs_${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        
        showToast('success', 'Export Berhasil', 'Log sistem telah diunduh');
    });

    document.getElementById('clearLogs').addEventListener('click', () => {
        if (confirm('Hapus semua log sistem?')) {
            systemLogs = [];
            renderLogs();
            showToast('info', 'Log Dihapus', 'Semua log sistem telah dihapus');
        }
    });
}

function renderLogs(filter = 'all') {
    const tbody = document.getElementById('logTableBody');
    const filtered = filter === 'all' ? systemLogs : systemLogs.filter(log => log.status === filter);

    tbody.innerHTML = filtered.map(log => `
        <tr>
            <td class="log-timestamp">${formatTimestamp(log.timestamp)}</td>
            <td><strong>${log.node}</strong></td>
            <td>${log.sensor}</td>
            <td>${log.event}</td>
            <td><span class="badge badge-${log.status}">${log.status}</span></td>
        </tr>
    `).join('') || '<tr><td colspan="5" style="text-align: center; padding: 40px; color: var(--text-muted);">Tidak ada log</td></tr>';
}

// ==================== MANAGEMENT ====================

function initManagement() {
    renderManagementCards();
}

function renderManagementCards() {
    const container = document.getElementById('managementGrid');
    
    container.innerHTML = nodesData.map(node => `
        <div class="management-card">
            <div class="management-card-header">
                <div class="node-info">
                    <div class="node-avatar" style="background: ${node.online ? 'linear-gradient(135deg, var(--ocean-600), var(--cyan-500))' : 'linear-gradient(135deg, var(--slate-600), var(--slate-500))'}">${node.name.split(' ')[1]}</div>
                    <div class="node-meta">
                        <h4>${node.id}</h4>
                        <span>${node.location}</span>
                    </div>
                </div>
                <span class="badge ${node.online ? 'badge-safe' : 'badge-offline'}">${node.online ? 'Online' : 'Offline'}</span>
            </div>
            <div class="management-card-body">
                <div class="management-stats">
                    <div class="management-stat">
                        <div class="label">Status LoRa</div>
                        <div class="value" style="color: ${node.online ? 'var(--status-safe)' : 'var(--status-danger)'}">
                            ${node.online ? 'Connected' : 'Disconnected'}
                        </div>
                    </div>
                    <div class="management-stat">
                        <div class="label">RSSI</div>
                        <div class="value">${node.rssi} dBm</div>
                    </div>
                    <div class="management-stat">
                        <div class="label">Baterai</div>
                        <div class="value">${node.battery_percent}%</div>
                    </div>
                    <div class="management-stat">
                        <div class="label">Update Terakhir</div>
                        <div class="value" style="font-size: 0.9rem;">${formatTimeAgo(node.lastUpdate)}</div>
                    </div>
                </div>
                <div class="management-actions">
                    <button class="btn ${node.online ? 'btn-warning' : 'btn-success'}" onclick="toggleNode('${node.id}')">
                        ${node.online ? '⏸️ Disable' : '▶️ Enable'}
                    </button>
                    <button class="btn btn-outline" onclick="restartNode('${node.id}')">
                        🔄 Restart
                    </button>
                    <button class="btn btn-primary" onclick="requestData('${node.id}')">
                        📥 Request
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

function toggleNode(nodeId) {
    const node = nodesData.find(n => n.id === nodeId);
    if (node) {
        node.online = !node.online;
        if (node.online) {
            node.lastUpdate = new Date();
            addLog(nodeId, 'System', 'Node diaktifkan', 'success');
            showToast('success', 'Node Aktif', `${nodeId} berhasil diaktifkan`);
        } else {
            addLog(nodeId, 'System', 'Node dinonaktifkan', 'warning');
            showToast('warning', 'Node Nonaktif', `${nodeId} telah dinonaktifkan`);
        }
        renderManagementCards();
        updateDashboardCards();
    }
}

function restartNode(nodeId) {
    if (confirm(`Restart ${nodeId}?`)) {
        addLog(nodeId, 'System', 'Restart command dikirim', 'info');
        showToast('info', 'Restart Dikirim', `Perintah restart dikirim ke ${nodeId}`);
        
        setTimeout(() => {
            const node = nodesData.find(n => n.id === nodeId);
            if (node) {
                node.lastUpdate = new Date();
                addLog(nodeId, 'System', 'Restart selesai', 'success');
            }
            renderManagementCards();
        }, 2000);
    }
}

function requestData(nodeId) {
    addLog(nodeId, 'System', 'Request data dikirim', 'info');
    showToast('info', 'Request Dikirim', `Permintaan data dikirim ke ${nodeId}`);
    
    setTimeout(() => {
        addLog(nodeId, 'System', 'Data diterima', 'success');
        showToast('success', 'Data Diterima', `Data dari ${nodeId} berhasil diterima`);
    }, 1000);
}

// ==================== CONTROL ====================

function initControl() {
    const commandType = document.getElementById('commandType');
    const intervalGroup = document.getElementById('intervalGroup');
    const form = document.getElementById('commandForm');

    commandType.addEventListener('change', () => {
        intervalGroup.style.display = commandType.value === 'SET_INTERVAL' ? 'block' : 'none';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const target = document.getElementById('targetNode').value;
        const command = commandType.value;
        const interval = document.getElementById('intervalValue').value;

        if (!target || !command) {
            showToast('error', 'Error', 'Pilih node target dan jenis command');
            return;
        }

        const commandNames = {
            'REQ_DATA': 'Request Sensor Data',
            'RESTART': 'Restart Node',
            'CALIBRATE_US': 'Kalibrasi Ultrasonic',
            'CALIBRATE_TILT': 'Kalibrasi Tilt Sensor',
            'SET_INTERVAL': `Set Interval (${interval}s)`,
            'SLEEP': 'Sleep Mode',
            'WAKE': 'Wake Up'
        };

        // Add to history
        commandHistory.unshift({
            timestamp: new Date(),
            target,
            command: commandNames[command],
            status: 'success'
        });

        if (commandHistory.length > 20) commandHistory.pop();

        addLog(target, 'Command', `${commandNames[command]} dikirim`, 'info');
        renderCommandHistory();
        showToast('success', 'Command Terkirim', `${commandNames[command]} dikirim ke ${target}`);

        form.reset();
        intervalGroup.style.display = 'none';
    });

    renderCommandHistory();
}

function renderCommandHistory() {
    const container = document.getElementById('commandHistory');
    const countBadge = document.getElementById('commandCount');
    
    countBadge.textContent = commandHistory.length;

    if (commandHistory.length === 0) {
        container.innerHTML = '<div class="empty-state"><span class="empty-icon">📭</span><span class="empty-text">Belum ada command</span></div>';
        return;
    }

    container.innerHTML = commandHistory.map(cmd => `
        <div class="command-item">
            <div class="command-icon success">✅</div>
            <div class="command-content">
                <div class="cmd">${cmd.command}</div>
                <div class="target">Target: ${cmd.target}</div>
            </div>
            <div class="command-time">${formatTimeAgo(cmd.timestamp)}</div>
        </div>
    `).join('');
}

// ==================== DATA SIMULATION ====================

function startDataSimulation() {
    setInterval(() => {
        nodesData.forEach(node => {
            if (node.online) {
                // Random fluctuations
                node.waterLevel_cm = Math.max(10, Math.min(90, node.waterLevel_cm + (Math.random() * 8 - 4)));
                node.waterLevel_cm = Math.round(node.waterLevel_cm);

                node.tilt_deg = Math.max(0, Math.min(10, node.tilt_deg + (Math.random() * 0.6 - 0.3)));
                node.tilt_deg = parseFloat(node.tilt_deg.toFixed(1));

                // Random battery drain
                if (Math.random() < 0.05) {
                    node.battery_percent = Math.max(0, node.battery_percent - 1);
                }

                // Random status changes
                if (Math.random() < 0.03) {
                    const wasOn = node.floatSwitch;
                    node.floatSwitch = node.waterLevel_cm > 55;
                    if (node.floatSwitch && !wasOn) {
                        addLog(node.id, 'Float Switch', 'Float switch ON – air mencapai ambang batas', 'warning');
                    }
                }

                if (Math.random() < 0.02) {
                    node.rain = !node.rain;
                    if (node.rain) {
                        addLog(node.id, 'Raindrop', 'Hujan terdeteksi', 'info');
                    }
                }

                node.lastUpdate = new Date();

                // Water level alerts
                if (node.waterLevel_cm >= 60 && Math.random() < 0.1) {
                    addLog(node.id, 'Ultrasonic', `Level air SIAGA: ${node.waterLevel_cm} cm`, 'error');
                } else if (node.waterLevel_cm >= 50 && Math.random() < 0.05) {
                    addLog(node.id, 'Ultrasonic', `Level air meningkat: ${node.waterLevel_cm} cm`, 'warning');
                }
            }
        });

        // Update historical data
        historicalData.waterLevel.node1.shift();
        historicalData.waterLevel.node1.push(nodesData[0].waterLevel_cm);
        historicalData.waterLevel.node2.shift();
        historicalData.waterLevel.node2.push(nodesData[1].waterLevel_cm);

        historicalData.tilt.node1.shift();
        historicalData.tilt.node1.push(nodesData[0].tilt_deg);
        historicalData.tilt.node2.shift();
        historicalData.tilt.node2.push(nodesData[1].tilt_deg);

        // Update UI
        updateDashboardCards();
        
        if (document.getElementById('nodes').classList.contains('active')) {
            renderNodeTable();
            renderNodeDetails();
        }
        
        if (document.getElementById('management').classList.contains('active')) {
            renderManagementCards();
        }

        // Update charts
        updateCharts();

    }, 4000);

    // Periodic system events
    setInterval(() => {
        const events = [
            { node: 'GATEWAY', sensor: 'LoRa', msg: 'Heartbeat OK, semua node terhubung', status: 'success' },
            { node: 'SYSTEM', sensor: '-', msg: 'Data berhasil disinkronkan ke server', status: 'info' },
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        addLog(event.node, event.sensor, event.msg, event.status);
    }, 20000);
}

function updateCharts() {
    if (charts.dashboardWater) {
        charts.dashboardWater.data.datasets[0].data = historicalData.waterLevel.node1.slice(-12);
        charts.dashboardWater.data.datasets[1].data = historicalData.waterLevel.node2.slice(-12);
        charts.dashboardWater.update('none');
    }

    if (charts.waterLevel && document.getElementById('charts').classList.contains('active')) {
        charts.waterLevel.data.datasets[0].data = historicalData.waterLevel.node1;
        charts.waterLevel.data.datasets[1].data = historicalData.waterLevel.node2;
        charts.waterLevel.update('none');

        charts.tilt.data.datasets[0].data = historicalData.tilt.node1;
        charts.tilt.data.datasets[1].data = historicalData.tilt.node2;
        charts.tilt.update('none');
    }
}