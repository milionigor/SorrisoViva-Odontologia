/**
 * IMPORTANTE:
 * Este código é uma SIMULAÇÃO FRONT-END.
 * Não existe comunicação com um banco de dados real.
 * A disponibilidade de horários é gerada randomicamente na inicialização.
 */

const CLINIC_WHATSAPP = "5519989609605";

// Estado da Aplicação
let state = {
  step: 1,
  treatment: null,
  doctor: null,
  date: null,
  time: null,
  name: null,
  whatsapp: null,
};

let reservationTimer; // Controla o cronômetro da reserva temporária

// Dados Fictícios (Mocks)
const treatments = [
  "Avaliação Odontológica",
  "Limpeza e Prevenção",
  "Clareamento Dental",
  "Avaliação Ortodôntica",
  "Implante Dentário",
  "Restauração",
];

const doctors = [
  {
    id: "helena",
    name: "Dra. Helena Martins",
    spec: "Clínica Geral e Estética",
  },
  { id: "rafael", name: "Dr. Rafael Almeida", spec: "Implantodontia" },
  { id: "camila", name: "Dra. Camila Rocha", spec: "Ortodontia" },
];

const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
];
let availableSlotsMock = {}; // Guardará status: 'available', 'unavailable'

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  renderTreatments();
  renderDoctors();
  renderDates();
  updateProgressBar();

  // Interceptar form
  document.getElementById("patient-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.name = document.getElementById("patient-name").value;
    state.whatsapp = document.getElementById("patient-whatsapp").value;
    nextStep();
  });
});

// --- RENDERIZAÇÕES (DOM Manipulation) ---

function renderTreatments() {
  const container = document.getElementById("options-treatment");
  container.innerHTML = treatments
    .map(
      (t) =>
        `<button class="option-card ${state.treatment === t ? "selected" : ""}" 
                 onclick="selectTreatment('${t}')">${t}</button>`,
    )
    .join("");
}

function renderDoctors() {
  const container = document.getElementById("options-doctor");
  container.innerHTML = doctors
    .map(
      (d) =>
        `<button class="option-card ${state.doctor === d.name ? "selected" : ""}" 
                 onclick="selectDoctor('${d.name}')">
            <strong>${d.name}</strong><br>
            <span style="font-size:0.875rem; font-weight:400; opacity:0.8">${d.spec}</span>
        </button>`,
    )
    .join("");
}

function renderDates() {
  const container = document.getElementById("options-date");
  const today = new Date();
  let datesHtml = "";

  const daysName = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const monthsName = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez",
  ];

  // Gerar os próximos 7 dias úteis
  let i = 1;
  let daysAdded = 0;
  while (daysAdded < 7) {
    const nextDate = new Date(today);
    nextDate.setDate(today.getDate() + i);

    // Pular Fim de Semana
    if (nextDate.getDay() !== 0 && nextDate.getDay() !== 6) {
      const dayNum = nextDate.getDate();
      const dayNameStr = daysName[nextDate.getDay()];
      const monthStr = monthsName[nextDate.getMonth()];
      const fullDate = `${dayNum.toString().padStart(2, "0")}/${(nextDate.getMonth() + 1).toString().padStart(2, "0")}/${nextDate.getFullYear()}`;

      datesHtml += `
                <button class="date-card ${state.date === fullDate ? "selected" : ""}" 
                        onclick="selectDate('${fullDate}')">
                    <span class="day-name">${dayNameStr}</span>
                    <span class="day-number">${dayNum}</span>
                    <span class="month">${monthStr}</span>
                </button>
            `;
      daysAdded++;
    }
    i++;
  }
  container.innerHTML = datesHtml;
}

function renderTimes() {
  const container = document.getElementById("options-time");
  let html = "";

  // Simulação: Criar disponibilidades randômicas para a data caso não existam
  if (!availableSlotsMock[state.date]) {
    availableSlotsMock[state.date] = timeSlots.map((time) => {
      // 30% de chance de estar indisponível inicialmente
      const isOcupado = Math.random() < 0.3;
      return { time, status: isOcupado ? "unavailable" : "available" };
    });
  }

  const slots = availableSlotsMock[state.date];

  slots.forEach((slot) => {
    const isSelected = state.time === slot.time;
    const statusClass = isSelected ? "selected" : slot.status;

    html += `
            <button class="time-slot ${statusClass}" 
                    ${slot.status === "unavailable" ? "disabled" : ""}
                    onclick="selectTime('${slot.time}')">
                ${slot.time}
            </button>
        `;
  });

  container.innerHTML = html;
}

