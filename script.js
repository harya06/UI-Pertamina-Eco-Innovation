/* ==================== DUMMY DATA ==================== */

// Node data - simulating sensor readings
const nodesData = [
    {
        id: 1,
        name: "Node 1",
        location: "Sensor Array A - North Field",
        soilMoisture: 67,
        rainStatus: false,
        waterLevel: 45,
        battery: 89,
        online: true,
        lastUpdate: new Date()
    },
    {
        id: 2,
        name: "Node 2",
        location: "Sensor Array B - River Bank",
        soilMoisture: 42,
        rainStatus: true,
        waterLevel: 78,
        battery: 54,
        online: true,
        lastUpdate: new Date(Date.now() - 120000)
    },
    {
        id: 3,
        name: "Node 3",
        location: "Sensor Array C - Hill Station",
        soilMoisture: 31,
        rainStatus: false,
        waterLevel: 22,
        battery: 18,
        online: false,
        lastUpdate: new Date(Date.now() - 3600000)
    }
];

// Chart data - dummy time series
const chartData = {
    soil: {
        node1: [45, 48, 52, 58, 62, 65, 63, 60, 67, 70, 68, 67],
        node2: [55, 52, 48, 45, 42, 40, 38, 42, 45, 44, 43, 42]
    },
    water: [22, 25, 30, 38, 45, 55, 68, 78, 72, 65, 55, 45]
};

const timeLabels = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];

// Log entries storage
let systemLogs = [];

/* ==================== NAVIGATION ==================== */

// Initialize navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active state from all
            navItems.forEach(nav => nav.classList.remove('active'));
            sections.forEach(sec => sec.classList.remove('active'));

            // Add active state to clicked item
            item.classList.add('active');
            const sectionId = item.dataset.section;
            document.getElementById(sectionId).classList.add('active');

            // Render charts when grafik section is active
            if (sectionId === 'grafik') {
                setTimeout(renderCharts, 100);
            }

            // Log navigation
            addLog('info', `Navigated to ${item.querySelector('span').textContent}`);
        });
    });
}

/* ==================== DATETIME UPDATE ==================== */

function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    document.getElementById('datetime').textContent = now.toLocaleString('en-US', options);
}

/* ==================== DASHBOARD RENDERING ==================== */

function renderDashboard() {
    const activeNodes = nodesData.filter(n => n.online).length;
    document.getElementById('total-nodes').textContent = nodesData.length;
    document.getElementById('active-nodes').textContent = activeNodes;
    
    // Update last update time
    document.getElementById('last-update-time').textContent = new Date().toLocaleTimeString();

    renderSensorTable();
}

function renderSensorTable() {
    const tbody = document.getElementById('sensor-table-body');
    tbody.innerHTML = '';

    nodesData.forEach(node => {
        const row = document.createElement('tr');
        
        // Determine battery color
        let batteryClass = 'high';
        if (node.battery < 30) batteryClass = 'low';
        else if (node.battery < 60) batteryClass = 'medium';

        row.innerHTML = `
            <td>
                <strong>${node.name}</strong>
                <div style="font-size: 0.75rem; color: var(--text-muted);">${node.location}</div>
            </td>
            <td>
                <span class="${node.soilMoisture < 40 ? 'sensor-value red' : 'sensor-value green'}">${node.soilMoisture}%</span>
            </td>
            <td>
                <span class="rain-status ${node.rainStatus ? 'detected' : 'clear'}">
                    ${node.rainStatus ? '🌧️ Detected' : '☀️ Clear'}
                </span>
            </td>
            <td>
                <span class="${node.waterLevel > 70 ? 'sensor-value yellow' : ''}">${node.waterLevel} cm</span>
            </td>
            <td>
                <div class="battery-bar">
                    <div class="battery-level">
                        <div class="battery-fill ${batteryClass}" style="width: ${node.battery}%"></div>
                    </div>
                    <span>${node.battery}%</span>
                </div>
            </td>
            <td>
                <span class="status-badge-inline ${node.online ? 'online' : 'offline'}">
                    <span class="node-status-dot"></span>
                    ${node.online ? 'Online' : 'Offline'}
                </span>
            </td>
        `;
        tbody.appendChild(row);
    });
}

/* ==================== NODE CARDS RENDERING ==================== */

