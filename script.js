const STORAGE_KEY = "cafeteria_tickets_v1";
const LAST_DATE_KEY = "cafeteria_last_selected_date";
const TYPES = ["desayuno", "menu", "combo", "carta", "uber", "didi"];

const form = document.getElementById("ticketForm");
const editIdInput = document.getElementById("editId");
const fechaInput = document.getElementById("fecha");
const montoInput = document.getElementById("monto");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const message = document.getElementById("message");

const filterFecha = document.getElementById("filterFecha");
const startFecha = document.getElementById("startFecha");
const endFecha = document.getElementById("endFecha");
const filterMes = document.getElementById("filterMes");
const todayBtn = document.getElementById("todayBtn");
const exportDayBtn = document.getElementById("exportDayBtn");
const exportRangeBtn = document.getElementById("exportRangeBtn");
const exportMonthBtn = document.getElementById("exportMonthBtn");
const backupBtn = document.getElementById("backupBtn");
const importFile = document.getElementById("importFile");
const deleteAllBtn = document.getElementById("deleteAllBtn");

const ticketsTable = document.getElementById("ticketsTable");
const selectedDateLabel = document.getElementById("selectedDateLabel");

let isSubmitting = false;

document.addEventListener("DOMContentLoaded", () => {
  const today = getTodayISO();
  const savedDate = localStorage.getItem(LAST_DATE_KEY) || today;

  fechaInput.value = savedDate;
  filterFecha.value = savedDate;
  startFecha.value = savedDate;
  endFecha.value = savedDate;
  filterMes.value = savedDate.slice(0, 7);

  render();
});

fechaInput.addEventListener("change", () => {
  if (fechaInput.value) {
    localStorage.setItem(LAST_DATE_KEY, fechaInput.value);
    filterFecha.value = fechaInput.value;
    startFecha.value = fechaInput.value;
    endFecha.value = fechaInput.value;
    filterMes.value = fechaInput.value.slice(0, 7);
    render();
  }
});

filterFecha.addEventListener("change", () => {
  if (filterFecha.value) {
    fechaInput.value = filterFecha.value;
    startFecha.value = filterFecha.value;
    endFecha.value = filterFecha.value;
    localStorage.setItem(LAST_DATE_KEY, filterFecha.value);
    filterMes.value = filterFecha.value.slice(0, 7);
    render();
  }
});

startFecha.addEventListener("change", () => {
  if (startFecha.value && endFecha.value && startFecha.value > endFecha.value) {
    endFecha.value = startFecha.value;
  }
});

endFecha.addEventListener("change", () => {
  if (startFecha.value && endFecha.value && endFecha.value < startFecha.value) {
    startFecha.value = endFecha.value;
  }
});

filterMes.addEventListener("change", render);

todayBtn.addEventListener("click", () => {
  const today = getTodayISO();
  fechaInput.value = today;
  filterFecha.value = today;
  startFecha.value = today;
  endFecha.value = today;
  filterMes.value = today.slice(0, 7);
  localStorage.setItem(LAST_DATE_KEY, today);
  cancelEdit();
  render();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (isSubmitting) return;
  isSubmitting = true;
  submitBtn.disabled = true;
  submitBtn.textContent = "Guardando...";

  try {
    saveTicket();
  } catch (error) {
    showMessage(error.message || "Ocurrió un error al guardar.", "error");
  } finally {
    setTimeout(() => {
      isSubmitting = false;
      submitBtn.disabled = false;
      submitBtn.textContent = editIdInput.value ? "Actualizar" : "Ingresar";
    }, 250);
  }
});

cancelEditBtn.addEventListener("click", cancelEdit);
exportDayBtn.addEventListener("click", exportDayToExcel);
exportRangeBtn.addEventListener("click", exportRangeToExcel);
exportMonthBtn.addEventListener("click", exportMonthToExcel);
backupBtn.addEventListener("click", downloadBackup);
importFile.addEventListener("change", importBackup);
deleteAllBtn.addEventListener("click", deleteAllData);

