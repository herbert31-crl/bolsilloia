document.addEventListener('DOMContentLoaded', () => {
    // --- ACCESO A BASE DE DATOS LOCAL ---
    let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

    // Categorías Parametrizadas
    const categories = {
        income: ['💼 Sueldo/Nómina', '📈 Inversiones', '🎁 Regalo/Premio', '🪙 Venta/Otros'],
        expense: ['🏠 Renta/Vivienda', '🛒 Comida/Súper', '🚗 Transporte/Auto', '🍿 Entretenimiento', '🩺 Salud/Seguros', '💳 Pago Deudas']
    };

    // Nodos del DOM
    const financeForm = document.getElementById('finance-form');
    const typeSelect = document.getElementById('type');
    const categorySelect = document.getElementById('category');
    const historyBody = document.getElementById('history-body');
    
    const totalIncomeEl = document.getElementById('total-income');
    const totalExpensesEl = document.getElementById('total-expenses');
    const totalSavingsEl = document.getElementById('total-savings');
    
    const aiStatusBox = document.getElementById('ai-status-box');
    const aiMessage = document.getElementById('ai-message');
    const strategyList = document.getElementById('strategy-list');
    const btnClearAll = document.getElementById('btn-clear-all');

    // --- MANEJO DE CATEGORÍAS DINÁMICAS ---
    function updateCategories() {
        const currentType = typeSelect.value;
        categorySelect.innerHTML = '';
        categories[currentType].forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat;
            opt.textContent = cat;
            categorySelect.appendChild(opt);
        });
    }

    typeSelect.addEventListener('change', updateCategories);

    // --- AGREGAR TRANSACCIONES ---
    financeForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const type = typeSelect.value;
        const category = categorySelect.value;
        const concept = document.getElementById('concept').value.trim();
        const amount = parseFloat(document.getElementById('amount').value);

        if (isNaN(amount) || amount <= 0) return;

        transactions.push({ id: Date.now(), type, category, concept, amount });
        localStorage.setItem('transactions', JSON.stringify(transactions));

        document.getElementById('concept').value = '';
        document.getElementById('amount').value = '';
        
        updateSystem();
    });

    // --- ACCIONES DE ELIMINACIÓN ---
    window.deleteTransaction = function(id) {
        transactions = transactions.filter(t => t.id !== id);
        localStorage.setItem('transactions', JSON.stringify(transactions));
        updateSystem();
    };

    btnClearAll.addEventListener('click', () => {
        if(confirm('¿Seguro de que deseas borrar todo el historial financiero? Esta acción no se puede deshacer.')) {
            transactions = [];
            localStorage.removeItem('transactions');
            updateSystem();
        }
    });

    // --- PROCESAMIENTO Y RENDERIZADO REACTIVO ---
    function updateSystem() {
        // 1. Mostrar Historial en Tabla
        historyBody.innerHTML = '';
        [...transactions].reverse().forEach(t => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="${t.type === 'income' ? 'row-income' : 'row-expense'}">
                    ${t.type === 'income' ? '💰 Ingreso' : '📉 Gasto'}
                </td>
                <td><span class="badge-cat">${t.category}</span></td>
                <td>${t.concept}</td>
                <td>$${t.amount.toFixed(2)}</td>
                <td><button onclick="deleteTransaction(${t.id})" style="background:none; border:none; color:var(--danger); cursor:pointer; font-weight:bold;">✕</button></td>
            `;
            historyBody.appendChild(tr);
        });

        // 2. Computar Cálculos Matemáticos
        let totalIncome = 0;
        let totalExpenses = 0;

        transactions.forEach(t => {
            if (t.type === 'income') totalIncome += t.amount;
            if (t.type === 'expense') totalExpenses += t.amount;
        });

        const totalSavings = totalIncome - totalExpenses;

        // Imprimir en pantalla con formato de divisa estable
        totalIncomeEl.innerText = `$${totalIncome.toFixed(2)}`;
        totalExpensesEl.innerText = `$${totalExpenses.toFixed(2)}`;
        totalSavingsEl.innerText = `$${totalSavings.toFixed(2)}`;
        totalSavingsEl.style.color = totalSavings < 0 ? 'var(--danger)' : 'var(--dark)';

        // 3. Ejecutar Análisis del Asistente Virtual
        runAIEngine(totalIncome, totalExpenses, totalSavings);
    }

    // --- MOTOR LOGICIAL DE TOMA DE DECISIONES DE LA IA ---
    function runAIEngine(income, expenses, savings) {
        strategyList.innerHTML = '';

        if (transactions.length === 0) {
            aiStatusBox.className = 'status-box-neutral';
            aiMessage.innerText = 'Tu balance está en blanco. Registra movimientos para generar tu primera auditoría.';
            strategyList.innerHTML = '<li>Esperando datos de ingresos y egresos...</li>';
            return;
        }

        if (savings < 0) {
            aiStatusBox.className = 'status-box-bad';
            aiMessage.innerText = '⚠️ DEFICIT DETECTADO: Tus gastos superan tus ingresos líquidos. Estás contrayendo deudas para mantener este ritmo.';
            strategyList.innerHTML = `
                <li><strong>Plan de Emergencia:</strong> Revisa la categoría de <em>Entretenimiento</em> y congélala al 100% temporalmente.</li>
                <li><strong>Estrategia de Daños:</strong> Consolida los pagos urgentes de Renta y Servicios; pospón cualquier otro gasto variable.</li>
            `;
            return;
        }

        if (income === 0) {
            aiStatusBox.className = 'status-box-neutral';
            aiMessage.innerText = 'Has ingresado egresos pero tu base de ingresos mensuales está en cero. Añade tu salario base.';
            strategyList.innerHTML = '<li>Análisis pausado hasta verificar ingresos estables.</li>';
            return;
        }

        const ratio = (expenses / income) * 100;

        if (ratio > 85) {
            aiStatusBox.className = 'status-box-bad';
            aiMessage.innerText = `🚨 Capacidad de Retención Crítica: Gastas el ${ratio.toFixed(1)}% de tus ingresos. Tu fondo de maniobra ante imprevistos es alarmante.`;
            strategyList.innerHTML = `
                <li><strong>Regla del 50/30/20:</strong> Tus gastos fijos superan los límites saludables. Evalúa reducir costos habitacionales o de transporte.</li>
                <li><strong>Plan de Ahorro Forzado:</strong> Automatiza el retiro del 5% de tus ingresos en cuanto se registren.</li>
            `;
        } else if (ratio > 50 && ratio <= 85) {
            aiStatusBox.className = 'status-box-neutral';
            aiMessage.innerText = `⚖️ Finanzas en Equilibrio: Consumes el ${ratio.toFixed(1)}% de lo que ganas. Estás en zona segura, pero con potencial de optimización.`;
            strategyList.innerHTML = `
                <li><strong>Apunta al Fondo de Reserva:</strong> Deberías tener guardado el equivalente a 3 meses de tus gastos fijos actuales.</li>
                <li><strong>Monitoreo de Hormiga:</strong> Revisa los pequeños montos en tu historial para evitar fugas pasivas de capital.</li>
            `;
        } else {
            aiStatusBox.className = 'status-box-good';
            aiMessage.innerText = `🚀 Excelente Salud Macroeconómica: Retienes el ${(100 - ratio).toFixed(1)}% de tu capital. Tienes una alta eficiencia financiera.`;
            strategyList.innerHTML = `
                <li><strong>Inversión Activa:</strong> No dejes el excedente líquido en cuentas corrientes corrientes. Muévelo a plazos fijos o fondos indexados de bajo riesgo.</li>
                <li><strong>Optimización fiscal:</strong> Planifica si parte de estos excedentes pueden deducirse legalmente.</li>
            `;
        }
    }

    // --- ARRANQUE AUTOMÁTICO DE LA APP ---
    updateCategories();
    updateSystem();
});