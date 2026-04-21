// ========== DATOS DE CURSOS ==========
const CURSOS_PESOS = {
  "ISW-01": { "Parcial 1": 30, "Talleres": 30, "Proyecto Final": 40 },
  "BD-02":  { "Parcial 1": 30, "Laboratorio": 30, "Proyecto Final": 40 },
  "PW-03":  { "Parcial 1": 25, "Talleres": 25, "Proyecto Final": 50 }
};

const MEDALLAS = ["🥇", "🥈", "🥉"];

function calcularPromedio(notas) {
  if (notas.length === 0) return null;
  let sumaTotal = 0;
  let pesosTotal = 0;

  notas.forEach(n => {
    const pesos = CURSOS_PESOS[n.cursoId];
    const peso = pesos ? (pesos[n.evaluacion] || 10) : 10;
    sumaTotal += parseFloat(n.nota) * peso;
    pesosTotal += peso;
  });

  return pesosTotal > 0 ? (sumaTotal / pesosTotal) : null;
}

function notaBadge(nota) {
  const n = parseFloat(nota);
  const clase = n >= 3.5 ? "nota-alta" : n >= 3.0 ? "nota-media" : "nota-baja";
  return `<span class="nota-badge ${clase}">${n.toFixed(2)}</span>`;
}

function renderRanking() {
  const notas = JSON.parse(localStorage.getItem("notas") || "[]");
  const tbody = document.querySelector("#rankingBody");
  const statsEl = document.querySelector("#rankingStats");

  // Agrupar notas por estudiante
  const mapa = {};
  notas.forEach(n => {
    if (!mapa[n.estudiante]) mapa[n.estudiante] = [];
    mapa[n.estudiante].push(n);
  });

  // Si no hay notas en localStorage, mostrar datos de ejemplo
  if (Object.keys(mapa).length === 0) {
    mapa["Nicolas Diaz"] = [
      { cursoId: "ISW-01", evaluacion: "Parcial 1", nota: 4.8 },
      { cursoId: "ISW-01", evaluacion: "Proyecto Final", nota: 4.8 }
    ];
    mapa["Brayan Parra"] = [
      { cursoId: "ISW-01", evaluacion: "Parcial 1", nota: 4.5 },
      { cursoId: "ISW-01", evaluacion: "Proyecto Final", nota: 4.5 }
    ];
    mapa["Edwar"] = [
      { cursoId: "ISW-01", evaluacion: "Parcial 1", nota: 4.3 },
      { cursoId: "ISW-01", evaluacion: "Proyecto Final", nota: 4.3 }
    ];
  }

  // Calcular promedios y ordenar
  const ranking = Object.entries(mapa)
    .map(([est, notas]) => ({ estudiante: est, promedio: calcularPromedio(notas), totalEval: notas.length }))
    .filter(e => e.promedio !== null)
    .sort((a, b) => b.promedio - a.promedio);

  // Renderizar stats
  if (statsEl && ranking.length > 0) {
    const mejor = ranking[0];
    const promGeneral = (ranking.reduce((s, e) => s + e.promedio, 0) / ranking.length).toFixed(2);
    const aprobados = ranking.filter(e => e.promedio >= 3.0).length;

    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-valor">${ranking.length}</div>
        <div class="stat-label">Estudiantes</div>
      </div>
      <div class="stat-card">
        <div class="stat-valor">${promGeneral}</div>
        <div class="stat-label">Promedio General</div>
      </div>
      <div class="stat-card">
        <div class="stat-valor" style="color:#16a34a">${aprobados}</div>
        <div class="stat-label">Aprobados</div>
      </div>
      <div class="stat-card">
        <div class="stat-valor" style="color:#b45309">${mejor.promedio.toFixed(2)}</div>
        <div class="stat-label">Mejor Nota</div>
      </div>
    `;
  }

  // Renderizar tabla
  if (!tbody) return;
  tbody.innerHTML = "";

  ranking.forEach((entry, i) => {
    const fila = document.createElement("tr");
    const claseRank = i === 0 ? "rank-gold" : i === 1 ? "rank-silver" : i === 2 ? "rank-bronze" : "";
    fila.className = claseRank;

    const medalla = i < 3 ? MEDALLAS[i] + " " : "";
    fila.innerHTML = `
      <td>${medalla}${i + 1}</td>
      <td style="font-weight:600">${entry.estudiante}</td>
      <td>${notaBadge(entry.promedio)}</td>
      <td>${entry.totalEval}</td>
    `;

    tbody.appendChild(fila);
  });

  if (ranking.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#94a3b8; font-style:italic;">No hay datos disponibles</td></tr>`;
  }
}

document.addEventListener("DOMContentLoaded", renderRanking);