function saveTicket() {
  const fecha = fechaInput.value;
  const monto = Number(montoInput.value);
  const tipo = getSelectedTipo();
  const editId = editIdInput.value;

  if (!fecha) throw new Error("Selecciona una fecha.");
  if (!tipo) throw new Error("Selecciona el tipo de ingreso.");
  if (!Number.isFinite(monto) || monto <= 0) throw new Error("Ingresa un monto válido mayor a cero.");

  const tickets = getTickets();
  localStorage.setItem(LAST_DATE_KEY, fecha);

  if (editId) {
    const index = tickets.findIndex(ticket => ticket.id === editId);
    if (index === -1) throw new Error("No se encontró el ticket a editar.");

    tickets[index] = {
      ...tickets[index],
      fecha,
      tipo,
      monto,
      updatedAt: new Date().toISOString()
    };

    setTickets(tickets);
    showMessage("Ticket actualizado correctamente.", "ok");
    cancelEdit(false);
  } else {
    const now = new Date();

    tickets.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random(),
      fecha,
      tipo,
      monto,
      hora: now.toLocaleTimeString("es-MX", { hour: "2-digit", minute: "2-digit", second: "2-digit" }),
      createdAt: now.toISOString()
    });

    setTickets(tickets);
    clearCaptureFields();
    showMessage("Ticket ingresado correctamente.", "ok");
  }

  filterFecha.value = fecha;
  startFecha.value = fecha;
  endFecha.value = fecha;
  filterMes.value = fecha.slice(0, 7);
  render();
}

