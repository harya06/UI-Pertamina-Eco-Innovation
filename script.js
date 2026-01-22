/* ==================== DUMMY DATA ==================== */

// Node sensor data
const nodesData = [
    {
        id: "NODE-01",
        name: "Node 1",
        location: "Kampung Pesisir",
        waterLevel: 42,
        rainStatus: false,
        tiltAngle: 2.1,
        battery: 87,
        online: true,
        lastUpdate: new Date()
    },
    {
        id: "NODE-02",
        name: "Node 2",
        location: "Kanal Pelabuhan",
        waterLevel: 58,
        rainStatus: true,
        tiltAngle: 4.8,
        battery: 54,
        online: true,
        lastUpdate: new Date(Date.now() - 120000)
    },
    {
        id: "NODE-03",
        name: "Node 3",
        location: "Dermaga Utara",
        waterLevel: 0,
        rainStatus: false,
        tiltAngle: 0,
        battery: 12,
        online: false,
        lastUpdate: new Date(Date.now() - 7200000)
    }
];

// Historical data for charts
const historicalData = {
    waterLevel: {
        labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
        node1: [35, 38, 42, 48, 52, 55, 50, 45, 42, 40, 38, 42],
        node2: [40, 45, 52, 58, 65, 70, 62, 55, 50, 48, 52, 58]
    },
    rain: {
        labels: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'],
        data: [0, 0, 1, 1, 2, 2, 1, 0, 0, 1, 2, 1] // 0: No rain, 1: Light, 2: Heavy
    },
    tilt: {
        labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
        node1: [1.5, 1.6, 1.8, 2.0, 2.1, 2.0, 2.1],
        node2: [3.2, 3.5, 3.8, 4.2, 4.5, 4.7, 4.8]
    }
};

// System logs
let systemLogs = [
    { timestamp: new Date(Date.now() - 60000), nodeId: 'NODE-02', event: 'Water level exceeded warning threshold (58 cm)', status: 'warning' },
    { timestamp: new Date(Date.now() - 180000), nodeId: 'NODE-02', event: 'Rain detected - Monitoring intensified', status: 'info' },
    { timestamp: new Date(Date.now() - 300000), nodeId: 'NODE-03', event: 'Node went offline - Connection lost', status: 'error' },
    { timestamp: new Date(Date.now() - 600000), nodeId: 'NODE-01', event: 'Data synchronized successfully', status: 'success' },
    { timestamp: new Date(Date.now() - 900000), nodeId: 'NODE-03', event: 'Battery level critical (12%)', status: 'warning' },
    { timestamp: new Date(Date.now() - 1200000), nodeId: 'SYSTEM', event: 'Daily backup completed', status: 'success' },
];

// Command history
let commandHistory = [];

// Chart instances
let waterLevelChart = null;
let rainChart = null;
let tiltChart = null;
let quickWaterChart = null;

/* ==================== INITIALIZATION ==================== */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initSidebar();
    initDateTime();
    initDashboard();
    initNodeTable();
    initCharts();
    initLogs();
    initNodeManagement();
    initControlPanel();
    startDataSimulation();
});

/* ==================== NAVIGATION ==================== */

function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(sec => sec.classList.remove('active'));

            // Add active class to clicked
            item.classList.add('active');
            const sectionId = item.dataset.section;
            document.getElementById(sectionId).classList.add('active');

            // Reinitialize charts when switching to charts section
            if (sectionId === 'charts') {
                setTimeout(initCharts, 100);
            }

            addLog('info', 'SYSTEM', `Navigated to ${item.querySelector('span').textContent}`);
        });
    });
}

function initSidebar() {
    const toggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('sidebar');

    toggle.addEventListener('click', () => {
        sidebar.classList.toggle('collapsed');
    });
}

/* ==================== DATE TIME ==================== */

function initDateTime() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
}