function renderNodeCards() {
    const container = document.getElementById('node-cards-container');
    container.innerHTML = '';

    nodesData.forEach(node => {
        const card = document.createElement('div');
        card.className = 'node-card';

        // Determine sensor value colors
        const moistureClass = node.soilMoisture < 40 ? 'red' : 'green';
        const batteryClass = node.battery < 30 ? 'red' : (node.battery < 60 ? 'yellow' : 'green');
        const waterClass = node.waterLevel > 70 ? 'yellow' : 'green';

        card.innerHTML = `
            <div class="node-card-header">
                <div class="node-title">
                    <div class="node-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="3"/>
                            <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4"/>
                        </svg>
                    </div>
                    <div>
                        <div class="node-name">${node.name}</div>
                        <div class="node-id">ID: NODE_${String(node.id).padStart(3, '0')}</div>
                    </div>
                </div>
                <div class="node-status ${node.online ? 'online' : 'offline'}">
                    <span class="node-status-dot"></span>
                    ${node.online ? 'Online' : 'Offline'}
                </div>
            </div>
            <div class="node-card-body">
                <div class="sensor-grid">
                    <div class="sensor-item">
                        <div class="sensor-icon">💧</div>
                        <div class="sensor-label">Soil Moisture</div>
                        <div class="sensor-value ${moistureClass}">${node.soilMoisture}%</div>
                    </div>
                    <div class="sensor-item">
                        <div class="sensor-icon">${node.rainStatus ? '🌧️' : '☀️'}</div>
                        <div class="sensor-label">Rain Status</div>
                        <div class="sensor-value">${node.rainStatus ? 'Rain' : 'Clear'}</div>
                    </div>
                    <div class="sensor-item">
                        <div class="sensor-icon">🌊</div>
                        <div class="sensor-label">Water Level</div>
                        <div class="sensor-value ${waterClass}">${node.waterLevel} cm</div>
                    </div>
                    <div class="sensor-item">
                        <div class="sensor-icon">🔋</div>
                        <div class="sensor-label">Battery</div>
                        <div class="sensor-value ${batteryClass}">${node.battery}%</div>
                    </div>
                </div>
            </div>
            <div class="node-card-footer">
                <div class="last-update">
                    Last Update: <span>${formatTimeAgo(node.lastUpdate)}</span>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
}

/* ==================== CHART RENDERING (Canvas) ==================== */

function renderCharts() {
    renderSoilChart();
    renderWaterChart();
}

function renderSoilChart() {
    const canvas = document.getElementById('soil-chart');
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const padding = { top: 30, right: 30, bottom: 50, left: 60 };
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Find data range
    const allData = [...chartData.soil.node1, ...chartData.soil.node2];
    const maxVal = Math.max(...allData) + 10;
    const minVal = Math.min(...allData) - 10;

    // Draw grid
    drawGrid(ctx, padding, chartWidth, chartHeight, minVal, maxVal, timeLabels);

    // Draw lines
    drawLine(ctx, chartData.soil.node1, padding, chartWidth, chartHeight, minVal, maxVal, '#40c057', 'Node 1');
    drawLine(ctx, chartData.soil.node2, padding, chartWidth, chartHeight, minVal, maxVal, '#2196f3', 'Node 2');
}

function renderWaterChart() {
    const canvas = document.getElementById('water-chart');
    const ctx = canvas.getContext('2d');
    
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;

    const padding = { top: 30, right: 30, bottom: 50, left: 60 };
    const chartWidth = canvas.width - padding.left - padding.right;
    const chartHeight = canvas.height - padding.top - padding.bottom;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const maxVal = 100;
    const minVal = 0;

    drawGrid(ctx, padding, chartWidth, chartHeight, minVal, maxVal, timeLabels);

    // Draw alert threshold line
    const alertY = padding.top + chartHeight - ((70 - minVal) / (maxVal - minVal)) * chartHeight;
    ctx.strokeStyle = '#e53935';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(padding.left, alertY);
    ctx.lineTo(padding.left + chartWidth, alertY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Label for threshold
    ctx.fillStyle = '#e53935';
    ctx.font = '11px SF Mono, Consolas, monospace';
    ctx.fillText('Alert: 70cm', padding.left + 5, alertY - 5);

    // Draw water level line
    drawLine(ctx, chartData.water, padding, chartWidth, chartHeight, minVal, maxVal, '#00bcd4', 'Water Level');
}

function drawGrid(ctx, padding, chartWidth, chartHeight, minVal, maxVal, labels) {
    const gridLines = 5;

    ctx.strokeStyle = '#1e3328';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#5c7a68';
    ctx.font = '11px SF Mono, Consolas, monospace';

    // Horizontal grid lines and Y-axis labels
    for (let i = 0; i <= gridLines; i++) {
        const y = padding.top + (chartHeight / gridLines) * i;
        const value = Math.round(maxVal - ((maxVal - minVal) / gridLines) * i);

        ctx.beginPath();
        ctx.moveTo(padding.left, y);
        ctx.lineTo(padding.left + chartWidth, y);
        ctx.stroke();

        ctx.textAlign = 'right';
        ctx.fillText(value.toString(), padding.left - 10, y + 4);
    }

    // X-axis labels
    ctx.textAlign = 'center';
    const step = chartWidth / (labels.length - 1);
    labels.forEach((label, i) => {
        const x = padding.left + step * i;
        ctx.fillText(label, x, padding.top + chartHeight + 25);
    });
}

function drawLine(ctx, data, padding, chartWidth, chartHeight, minVal, maxVal, color) {
    const step = chartWidth / (data.length - 1);

    // Draw line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    data.forEach((value, i) => {
        const x = padding.left + step * i;
        const y = padding.top + chartHeight - ((value - minVal) / (maxVal - minVal)) * chartHeight;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    ctx.stroke();

    // Draw gradient fill
    const gradient = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartHeight);
    gradient.addColorStop(0, color + '40');
    gradient.addColorStop(1, color + '05');

    ctx.fillStyle = gradient;
    ctx.beginPath();
    data.forEach((value, i) => {
        const x = padding.left + step * i;
        const y = padding.top + chartHeight - ((value - minVal) / (maxVal - minVal)) * chartHeight;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.lineTo(padding.left + step * (data.length - 1), padding.top + chartHeight);
    ctx.lineTo(padding.left, padding.top + chartHeight);
    ctx.closePath();
    ctx.fill();

    // Draw points
    data.forEach((value, i) => {
        const x = padding.left + step * i;
        const y = padding.top + chartHeight - ((value - minVal) / (maxVal - minVal)) * chartHeight;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = '#0a0f0d';
        ctx.lineWidth = 2;
        ctx.stroke();
    });
}

/* ==================== CONTROL PANEL ==================== */

function initControlPanel() {
    // Request Data Button
    document.getElementById('btn-request-data').addEventListener('click', () => {
        const nodeId = document.getElementById('node-select').value;
        const target = nodeId === 'all' ? 'All Nodes' : `Node ${nodeId}`;
        
        addLog('info', `Requesting data from ${target}...`);
        addCommandHistory('Request Data', target);
        
        setTimeout(() => {
            addLog('success', `Data received from ${target} (simulation)`);
        }, 800);
    });

    // Set Interval Button
    document.getElementById('btn-set-interval').addEventListener('click', () => {
        const nodeId = document.getElementById('node-select').value;
        const interval = document.getElementById('interval-input').value;
        const target = nodeId === 'all' ? 'All Nodes' : `Node ${nodeId}`;
        
        addLog('info', `Setting interval to ${interval}s for ${target}`);
        addCommandHistory(`Set Interval: ${interval}s`, target);
        
        setTimeout(() => {
            addLog('success', `Interval updated successfully (simulation)`);
        }, 500);
    });

    // Reset Node Button
    document.getElementById('btn-reset-node').addEventListener('click', () => {
        const nodeId = document.getElementById('node-select').value;
        const target = nodeId === 'all' ? 'All Nodes' : `Node ${nodeId}`;
        
        if (confirm(`Are you sure you want to reset ${target}?`)) {
            addLog('warning', `Reset command sent to ${target}`);
            addCommandHistory('Reset Node', target);
            
            setTimeout(() => {
                addLog('success', `${target} reset complete (simulation)`);
            }, 1500);
        }
    });

    // Emergency Alert Button
    document.getElementById('btn-emergency').addEventListener('click', () => {
        addLog('error', 'EMERGENCY ALERT TRIGGERED - All stations notified');
        addCommandHistory('Emergency Alert', 'Broadcast');
        
        alert('🚨 EMERGENCY ALERT SIMULATION\n\nAll stations have been notified!\nEmergency response team activated.');
    });

    // Clear Logs Button
    document.getElementById('btn-clear-logs').addEventListener('click', () => {
        systemLogs = [];
        renderLogs();
        addLog('info', 'System logs cleared');
    });

    // Log Filter Buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderLogs(btn.dataset.filter);
        });
    });
}

function addCommandHistory(command, target) {
    const historyContainer = document.getElementById('command-history');
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
        <span class="history-time">${timeStr}</span>
        <span class="history-cmd">${command}</span>
        <span class="history-target">${target}</span>
    `;

    historyContainer.insertBefore(item, historyContainer.firstChild);

    // Keep only last 10 items
    while (historyContainer.children.length > 10) {
        historyContainer.removeChild(historyContainer.lastChild);
    }
}

/* ==================== LOG SYSTEM ==================== */

function addLog(type, message, source = 'System') {
    const now = new Date();
    const log = {
        timestamp: now.toLocaleTimeString('en-US', { hour12: false }),
        type: type,
        message: message,
        source: source
    };

    systemLogs.unshift(log);

    // Keep only last 100 logs
    if (systemLogs.length > 100) {
        systemLogs.pop();
    }

    renderLogs();
}

function renderLogs(filter = 'all') {
    const container = document.getElementById('log-container');
    container.innerHTML = '';

    const filteredLogs = filter === 'all' 
        ? systemLogs 
        : systemLogs.filter(log => log.type === filter);

    filteredLogs.forEach(log => {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        entry.innerHTML = `
            <span class="log-timestamp">${log.timestamp}</span>
            <span class="log-type ${log.type}">${log.type}</span>
            <span class="log-message">${log.message}</span>
            <span class="log-source">[${log.source}]</span>
        `;
        container.appendChild(entry);
    });
}

/* ==================== DATA SIMULATION ==================== */

function simulateDataUpdate() {
    nodesData.forEach(node => {
        if (node.online) {
            // Random fluctuations
            node.soilMoisture = Math.max(10, Math.min(95, node.soilMoisture + (Math.random() * 6 - 3)));
            node.waterLevel = Math.max(5, Math.min(95, node.waterLevel + (Math.random() * 8 - 4)));
            node.soilMoisture = Math.round(node.soilMoisture);
            node.waterLevel = Math.round(node.waterLevel);
            node.lastUpdate = new Date();

            // Random battery drain
            if (Math.random() < 0.1) {
                node.battery = Math.max(0, node.battery - 1);
            }

            // Random rain status change
            if (Math.random() < 0.05) {
                node.rainStatus = !node.rainStatus;
                if (node.rainStatus) {
                    addLog('warning', `Rain detected at ${node.name}`, node.name);
                }
            }
        }
    });

    // Update charts data
    chartData.soil.node1.shift();
    chartData.soil.node1.push(nodesData[0].soilMoisture);
    chartData.soil.node2.shift();
    chartData.soil.node2.push(nodesData[1].soilMoisture);
    chartData.water.shift();
    chartData.water.push(nodesData[1].waterLevel);

    // Re-render displays
    renderDashboard();
    renderNodeCards();
    
    // Re-render charts if visible
    if (document.getElementById('grafik').classList.contains('active')) {
        renderCharts();
    }
}

function simulateRandomEvents() {
    const events = [
        { type: 'info', msg: 'Node 1 data synchronized', source: 'Node 1' },
        { type: 'info', msg: 'Node 2 heartbeat received', source: 'Gateway' },
        { type: 'info', msg: 'Gateway status: Connected', source: 'System' },
        { type: 'success', msg: 'Scheduled backup completed', source: 'Database' },
        { type: 'warning', msg: 'High water level alert at Node 2', source: 'Node 2' },
        { type: 'warning', msg: 'Low battery warning: Node 3 (18%)', source: 'Node 3' },
    ];

    const event = events[Math.floor(Math.random() * events.length)];
    addLog(event.type, event.msg, event.source);
}

/* ==================== WINDOW RESIZE HANDLER ==================== */

function handleResize() {
    if (document.getElementById('grafik').classList.contains('active')) {
        renderCharts();
    }
}

/* ==================== INITIALIZATION ==================== */

function init() {
    // Initialize navigation
    initNavigation();

    // Initialize control panel
    initControlPanel();

    // Initial renders
    renderDashboard();
    renderNodeCards();

    // Update datetime
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Initial logs
    addLog('info', 'Environmental Monitoring System initialized');
    addLog('info', 'Demo mode active - Simulated data enabled');
    addLog('success', 'Gateway connection established (simulation)');
    addLog('info', `${nodesData.filter(n => n.online).length} of ${nodesData.length} nodes online`);

    // Start simulations
    setInterval(simulateDataUpdate, 3000);
    setInterval(simulateRandomEvents, 8000);

    // Window resize handler
    window.addEventListener('resize', handleResize);
}

// Start application when DOM is ready
document.addEventListener('DOMContentLoaded', init);