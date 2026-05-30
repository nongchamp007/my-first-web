// ==========================================================================
// 🧠 PLANTMEDIC AI - CENTRAL OPERATING SYSTEM (HARDWARE SIMULATOR LOGIC)
// ==========================================================================

// ข้อมูลพืชจำลอง 12 ต้น (อ้างอิงตำแหน่งเกิดโรคพืชตามรายงานโครงงาน)
let plantsData = [
    { id: 1, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 2, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 3, status: 'unscanned', disease: 'โรคใบจุดดำ (Black Spot / Fungi)', code: 'FUNGI' },
    { id: 4, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 5, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 6, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 7, status: 'unscanned', disease: 'โรคใบไหม้เซนเซอร์เหลือง (Leaf Blight)', code: 'BLIGHT' },
    { id: 8, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 9, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 10, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 11, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
    { id: 12, status: 'unscanned', disease: 'ปกติ', code: 'HEALTHY' },
];

// ตัวแปรควบคุมสถานะจำลองฮาร์ดแวร์
let currentMode = "AUTO"; 
let tankLevel = 100;
let sickCount = 0;
let currentManualPlantId = 1; // พิกัดจำลองที่รถจอดอยู่จริง

// --------------------------------------------------------------------------
// 🛠️ 1. ฟังก์ชันฟีดตารางฟาร์มพืชจำลอง (Farm Grid Rendering)
// --------------------------------------------------------------------------
function renderFarmGrid() {
    const container = document.getElementById('farm-grid-container');
    if (!container) return;
    container.innerHTML = '';
    
    plantsData.forEach(plant => {
        let cardStyleClass = "plant-card-unscanned";
        let labelText = "รอตรวจ";
        
        if (plant.status === 'healthy') { cardStyleClass = "plant-card-healthy"; labelText = "ปกติ"; }
        else if (plant.status === 'sick') { cardStyleClass = "plant-card-sick"; labelText = "พบโรค!"; }
        else if (plant.status === 'treated') { cardStyleClass = "plant-card-treated"; labelText = "รักษาแล้ว"; }

        // ไฮไลต์ขอบสีส้มเรืองแสงรอบต้นพืช หากตัวรถเคลื่อนที่มาจอดตรงจุดนี้
        let robotHereClass = (plant.id === currentManualPlantId) ? "active-robot-here" : "";

        container.innerHTML += `
            <div id="plant-${plant.id}" class="plant-card ${cardStyleClass} ${robotHereClass}">
                <span class="plant-id">#${plant.id}</span>
                <i class="fa-solid fa-leaf text-2xl mb-1"></i>
                <span class="plant-label">${labelText}</span>
            </div>
        `;
    });
}

// --------------------------------------------------------------------------
// 📡 2. ระบบบันทึกสัญญาณและเวลานาฬิกา (Live Logs & Clock Telemetry)
// --------------------------------------------------------------------------
setInterval(() => {
    const clockEl = document.getElementById('live-clock');
    if (clockEl) clockEl.innerText = new Date().toTimeString().split(' ')[0];
}, 1000);

function addLog(message, type = 'info') {
    const container = document.getElementById('log-container');
    if (!container) return;
    if (container.querySelector('.log-empty')) container.innerHTML = '';
    
    const timeStr = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    let classColor = "text-grey";
    
    if (type === 'success') classColor = "text-green";
    if (type === 'danger') classColor = "text-rose font-digital font-bold";
    if (type === 'process') classColor = "text-cyan";

    container.innerHTML = `
        <div class="log-item">
            <span class="${classColor}">${message}</span>
            <span class="text-xs text-grey font-digital">${timeStr}</span>
        </div>
    ` + container.innerHTML;
}

// --------------------------------------------------------------------------
// 🎛️ 3. ระบบสลับโหมดการทำงานและควบคุมด้วยมือ (Manual Override Control)
// --------------------------------------------------------------------------
function toggleMode() {
    const btn = document.getElementById('btn-mode-toggle');
    const panel = document.getElementById('manual-panel');
    if (!btn || !panel) return;
    
    if (currentMode === "AUTO") {
        currentMode = "MANUAL";
        btn.innerText = "MANUAL";
        btn.className = "btn-mode manual";
        panel.classList.remove('default-disabled'); // ปลดล็อกให้กดปุ่ม D-Pad ได้
        
        // เมื่อสลับมาขับมือ ให้เปลี่ยนหน้าจอกล้อง AI มารองรับระบบเล็งเป้าแมนนวลทันที
        document.getElementById('camera-blank').classList.add('hidden');
        document.getElementById('camera-active-feed').classList.remove('hidden');
        document.getElementById('ai-analysis-text').innerText = `ระบบควบคุมมือ: เล็งเป้าหมายต้น #${currentManualPlantId}`;
        
        addLog("สลับสภาวะควบคุม: โหมดบังคับด้วยมือพร้อมทำงาน (Manual Override)", "process");
    } else {
        currentMode = "AUTO";
        btn.innerText = "AUTOMATIC";
        btn.className = "btn-mode auto";
        panel.classList.add('default-disabled'); // ล็อกปุ่มบังคับมือคืนค่า
        
        document.getElementById('camera-blank').classList.remove('hidden');
        document.getElementById('camera-active-feed').classList.add('hidden');
        
        addLog("กลับเข้าสู่ระบบการทำงานปัญญาประดิษฐ์อัตโนมัติ (AI Auto)", "success");
    }
    renderFarmGrid();
}

// ฟังก์ชันบังคับลูกศรเคลื่อนที่จำลอง (ขยับพิกัดรถ 1-12 บน Matrix Grid)
function moveRobotManual(direction) {
    if (currentMode !== "MANUAL") return;
    
    if (direction === 'right' && currentManualPlantId < 12) currentManualPlantId++;
    if (direction === 'left' && currentManualPlantId > 1) currentManualPlantId--;
    if (direction === 'down' && currentManualPlantId <= 8) currentManualPlantId += 4;
    if (direction === 'up' && currentManualPlantId > 4) currentManualPlantId -= 4;
    
    // อัปเดตข้อความบนหน้าจอกล้องวิเคราะห์ และแทร็กเกอร์ข้อมูลหน้ารถ
    document.getElementById('ai-analysis-text').innerText = `ระบบควบคุมมือ: เล็งเป้าหมายต้น #${currentManualPlantId}`;
    document.getElementById('robot-track-details').innerText = `[Manual] ขับเคลื่อนมอเตอร์: รถย้ายไปจอดหน้าแปลงพืชพิกัด #${currentManualPlantId}`;
    
    renderFarmGrid();
}

// ฟังก์ชันอัปเดตสไลเดอร์แถบปรับความเร็วมอเตอร์
function updateSpeedMotor(value) {
    const txtSpeed = document.getElementById('txt-speed-val');
    if (txtSpeed) txtSpeed.innerText = value + "%";
    addLog(`[Telemetry] ปรับค่าสัญญาณ PWM ความเร็วมอเตอร์ขับเคลื่อนล้อเป็น: ${value}%`, "info");
}

// --------------------------------------------------------------------------
// 💦 4. ระบบสั่งพ่นยาจำลอง และคำนวณเคมี (Spray Pump Logic & Eco Analytics)
// --------------------------------------------------------------------------
function triggerManualSpray() {
    if (currentMode !== "MANUAL") return;
    if (tankLevel <= 0) {
        addLog("การทำงานล้มเหลว: ปริมาณน้ำสารละลายรักษาในถังหมดแล้ว!", "danger");
        return;
    }
    
    // 🌟 แรงดันปั๊มน้ำยาพุ่งขึ้นทันทีสีฟ้ากระพริบแนวไซไฟ
    const pressureTxt = document.getElementById('txt-pressure');
    if (pressureTxt) {
        pressureTxt.innerText = "4.8 PSI";
        pressureTxt.className = "font-digital text-cyan animate-pulse";
    }
    
    document.getElementById('sprayer-effect').classList.remove('hidden');
    addLog(`[Manual Spray Command] ยิงสัญญาณรีเลย์เปิดปั๊มน้ำ จ่ายสารพ่นรักษาพิกัดแปลง #${currentManualPlantId}`, "process");
    
    // จำลองเวลาเปิดวาล์วพ่นยาค้างไว้ 1.5 วินาที
    setTimeout(() => {
        document.getElementById('sprayer-effect').classList.add('hidden');
        
        // 🌟 เมื่อพ่นเสร็จ แรงดันปั๊มตัดตกลงมาเหลือ 0.0 PSI สภาวะปกติ
        if (pressureTxt) {
            pressureTxt.innerText = "0.0 PSI";
            pressureTxt.className = "font-digital text-green";
        }
        
        // เปลี่ยนสถานะแปลงนั้นเป็นรักษาแล้ว
        plantsData[currentManualPlantId - 1].status = 'treated';
        
        // ระดับของเหลวลดลงครั้งละ 15%
        tankLevel = Math.max(0, tankLevel - 15);
        document.getElementById('dash-tank-level').innerText = tankLevel + "%";
        document.getElementById('tank-bar-fill').style.width = tankLevel + "%";
        
        if (tankLevel <= 20) addLog("[LOW TANK] ปริมาณน้ำสารเคมีในถังเหลือน้อยกว่า 20% โปรดเติมสารบำรุง!", "danger");
        
        addLog(`ทำการฉีดพ่นสารระงับโรคพืชต้น #${currentManualPlantId} สำเร็จ ปิดปั๊มวาล์วระบบ`, "success");
        updateEcoCalculator();
        renderFarmGrid();
    }, 1500);
}

// ฟังก์ชันคำนวณเปรียบเทียบการประหยัดยาพ่น (Eco / Cost Savings Analytics)
function updateEcoCalculator() {
    let treatedCount = plantsData.filter(p => p.status === 'treated').length;
    let realUsed = treatedCount * 0.20; // สมมติเปิดวาล์วเฉพาะจุดจ่ายสารรอบละ 0.20 ลิตร
    
    const usedRealEl = document.getElementById('calc-used-real');
    if (usedRealEl) usedRealEl.innerText = realUsed.toFixed(2) + " ลิตร";
    
    if (treatedCount > 0) {
        let percentSaved = ((6.0 - realUsed) / 6.0) * 100;
        document.getElementById('dash-eco-saved').innerText = percentSaved.toFixed(0) + "%";
    }
}

// --------------------------------------------------------------------------
// 🤖 5. วงจรจำลองการรันระบบกล้อง AI สแกนอัตโนมัติ (AI Automatic Scan Loop)
// --------------------------------------------------------------------------
async function startFullScan() {
    if (currentMode !== "AUTO") {
        // เรียกใช้งาน Modal สวยๆ กลางหน้าจอแทน alert บราวเซอร์เดิม
        showCustomAlert("กรุณากดคลิกยกเลิกโหมดแมนนวล (MANUAL) ให้เปลี่ยนกลับมาเป็น AUTOMATIC ก่อนสั่งเริ่มทำงานแบบออโต้!");
        return;
    }
    document.getElementById('btn-scan').disabled = true;
    
    // รีเซ็ตล้างบอร์ดรอบใหม่
    plantsData.forEach(p => p.status = 'unscanned');
    sickCount = 0;
    document.getElementById('dash-sick-count').innerText = "0 ต้น";
    renderFarmGrid();
    
    document.getElementById('scanner-element').classList.remove('hidden');
    document.getElementById('camera-blank').classList.add('hidden');
    document.getElementById('camera-active-feed').classList.remove('hidden');
    
    addLog("เริ่มต้นเปิดวงจรสแกนอัตโนมัติ กล้องเปิดฟีดประมวลผลข้อมูลภาพสดใบไม้...", "process");

    // รันลูปเช็คใบพืชแบบอัตโนมัติทีละแปลงตั้งแต่ต้นที่ 1 ถึง 12
    for (let i = 0; i < plantsData.length; i++) {
        currentManualPlantId = plantsData[i].id; // ให้ตำแหน่งพิกัดรถย้ายตามลูปจำลองออโต้
        let currentPlant = plantsData[i];
        
        document.getElementById('ai-analysis-text').innerText = `กล้อง AI กำลังตรวจวิเคราะห์พิกัด #${currentPlant.id}`;
        
        let targetBox = document.getElementById('camera-target-box');
        let leafIcon = document.getElementById('camera-leaf-icon');
        targetBox.className = "target-box border-dashed-green animate-pulse";
        leafIcon.className = "fa-solid fa-leaf text-green text-2xl";
        
        renderFarmGrid();
        
        // หน่วงเวลาให้คอมพิวเตอร์ประมวลผลประหนึ่งกล้อง AI กำลังเพ่งมองใบไม้ 0.7 วินาที
        await new Promise(resolve => setTimeout(resolve, 700));

        if (currentPlant.code === 'HEALTHY') {
            currentPlant.status = 'healthy';
            document.getElementById('ai-accuracy-val').innerText = "97.4%";
            renderFarmGrid();
        } else {
            // กรณีตรวจเจอใบพืชที่เป็นโรคสะสม!
            currentPlant.status = 'sick';
            sickCount++;
            document.getElementById('dash-sick-count').innerText = sickCount + " ต้น";
            
            // ล็อกหน้าจอกล้องเป็นกรอบสีแดงแจ้งเตือนอันตราย
            targetBox.className = "target-box border-solid-rose";
            leafIcon.className = "fa-solid fa-circle-exclamation text-rose text-2xl";
            document.getElementById('ai-analysis-text').innerText = `DETECTED: ${currentPlant.disease}`;
            document.getElementById('ai-accuracy-val').innerText = "92.1%";
            
            addLog(`[AI Warning] ตรวจเจอความผิดปกติบนแปลงต้นที่ #${currentPlant.id} เป็นโรค ${currentPlant.disease}`, 'danger');
            
            // สั่งโมดูลขับเคลื่อนล้อวิ่งตรงดิ่งเข้าไปจอดล็อกเป้า
            document.getElementById('robot-icon-track').className = "fa-solid fa-robot text-amber animate-bounce";
            document.getElementById('robot-track-details').innerText = `คำสั่งส่งคลาวด์: ตัวรถขับเคลื่อนย้ายพิกัดมุ่งตรงเข้าหาต้นไม้ที่ป่วย #${currentPlant.id}`;
            
            // หน่วงเวลารถจำลองวิ่งไปจอด 1.5 วินาที
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // เปิดรีเลย์ปั๊มเพื่อเริ่มการฉีดพ่นยารักษา
            document.getElementById('sprayer-effect').classList.remove('hidden');
            
            const pressureTxt = document.getElementById('txt-pressure');
            if (pressureTxt) {
                pressureTxt.innerText = "4.8 PSI";
                pressureTxt.className = "font-digital text-cyan animate-pulse";
            }
            addLog(`หุ่นยนต์จอดเทียบตำแหน่งพิกัดสำเร็จ สั่งเปิดรีเลย์ปั๊มเพื่อพ่นน้ำยาตรงจุด...`, 'process');
            
            // หน่วงเวลาเปิดหัวพ่นยาค้างไว้ 2 วินาที
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // สิ้นสุดการพ่นยา ปิดปั๊ม อัปเดตข้อมูลขึ้นระบบแดชบอร์ด IoT
            currentPlant.status = 'treated';
            tankLevel = Math.max(0, tankLevel - 15);
            document.getElementById('dash-tank-level').innerText = tankLevel + "%";
            document.getElementById('tank-bar-fill').style.width = tankLevel + "%";
            
            if (pressureTxt) {
                pressureTxt.innerText = "0.0 PSI";
                pressureTxt.className = "font-digital text-green";
            }
            
            document.getElementById('sprayer-effect').classList.add('hidden');
            document.getElementById('robot-icon-track').className = "fa-solid fa-robot icon-grey";
            addLog(`[IoT Sync] สิ้นสุดการฉีดพ่นรักษาต้นไม้พิกัด #${currentPlant.id} เรียบร้อย ยุติการจ่ายกระแสไฟเข้าปั๊ม`, 'success');
            
            updateEcoCalculator();
            renderFarmGrid();
        }
    }

    // จบลูปการทำงานสำรวจอัตโนมัติรอบไร่
    document.getElementById('scanner-element').classList.add('hidden');
    document.getElementById('robot-track-details').innerText = "สิ้นสุดรอบการสแกนแปลงพืช หุ่นยนต์ขับเคลื่อนกลับเข้าสู่ Base Station เพื่อสแตนด์บาย";
    addLog("วงจรสำรวจฟาร์มอัตโนมัติประมวลผลครบถ้วน 100% สรุปสถิติส่งขึ้นระบบคลาวด์แล้ว", "success");
    document.getElementById('btn-scan').disabled = false;
}

// --------------------------------------------------------------------------
// 🔄 6. ระบบรีเซ็ตค่าจำลองทั้งหมดเริ่มต้นใหม่ (System Factory Reset)
// --------------------------------------------------------------------------
function resetSimulation() {
    tankLevel = 100;
    currentManualPlantId = 1;
    currentMode = "MANUAL"; 
    toggleMode(); // ดึงระบบกลับมาเริ่มต้นสแตนด์บายที่โครงสร้างโหมด AUTO เสมอ
    
    document.getElementById('dash-tank-level').innerText = "100%";
    document.getElementById('tank-bar-fill').style.width = "100%";
    document.getElementById('dash-eco-saved').innerText = "0%";
    document.getElementById('calc-used-real').innerText = "0.00 ลิตร";
    document.getElementById('dash-sick-count').innerText = "0 ต้น";
    
    plantsData.forEach(p => p.status = 'unscanned');
    
    document.getElementById('scanner-element').classList.add('hidden');
    document.getElementById('camera-blank').classList.remove('hidden');
    document.getElementById('camera-active-feed').classList.add('hidden');
    document.getElementById('robot-track-details').innerText = "หุ่นยนต์จอดนิ่งสแตนด์บายอยู่ที่สถานีหลัก (Base Station)";
    document.getElementById('sprayer-effect').classList.add('hidden');
    
    const pressureTxt = document.getElementById('txt-pressure');
    if (pressureTxt) {
        pressureTxt.innerText = "0.0 PSI";
        pressureTxt.className = "font-digital text-green";
    }
    
    document.getElementById('log-container').innerHTML = `<div class="log-empty">ระบบสแตนด์บาย รอรับคำสั่ง...</div>`;
    addLog("ล้างแคชบอร์ดประมวลผล และรีเซ็ตแผงวงจรจำลองเซนเซอร์ฮาร์ดแวร์เรียบร้อย");
    renderFarmGrid();
}

// บังคับเรนเดอร์ตารางบล็อกต้นพืชทันทีที่ตัวเว็บถูกเปิดใช้งาน
window.onload = renderFarmGrid;

// 🌟 ฟังก์ชันเพิ่มใหม่: สั่งเปิดหน้าต่างแจ้งเตือนแบบ Custom UI สวยงามกลางจอ
function showCustomAlert(message) {
    const modal = document.getElementById('custom-alert-modal');
    const msgEl = document.getElementById('custom-alert-message');
    if (modal && msgEl) {
        msgEl.innerText = message;
        modal.classList.remove('hidden'); // แสดงหน้าต่างขึ้นมา
    }
}

// 🌟 ฟังก์ชันเพิ่มใหม่: กดปิดหน้าต่างแจ้งเตือน
function closeCustomAlert() {
    const modal = document.getElementById('custom-alert-modal');
    if (modal) {
        modal.classList.add('hidden'); // ซ่อนหน้าต่างกลับไป
    }
}