function updateDateTime() {
    const now = new Date();
    
    const dateOptions = { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' };
    document.getElementById('currentDate').textContent = now.toLocaleDateString('id-ID', dateOptions);
    
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('id-ID', timeOptions);
}

/* ==================== DASHBOARD ==================== */

function initDashboard() {
    updateDashboardStats();
    updateRecentAlerts();
    initQuickChart();
}

function updateDashboardStats() {
    const activeNodes = nodesData.filter(n => n.online).length;
    document.getElementById('activeNodes').textContent = activeNodes;

    // Calculate average water level from online nodes
    const onlineNodes = nodesData.filter(n => n.online);
    const avgWater = onlineNodes.length > 0 
        ? Math.round(onlineNodes.reduce((sum, n) => sum + n.waterLevel, 0) / onlineNodes.length)
        : 0;
    document.getElementById('avgWaterLevel').innerHTML = `${avgWater} <small>cm</small>`;

    // Determine rob status based on average water level
    const robStatusEl = document.getElementById('robStatus');
    if (avgWater >= 60) {
        robStatusEl.textContent = 'SIAGA';
        robStatusEl.className = 'stat-value status-danger';
    } else if (avgWater >= 40) {
        robStatusEl.textContent = 'WASPADA';
        robStatusEl.className = 'stat-value status-warning';
    } else {
        robStatusEl.textContent = 'AMAN';
        robStatusEl.className = 'stat-value status-safe';
    }

    // Environment status based on tilt
    const maxTilt = Math.max(...onlineNodes.map(n => n.tiltAngle));
    const envStatusEl = document.getElementById('envStatus');
    if (maxTilt >= 5) {
        envStatusEl.textContent = 'WASPADA';
        envStatusEl.className = 'stat-value status-warning';
    } else {
        envStatusEl.textContent = 'AMAN';
        envStatusEl.className = 'stat-value status-safe';
    }
}

function updateRecentAlerts() {
    const container = document.getElementById('recentAlerts');
    const recentLogs = systemLogs
        .filter(log => log.status === 'warning' || log.status === 'error')
        .slice(0, 4);

    container.innerHTML = recentLogs.map(log => `
        <div class="alert-item">
            <div class="alert-icon ${log.status === 'error' ? 'danger' : 'warning'}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    ${log.status === 'error' 
                        ? '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'
                        : '<path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
                    }
                </svg>
            </div>
            <div class="alert-content">
                <div class="title">${log.nodeId}</div>
                <div class="desc">${log.event}</div>
            </div>
            <div class="alert-time">${formatTimeAgo(log.timestamp)}</div>
        </div>
    `).join('');
}

function initQuickChart() {
    const ctx = document.getElementById('quickWaterChart');
    if (!ctx) return;

    if (quickWaterChart) quickWaterChart.destroy();

    quickWaterChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historicalData.waterLevel.labels,
            datasets: [
                {
                    label: 'Node 1',
                    data: historicalData.waterLevel.node1,
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Node 2',
                    data: historicalData.waterLevel.node2,
                    borderColor: '#0ea5e9',
                    backgroundColor: 'rgba(14, 165, 233, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: getChartOptions('Tinggi Air (cm)')
    });
}

/* ==================== NODE TABLE ==================== */

function initNodeTable() {
    renderNodeTable();
    
    // Search functionality
    document.getElementById('nodeSearch').addEventListener('input', (e) => {
        renderNodeTable(e.target.value);
    });

    // Refresh button
    document.getElementById('refreshNodes').addEventListener('click', () => {
        renderNodeTable();
        addLog('success', 'SYSTEM', 'Node data refreshed');
        alert('✅ Data node berhasil diperbarui!');
    });
}

function renderNodeTable(searchTerm = '') {
    const tbody = document.getElementById('nodeTableBody');
    const filtered = nodesData.filter(node => 
        node.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.location.toLowerCase().includes(searchTerm.toLowerCase())
    );

    tbody.innerHTML = filtered.map(node => {
        const batteryClass = node.battery >= 60 ? 'high' : node.battery >= 30 ? 'medium' : 'low';
        const statusBadge = node.online 
            ? (node.waterLevel >= 60 ? 'badge-danger' : node.waterLevel >= 40 ? 'badge-warning' : 'badge-safe')
            : 'badge-offline';
        const statusText = node.online 
            ? (node.waterLevel >= 60 ? 'Siaga' : node.waterLevel >= 40 ? 'Waspada' : 'Aman')
            : 'Offline';

        return `
            <tr>
                <td><strong>${node.id}</strong></td>
                <td>${node.location}</td>
                <td><span class="${node.waterLevel >= 50 ? 'text-warning' : ''}">${node.waterLevel} cm</span></td>
                <td>
                    <span class="rain-status">
                        ${node.rainStatus ? '🌧️ Hujan' : '☀️ Cerah'}
                    </span>
                </td>
                <td>${node.tiltAngle.toFixed(1)}°</td>
                <td>
                    <div class="battery-bar">
                        <div class="battery-visual">
                            <div class="battery-fill ${batteryClass}" style="width: ${node.battery}%"></div>
                        </div>
                        <span>${node.battery}%</span>
                    </div>
                </td>
                <td><span class="badge ${statusBadge}">${statusText}</span></td>
                <td>
                    <button class="action-btn" onclick="viewNodeDetails('${node.id}')" title="View Details">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function viewNodeDetails(nodeId) {
    const node = nodesData.find(n => n.id === nodeId);
    if (node) {
        alert(`📊 Detail ${node.id}\n\n` +
            `Lokasi: ${node.location}\n` +
            `Tinggi Air: ${node.waterLevel} cm\n` +
            `Status Hujan: ${node.rainStatus ? 'Hujan' : 'Cerah'}\n` +
            `Kemiringan: ${node.tiltAngle}°\n` +
            `Baterai: ${node.battery}%\n` +
            `Status: ${node.online ? 'Online' : 'Offline'}\n` +
            `Update Terakhir: ${formatTimeAgo(node.lastUpdate)}`
        );
    }
}

/* ==================== CHARTS ==================== */

function initCharts() {
    initWaterLevelChart();
    initRainChart();
    initTiltChart();
}

function getChartOptions(yLabel) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#94a3b8',
                    font: { family: 'Inter' }
                }
            }
        },
        scales: {
            x: {
                grid: { color: 'rgba(51, 65, 85, 0.5)' },
                ticks: { color: '#64748b' }
            },
            y: {
                grid: { color: 'rgba(51, 65, 85, 0.5)' },
                ticks: { color: '#64748b' },
                title: {
                    display: true,
                    text: yLabel,
                    color: '#94a3b8'
                }
            }
        }
    };
}

function initWaterLevelChart() {
    const ctx = document.getElementById('waterLevelChart');
    if (!ctx) return;

    if (waterLevelChart) waterLevelChart.destroy();

    waterLevelChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historicalData.waterLevel.labels,
            datasets: [
                {
                    label: 'Node 1 - Kampung Pesisir',
                    data: historicalData.waterLevel.node1,
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: 'Node 2 - Kanal Pelabuhan',
                    data: historicalData.waterLevel.node2,
                    borderColor: '#0ea5e9',
                    backgroundColor: 'rgba(14, 165, 233, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6
                },
                {
                    label: 'Threshold Warning (50 cm)',
                    data: Array(12).fill(50),
                    borderColor: '#eab308',
                    borderDash: [5, 5],
                    fill: false,
                    pointRadius: 0
                }
            ]
        },
        options: getChartOptions('Tinggi Air (cm)')
    });
}

function initRainChart() {
    const ctx = document.getElementById('rainChart');
    if (!ctx) return;

    if (rainChart) rainChart.destroy();

    rainChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: historicalData.rain.labels,
            datasets: [{
                label: 'Intensitas Hujan',
                data: historicalData.rain.data,
                backgroundColor: historicalData.rain.data.map(v => 
                    v === 0 ? 'rgba(107, 114, 128, 0.5)' : 
                    v === 1 ? 'rgba(14, 165, 233, 0.7)' : 
                    'rgba(59, 130, 246, 0.9)'
                ),
                borderRadius: 6
            }]
        },
        options: {
            ...getChartOptions('Intensitas (0=Tidak, 1=Ringan, 2=Lebat)'),
            scales: {
                ...getChartOptions('').scales,
                y: {
                    ...getChartOptions('').scales.y,
                    max: 3,
                    ticks: {
                        stepSize: 1,
                        color: '#64748b',
                        callback: (value) => ['Tidak', 'Ringan', 'Lebat'][value] || ''
                    }
                }
            }
        }
    });
}

function initTiltChart() {
    const ctx = document.getElementById('tiltChart');
    if (!ctx) return;

    if (tiltChart) tiltChart.destroy();

    tiltChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: historicalData.tilt.labels,
            datasets: [
                {
                    label: 'Node 1',
                    data: historicalData.tilt.node1,
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Node 2',
                    data: historicalData.tilt.node2,
                    borderColor: '#f59e0b',
                    backgroundColor: 'rgba(245, 158, 11, 0.1)',
                    fill: true,
                    tension: 0.3
                }
            ]
        },
        options: getChartOptions('Kemiringan (°)')
    });
}

/* ==================== LOGS ==================== */

function initLogs() {
    renderLogs();

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderLogs(btn.dataset.filter);
        });
    });

    // Export button
    document.getElementById('exportLogs').addEventListener('click', () => {
        const logText = systemLogs.map(log => 
            `[${formatTimestamp(log.timestamp)}] [${log.status.toUpperCase()}] ${log.nodeId}: ${log.event}`
        ).join('\n');
        
        const blob = new Blob([logText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `system_logs_${new Date().toISOString().split('T')[0]}.txt`;
        a.click();
        
        addLog('success', 'SYSTEM', 'Logs exported successfully');
    });
}

function renderLogs(filter = 'all') {
    const tbody = document.getElementById('logTableBody');
    const filtered = filter === 'all' 
        ? systemLogs 
        : systemLogs.filter(log => log.status === filter);

    tbody.innerHTML = filtered.map(log => `
        <tr>
            <td class="log-timestamp">${formatTimestamp(log.timestamp)}</td>
            <td><strong>${log.nodeId}</strong></td>
            <td>${log.event}</td>
            <td><span class="badge badge-${log.status}">${log.status}</span></td>
        </tr>
    `).join('');
}

function addLog(status, nodeId, event) {
    systemLogs.unshift({
        timestamp: new Date(),
        nodeId,
        event,
        status
    });

    // Keep only last 100 logs
    if (systemLogs.length > 100) systemLogs.pop();

    // Update UI if logs section is active
    if (document.getElementById('logs').classList.contains('active')) {
        const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
        renderLogs(activeFilter);
    }

    // Update recent alerts on dashboard
    updateRecentAlerts();
}

/* ==================== NODE MANAGEMENT ==================== */

function initNodeManagement() {
    renderNodeManagement();
}

function renderNodeManagement() {
    const container = document.getElementById('nodeManagementGrid');
    
    container.innerHTML = nodesData.map(node => `
        <div class="node-management-card ${node.online ? '' : 'offline'}">
            <div class="node-card-header">
                <div class="node-info">
                    <div class="node-avatar ${node.online ? '' : 'offline'}">
                        ${node.name.split(' ')[1]}
                    </div>
                    <div class="node-details">
                        <h4>${node.id}</h4>
                        <span>${node.location}</span>
                    </div>
                </div>
                <span class="badge ${node.online ? 'badge-success' : 'badge-offline'}">
                    ${node.online ? 'Online' : 'Offline'}
                </span>
            </div>
            <div class="node-card-body">
                <div class="node-stats">
                    <div class="node-stat-item">
                        <div class="label">Tinggi Air</div>
                        <div class="value">${node.waterLevel} cm</div>
                    </div>
                    <div class="node-stat-item">
                        <div class="label">Baterai</div>
                        <div class="value">${node.battery}%</div>
                    </div>
                    <div class="node-stat-item">
                        <div class="label">Kemiringan</div>
                        <div class="value">${node.tiltAngle}°</div>
                    </div>
                    <div class="node-stat-item">
                        <div class="label">Update</div>
                        <div class="value" style="font-size: 0.9rem;">${formatTimeAgo(node.lastUpdate)}</div>
                    </div>
                </div>
                <div class="node-card-actions">
                    <button class="btn ${node.online ? 'btn-warning' : 'btn-success'}" onclick="toggleNode('${node.id}')">
                        ${node.online ? '⏸️ Disable' : '▶️ Enable'}
                    </button>
                    <button class="btn btn-danger" onclick="resetNode('${node.id}')">
                        🔄 Reset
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
            addLog('success', nodeId, 'Node enabled successfully');
        } else {
            addLog('warning', nodeId, 'Node disabled by user');
        }
        renderNodeManagement();
        updateDashboardStats();
        renderNodeTable();
        alert(`✅ ${nodeId} ${node.online ? 'diaktifkan' : 'dinonaktifkan'}!`);
    }
}

function resetNode(nodeId) {
    if (confirm(`⚠️ Reset ${nodeId}?\n\nNode akan direstart dan data sementara akan hilang.`)) {
        addLog('info', nodeId, 'Node reset initiated');
        
        setTimeout(() => {
            const node = nodesData.find(n => n.id === nodeId);
            if (node) {
                node.lastUpdate = new Date();
                node.waterLevel = Math.floor(Math.random() * 30) + 20;
                node.tiltAngle = parseFloat((Math.random() * 3).toFixed(1));
            }
            addLog('success', nodeId, 'Node reset completed');
            renderNodeManagement();
            renderNodeTable();
            alert(`✅ ${nodeId} berhasil direset!`);
        }, 1500);
    }
}

/* ==================== CONTROL PANEL ==================== */

function initControlPanel() {
    const commandType = document.getElementById('commandType');
    const intervalGroup = document.getElementById('intervalGroup');
    const sendBtn = document.getElementById('sendCommand');

    // Show/hide interval input based on command
    commandType.addEventListener('change', () => {
        intervalGroup.style.display = commandType.value === 'SET_INTERVAL' ? 'block' : 'none';
    });

    // Send command
    sendBtn.addEventListener('click', () => {
        const target = document.getElementById('targetNode').value;
        const command = commandType.value;

        if (!target || !command) {
            alert('⚠️ Pilih node target dan command terlebih dahulu!');
            return;
        }

        const commandNames = {
            'REQUEST_DATA': 'Request Data',
            'RESTART': 'Restart Node',
            'CALIBRATE': 'Calibrate Sensor',
            'SET_INTERVAL': 'Set Interval',
            'SLEEP_MODE': 'Sleep Mode'
        };

        // Add to history
        commandHistory.unshift({
            timestamp: new Date(),
            target,
            command: commandNames[command],
            status: 'success'
        });

        if (commandHistory.length > 10) commandHistory.pop();

        addLog('info', target, `Command sent: ${commandNames[command]}`);
        renderCommandHistory();
        
        alert(`✅ Command "${commandNames[command]}" berhasil dikirim ke ${target}!\n\n(Simulasi - tidak ada aksi nyata)`);
    });

    renderCommandHistory();
}

function renderCommandHistory() {
    const container = document.getElementById('commandHistory');
    
    if (commandHistory.length === 0) {
        container.innerHTML = `
            <div class="command-item">
                <div class="command-icon" style="background: rgba(100, 116, 139, 0.15);">📭</div>
                <div class="command-content">
                    <div class="cmd" style="color: var(--text-muted);">Belum ada command</div>
                    <div class="target">Kirim command pertama Anda</div>
                </div>
            </div>
        `;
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

/* ==================== DATA SIMULATION ==================== */

function startDataSimulation() {
    // Update sensor data every 5 seconds
    setInterval(() => {
        nodesData.forEach(node => {
            if (node.online) {
                // Random fluctuations
                node.waterLevel = Math.max(10, Math.min(80, 
                    node.waterLevel + (Math.random() * 6 - 3)
                ));
                node.waterLevel = Math.round(node.waterLevel);

                node.tiltAngle = Math.max(0, Math.min(10,
                    node.tiltAngle + (Math.random() * 0.4 - 0.2)
                ));
                node.tiltAngle = parseFloat(node.tiltAngle.toFixed(1));

                // Random battery drain
                if (Math.random() < 0.1) {
                    node.battery = Math.max(0, node.battery - 1);
                }

                // Random rain status change
                if (Math.random() < 0.05) {
                    node.rainStatus = !node.rainStatus;
                    if (node.rainStatus) {
                        addLog('info', node.id, 'Rain detected');
                    }
                }

                node.lastUpdate = new Date();

                // Trigger alerts based on thresholds
                if (node.waterLevel >= 60) {
                    addLog('warning', node.id, `Water level critical: ${node.waterLevel} cm`);
                }
                if (node.battery <= 20 && Math.random() < 0.1) {
                    addLog('warning', node.id, `Battery low: ${node.battery}%`);
                }
            }
        });

        // Update UI
        updateDashboardStats();
        if (document.getElementById('nodes').classList.contains('active')) {
            renderNodeTable();
        }
        if (document.getElementById('management').classList.contains('active')) {
            renderNodeManagement();
        }

        // Update chart data
        updateChartData();

    }, 5000);

    // Random system events
    setInterval(() => {
        const events = [
            { status: 'info', node: 'SYSTEM', msg: 'Heartbeat check completed' },
            { status: 'success', node: 'GATEWAY', msg: 'Data synchronized to cloud' },
            { status: 'info', node: 'NODE-01', msg: 'Sensor calibration verified' },
        ];
        const event = events[Math.floor(Math.random() * events.length)];
        addLog(event.status, event.node, event.msg);
    }, 15000);
}

function updateChartData() {
    // Shift and add new data points
    historicalData.waterLevel.node1.shift();
    historicalData.waterLevel.node1.push(nodesData[0].waterLevel);
    
    historicalData.waterLevel.node2.shift();
    historicalData.waterLevel.node2.push(nodesData[1].waterLevel);

    // Update charts if visible
    if (waterLevelChart) {
        waterLevelChart.data.datasets[0].data = historicalData.waterLevel.node1;
        waterLevelChart.data.datasets[1].data = historicalData.waterLevel.node2;
        waterLevelChart.update('none');
    }

    if (quickWaterChart) {
        quickWaterChart.data.datasets[0].data = historicalData.waterLevel.node1;
        quickWaterChart.data.datasets[1].data = historicalData.waterLevel.node2;
        quickWaterChart.update('none');
    }
}

/* ==================== UTILITY FUNCTIONS ==================== */

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

function formatTimestamp(date) {
    return date.toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}