function editTicket(id) {
  const ticket = getTickets().find(item => item.id === id);
  if (!ticket) return;

  editIdInput.value = ticket.id;
  fechaInput.value = ticket.fecha;
  montoInput.value = ticket.monto;
  setSelectedTipo(ticket.tipo);

  localStorage.setItem(LAST_DATE_KEY, ticket.fecha);
  filterFecha.value = ticket.fecha;
  startFecha.value = ticket.fecha;
  endFecha.value = ticket.fecha;
  filterMes.value = ticket.fecha.slice(0, 7);

  submitBtn.textContent = "Actualizar";
  cancelEditBtn.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteTicket(id) {
  const ticket = getTickets().find(item => item.id === id);
  if (!ticket) return;

  const confirmDelete = confirm(`¿Eliminar ticket de ${formatCurrency(ticket.monto)} (${labelTipo(ticket.tipo)})?`);
  if (!confirmDelete) return;

  const tickets = getTickets().filter(item => item.id !== id);
  setTickets(tickets);
  showMessage("Ticket eliminado.", "ok");
  render();
}

function cancelEdit(clearMsg = true) {
  editIdInput.value = "";
  submitBtn.textContent = "Ingresar";
  cancelEditBtn.classList.add("hidden");
  clearCaptureFields();

  if (clearMsg) {
    message.textContent = "";
    message.className = "message";
  }
}

function clearCaptureFields() {
  montoInput.value = "";
  document.querySelectorAll('input[name="tipo"]').forEach(input => input.checked = false);
  montoInput.focus();
}

function render() {
  const fecha = filterFecha.value || fechaInput.value || getTodayISO();
  const tickets = getTickets()
    .filter(ticket => ticket.fecha === fecha)
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  selectedDateLabel.textContent = formatDate(fecha);
  renderSummary(tickets);
  renderTable(tickets);
}

function renderSummary(tickets) {
  const summary = buildSummary(tickets);

  setSummary("Desayuno", summary.desayuno);
  setSummary("Menu", summary.menu);
  setSummary("Combo", summary.combo);
  setSummary("Carta", summary.carta);
  setSummary("Uber", summary.uber);
  setSummary("Didi", summary.didi);

  const totalAmount = TYPES.reduce((acc, tipo) => acc + summary[tipo].amount, 0);
  const totalCount = TYPES.reduce((acc, tipo) => acc + summary[tipo].count, 0);

  document.getElementById("sumTotal").textContent = formatCurrency(totalAmount);
  document.getElementById("countTotal").textContent = `${totalCount} tickets`;
}

function setSummary(name, data) {
  document.getElementById(`sum${name}`).textContent = formatCurrency(data.amount);
  document.getElementById(`count${name}`).textContent = `${data.count} tickets`;
}

function renderTable(tickets) {
  if (tickets.length === 0) {
    ticketsTable.innerHTML = `
      <tr>
        <td colspan="4">No hay tickets registrados para esta fecha.</td>
      </tr>
    `;
    return;
  }

  ticketsTable.innerHTML = tickets.map(ticket => `
    <tr>
      <td>${escapeHtml(ticket.hora || "")}</td>
      <td>${labelTipo(ticket.tipo)}</td>
      <td>${formatCurrency(ticket.monto)}</td>
      <td>
        <div class="row-actions">
          <button type="button" class="secondary" onclick="editTicket('${ticket.id}')">Editar</button>
          <button type="button" class="danger" onclick="deleteTicket('${ticket.id}')">Eliminar</button>
        </div>
      </td>
    </tr>
  `).join("");
}

function buildSummary(tickets) {
  const summary = {};
  TYPES.forEach(tipo => {
    summary[tipo] = { count: 0, amount: 0 };
  });

  tickets.forEach(ticket => {
    if (!summary[ticket.tipo]) return;
    summary[ticket.tipo].count += 1;
    summary[ticket.tipo].amount += Number(ticket.monto) || 0;
  });

  return summary;
}

function exportDayToExcel() {
  const fecha = filterFecha.value || fechaInput.value;
  if (!fecha) {
    showMessage("Selecciona una fecha para exportar.", "error");
    return;
  }

  const tickets = getTicketsByDateRange(fecha, fecha);
  const workbook = createWorkbookForTickets(tickets, fecha, fecha, `Reporte diario ${fecha}`);
  XLSX.writeFile(workbook, `reporte_diario_${fecha}.xlsx`);
}

function exportRangeToExcel() {
  const start = startFecha.value;
  const end = endFecha.value;

  if (!start || !end) {
    showMessage("Selecciona fecha inicial y fecha final.", "error");
    return;
  }

  if (start > end) {
    showMessage("La fecha inicial no puede ser mayor que la fecha final.", "error");
    return;
  }

  const tickets = getTicketsByDateRange(start, end);
  const workbook = createWorkbookForTickets(tickets, start, end, `Reporte ${start} a ${end}`);
  XLSX.writeFile(workbook, `reporte_${start}_a_${end}.xlsx`);
}

function exportMonthToExcel() {
  const month = filterMes.value;
  if (!month) {
    showMessage("Selecciona un mes para exportar.", "error");
    return;
  }

  const start = `${month}-01`;
  const end = getLastDayOfMonthISO(month);
  const tickets = getTicketsByDateRange(start, end);
  const workbook = createWorkbookForTickets(tickets, start, end, `Reporte mensual ${month}`);
  XLSX.writeFile(workbook, `reporte_mensual_${month}.xlsx`);
}

function getTicketsByDateRange(start, end) {
  return getTickets().filter(ticket => ticket.fecha >= start && ticket.fecha <= end);
}

function createWorkbookForTickets(tickets, startDate, endDate, title) {
  const sortedTickets = [...tickets].sort((a, b) => {
    const dateCompare = (a.fecha || "").localeCompare(b.fecha || "");
    if (dateCompare !== 0) return dateCompare;
    return (a.createdAt || "").localeCompare(b.createdAt || "");
  });

  const ticketsSheetRows = [
    ["Fecha", "Ticket/Folio", "Producción", "Desayunos", "Menú Cant.", "Menú Importe", "Combo", "A la carta", "Didi", "Uber", "Total Ticket"]
  ];

  sortedTickets.forEach((ticket, index) => {
    const row = buildTicketExcelRow(ticket, index + 1);
    ticketsSheetRows.push(row);
  });

  if (ticketsSheetRows.length > 1) {
    ticketsSheetRows.push([]);
    ticketsSheetRows.push([
      "TOTALES",
      "",
      sumExcelColumn(ticketsSheetRows, 2),
      sumExcelColumn(ticketsSheetRows, 3),
      sumExcelColumn(ticketsSheetRows, 4),
      sumExcelColumn(ticketsSheetRows, 5),
      sumExcelColumn(ticketsSheetRows, 6),
      sumExcelColumn(ticketsSheetRows, 7),
      sumExcelColumn(ticketsSheetRows, 8),
      sumExcelColumn(ticketsSheetRows, 9),
      sumExcelColumn(ticketsSheetRows, 10)
    ]);
  }

  const resumenRows = buildResumenRows(sortedTickets, startDate, endDate);

  const workbook = XLSX.utils.book_new();
  workbook.Props = {
    Title: title,
    Subject: "Control de tickets cafetería",
    Author: "Sistema de Tickets Cafetería",
    CreatedDate: new Date()
  };

  const ticketsSheet = XLSX.utils.aoa_to_sheet(ticketsSheetRows);
  ticketsSheet["!cols"] = [
    { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
    { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 14 }
  ];
  applyExcelFormats(ticketsSheet, ticketsSheetRows.length, [2,3,5,6,7,8,9,10]);
  XLSX.utils.book_append_sheet(workbook, ticketsSheet, "Tickets");

  const resumenSheet = XLSX.utils.aoa_to_sheet(resumenRows);
  resumenSheet["!cols"] = [
    { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
    { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 18 }
  ];
  applyExcelFormats(resumenSheet, resumenRows.length, [1,2,4,5,6,7,8,9]);
  XLSX.utils.book_append_sheet(workbook, resumenSheet, "Resumen Diario");

  return workbook;
}

function buildTicketExcelRow(ticket, folio) {
  const monto = roundMoney(ticket.monto);
  const row = [ticket.fecha, folio, "", "", "", "", "", "", "", "", monto];

  if (ticket.tipo === "desayuno") row[3] = monto;
  if (ticket.tipo === "menu") {
    row[4] = 1;
    row[5] = monto;
  }
  if (ticket.tipo === "combo") row[6] = monto;
  if (ticket.tipo === "carta") row[7] = monto;
  if (ticket.tipo === "didi") row[8] = monto;
  if (ticket.tipo === "uber") row[9] = monto;

  return row;
}

function buildResumenRows(tickets, startDate, endDate) {
  const byDate = {};

  tickets.forEach(ticket => {
    if (!byDate[ticket.fecha]) {
      byDate[ticket.fecha] = [];
    }
    byDate[ticket.fecha].push(ticket);
  });

  const rows = [
    ["Fecha", "Producción", "Desayunos", "Menú Cant.", "Menú Importe", "Combo", "A la carta", "Didi", "Uber", "Venta Total Día"]
  ];

  const dates = getDateRangeList(startDate, endDate);

  dates.forEach(fecha => {
    const summary = buildSummary(byDate[fecha] || []);
    const total =
      summary.desayuno.amount +
      summary.menu.amount +
      summary.combo.amount +
      summary.carta.amount +
      summary.didi.amount +
      summary.uber.amount;

    rows.push([
      fecha,
      "",
      roundMoney(summary.desayuno.amount),
      summary.menu.count,
      roundMoney(summary.menu.amount),
      roundMoney(summary.combo.amount),
      roundMoney(summary.carta.amount),
      roundMoney(summary.didi.amount),
      roundMoney(summary.uber.amount),
      roundMoney(total)
    ]);
  });

  rows.push([]);
  rows.push([
    "TOTALES",
    "",
    sumExcelColumn(rows, 2),
    sumExcelColumn(rows, 3),
    sumExcelColumn(rows, 4),
    sumExcelColumn(rows, 5),
    sumExcelColumn(rows, 6),
    sumExcelColumn(rows, 7),
    sumExcelColumn(rows, 8),
    sumExcelColumn(rows, 9)
  ]);

  return rows;
}

function getDateRangeList(start, end) {
  const dates = [];
  const current = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);

  while (current <= last) {
    dates.push(current.toISOString().slice(0, 10));
    current.setDate(current.getDate() + 1);
  }

  return dates;
}

function getLastDayOfMonthISO(month) {
  const [year, monthNumber] = month.split("-").map(Number);
  const lastDay = new Date(year, monthNumber, 0);
  return lastDay.toISOString().slice(0, 10);
}

function sumExcelColumn(rows, columnIndex) {
  return roundMoney(rows.slice(1).reduce((acc, row) => acc + (Number(row[columnIndex]) || 0), 0));
}

function applyExcelFormats(sheet, totalRows, currencyColumnIndexes) {
  for (let r = 1; r <= totalRows; r++) {
    currencyColumnIndexes.forEach(c => {
      const cellRef = XLSX.utils.encode_cell({ r: r - 1, c });
      if (sheet[cellRef] && typeof sheet[cellRef].v === "number") {
        sheet[cellRef].z = '"$"#,##0.00';
      }
    });
  }
}

function downloadBackup() {
  const data = {
    exportedAt: new Date().toISOString(),
    tickets: getTickets()
  };

  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `respaldo_tickets_${getTodayISO()}.json`;
  link.click();

  URL.revokeObjectURL(url);
}

function importBackup(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();

  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const importedTickets = Array.isArray(parsed) ? parsed : parsed.tickets;

      if (!Array.isArray(importedTickets)) {
        throw new Error("El archivo no tiene un formato válido.");
      }

      const currentTickets = getTickets();
      const merged = mergeTickets(currentTickets, importedTickets);

      setTickets(merged);
      showMessage("Respaldo importado correctamente.", "ok");
      render();
    } catch (error) {
      showMessage(error.message || "No se pudo importar el respaldo.", "error");
    } finally {
      importFile.value = "";
    }
  };

  reader.readAsText(file);
}