// --- AÇÕES DO USUÁRIO ---

function selectTreatmentFromCard(treatmentName) {
  state.treatment = treatmentName;
  state.step = 2; // Pula para a etapa do profissional
  renderTreatments();
  updateViews();
}

function selectTreatment(t) {
  state.treatment = t;
  renderTreatments();
  setTimeout(nextStep, 300);
}

function selectDoctor(d) {
  state.doctor = d;
  renderDoctors();
  setTimeout(nextStep, 300);
}

function selectDate(d) {
  state.date = d;
  state.time = null;
  renderDates();
  setTimeout(nextStep, 300);
}

function selectTime(t) {
  state.time = t;
  renderTimes();

  const msgEl = document.getElementById("temp-reserve-msg");
  msgEl.classList.remove("hidden");

  // --- LÓGICA DE RESERVA TEMPORÁRIA (5 MINUTOS) ---
  clearTimeout(reservationTimer); // Limpa o cronômetro anterior se houver

  // Inicia um novo cronômetro de 300.000 ms (5 minutos)
  reservationTimer = setTimeout(() => {
    alert(
      "O tempo de reserva temporária expirou. Por favor, selecione seu horário novamente.",
    );
    state.time = null;
    state.step = 4; // Volta o usuário para a tela de escolher o horário
    msgEl.classList.add("hidden");
    updateViews();
  }, 300000);

  setTimeout(nextStep, 500);
}

// --- NAVEGAÇÃO DE ETAPAS ---

function nextStep() {
  if (state.step < 6) {
    state.step++;
    updateViews();
  }
}

function prevStep() {
  if (state.step > 1) {
    state.step--;
    updateViews();
  }
}

function updateViews() {
  document
    .querySelectorAll(".step")
    .forEach((el) => el.classList.remove("active"));
  document.getElementById(`step-${state.step}`).classList.add("active");

  updateProgressBar();

  if (state.step === 4) {
    renderTimes();
  }
  if (state.step === 6) {
    buildSummary();
  }
}

function updateProgressBar() {
  const progressFill = document.getElementById("booking-progress");
  const percentage = (state.step / 6) * 100;
  progressFill.style.width = `${percentage}%`;
}

function buildSummary() {
  document.getElementById("sum-treatment").innerText = state.treatment;
  document.getElementById("sum-doctor").innerText = state.doctor;
  document.getElementById("sum-date").innerText = state.date;
  document.getElementById("sum-time").innerText = state.time;
  document.getElementById("sum-name").innerText = state.name;
}

// --- INTEGRAÇÃO WHATSAPP & FINALIZAÇÃO ---

function confirmBooking() {
  // 1. Cancela o cronômetro da reserva temporária, pois a pessoa confirmou
  clearTimeout(reservationTimer);

  // 2. Monta a mensagem e abre o WhatsApp
  const textMessage = `Olá! Gostaria de solicitar um agendamento na SorrisoViva Odontologia.\n\nNome: ${state.name}\nProcedimento: ${state.treatment}\nProfissional: ${state.doctor}\nData: ${state.date}\nHorário: ${state.time}\n\nAguardo a confirmação. 😊`;
  const encodedMessage = encodeURIComponent(textMessage);
  const whatsappUrl = `https://wa.me/${CLINIC_WHATSAPP}?text=${encodedMessage}`;
  window.open(whatsappUrl, "_blank");

  // 3. Bloqueia definitivamente o horário escolhido na nossa base de dados fictícia
  if (availableSlotsMock[state.date]) {
    const slotIndex = availableSlotsMock[state.date].findIndex(
      (s) => s.time === state.time,
    );
    if (slotIndex !== -1) {
      availableSlotsMock[state.date][slotIndex].status = "unavailable";
    }
  }

  // 4. Reinicia o sistema após 1 segundo para você ver o horário bloqueado caso tente de novo
  setTimeout(() => {
    resetApp();
  }, 1000);
}

// Função para zerar o agendamento e voltar ao início
function resetApp() {
  state = {
    step: 1,
    treatment: null,
    doctor: null,
    date: null,
    time: null,
    name: null,
    whatsapp: null,
  };
  document.getElementById("patient-form").reset();
  document.getElementById("temp-reserve-msg").classList.add("hidden");
  renderTreatments();
  renderDoctors();
  renderDates();
  updateViews();
}