function mergeTickets(currentTickets, importedTickets) {
  const map = new Map();

  [...currentTickets, ...importedTickets].forEach(ticket => {
    if (!ticket.id) {
      ticket.id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random();
    }
    map.set(ticket.id, ticket);
  });

  return Array.from(map.values());
}

function deleteAllData() {
  const ok = confirm("Esto eliminará todos los tickets guardados en este navegador. ¿Continuar?");
  if (!ok) return;

  localStorage.removeItem(STORAGE_KEY);
  showMessage("Todos los datos fueron eliminados.", "ok");
  render();
}

function getTickets() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function setTickets(tickets) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
}

function getSelectedTipo() {
  const selected = document.querySelector('input[name="tipo"]:checked');
  return selected ? selected.value : "";
}

function setSelectedTipo(tipo) {
  document.querySelectorAll('input[name="tipo"]').forEach(input => {
    input.checked = input.value === tipo;
  });
}

function labelTipo(tipo) {
  const labels = {
    desayuno: "Desayuno",
    menu: "Menú",
    combo: "Combo",
    carta: "A la carta",
    uber: "Uber",
    didi: "Didi"
  };

  return labels[tipo] || tipo;
}

function formatCurrency(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN"
  }).format(Number(value) || 0);
}

function formatDate(dateISO) {
  if (!dateISO) return "";
  const [year, month, day] = dateISO.split("-");
  return `${day}/${month}/${year}`;
}

function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function showMessage(text, type) {
  message.textContent = text;
  message.className = `message ${type}`;
}

function roundMoney(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
