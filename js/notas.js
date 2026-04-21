// ========== CONSTANTES ==========
const CURSOS_DATA = {
  "ISW-01": {
    nombre: "Ingeniería de Software",
    evaluaciones: ["Parcial 1", "Talleres", "Proyecto Final"],
    pesos: { "Parcial 1": 30, "Talleres": 30, "Proyecto Final": 40 }
  },
  "BD-02": {
    nombre: "Bases de Datos",
    evaluaciones: ["Parcial 1", "Laboratorio", "Proyecto Final"],
    pesos: { "Parcial 1": 30, "Laboratorio": 30, "Proyecto Final": 40 }
  },
  "PW-03": {
    nombre: "Programación Web",
    evaluaciones: ["Parcial 1", "Talleres", "Proyecto Final"],
    pesos: { "Parcial 1": 25, "Talleres": 25, "Proyecto Final": 50 }
  }
};

const ESTUDIANTES_DEFAULT = ["Brayan Parra", "Nicolas Diaz", "Edwar"];

// ========== STORAGE ==========
function getNotas() {
  return JSON.parse(localStorage.getItem("notas") || "[]");
}

function guardarNotas(notas) {
  localStorage.setItem("notas", JSON.stringify(notas));
}

function getEstudiantes() {
  return JSON.parse(localStorage.getItem("estudiantes") || JSON.stringify(ESTUDIANTES_DEFAULT));
}

// ========== NOTA BADGE ==========
function notaBadge(nota) {
  const n = parseFloat(nota);
  const clase = n >= 3.5 ? "nota-alta" : n >= 3.0 ? "nota-media" : "nota-baja";
  return `<span class="nota-badge ${clase}">${n.toFixed(1)}</span>`;
}

// ========== CALCULAR NOTA FINAL ==========
function calcularNotaFinal(notasEstudiante, cursoId) {
  const curso = CURSOS_DATA[cursoId];
  if (!curso) return null;

  let sumaNotas = 0;
  let sumaPesos = 0;

  notasEstudiante.forEach(n => {
    const peso = curso.pesos[n.evaluacion];
    if (peso) {
      sumaNotas += parseFloat(n.nota) * peso;
      sumaPesos += peso;
    }
  });

  if (sumaPesos === 0) return null;
  return (sumaNotas / sumaPesos).toFixed(2);
}

// ========== RENDER TABLA ==========
function render() {
  const contenedor = document.querySelector("#listaNotas");
  const contadorEl = document.querySelector("#contadorNotas");
  const notas = getNotas();

  if (contadorEl) contadorEl.textContent = notas.length;

  if (!contenedor) return;

  if (notas.length === 0) {
    contenedor.innerHTML = `<p style="color:#64748b; font-style:italic; margin-top:12px;">No hay notas registradas aún.</p>`;
    return;
  }

  const tabla = document.createElement("table");

  // Encabezado
  const thead = document.createElement("thead");
  thead.innerHTML = `
    <tr>
      <th>Estudiante</th>
      <th>Curso</th>
      <th>Evaluación</th>
      <th>Nota</th>
      <th>Acción</th>
    </tr>
  `;
  tabla.appendChild(thead);

  // Cuerpo
  const tbody = document.createElement("tbody");
  notas.forEach((registro, index) => {
    const fila = document.createElement("tr");
    const cursoNombre = CURSOS_DATA[registro.cursoId]?.nombre || registro.cursoId || "—";
    fila.innerHTML = `
      <td>${registro.estudiante}</td>
      <td>${cursoNombre}</td>
      <td>${registro.evaluacion}</td>
      <td>${notaBadge(registro.nota)}</td>
      <td>
        <button onclick="eliminarNota(${index})" 
          style="background:#fee2e2; color:#991b1b; padding:5px 10px; font-size:12px; border-radius:6px;">
          Eliminar
        </button>
      </td>
    `;
    tbody.appendChild(fila);
  });

  tabla.appendChild(tbody);
  contenedor.innerHTML = "";
  contenedor.appendChild(tabla);

  // Mostrar resumen de notas finales por estudiante
  renderResumen(notas);
}

// ========== RESUMEN NOTAS FINALES ==========
function renderResumen(notas) {
  const resumenEl = document.querySelector("#resumenNotas");
  if (!resumenEl) return;

  const cursoId = document.querySelector("#curso")?.value || "ISW-01";
  const estudiantes = getEstudiantes();

  resumenEl.innerHTML = "";

  const grid = document.createElement("div");
  grid.className = "stats-grid";

  estudiantes.forEach(est => {
    const notasEst = notas.filter(n => n.estudiante === est && n.cursoId === cursoId);
    const notaFinal = calcularNotaFinal(notasEst, cursoId);

    const card = document.createElement("div");
    card.className = "stat-card";

    if (notaFinal !== null) {
      const aprobado = parseFloat(notaFinal) >= 3.0;
      card.innerHTML = `
        <div class="stat-valor" style="color:${aprobado ? '#16a34a' : '#dc2626'}">${notaFinal}</div>
        <div class="stat-label">${est}</div>
        <span class="estado ${aprobado ? 'aprobado' : 'reprobado'}" style="display:inline-block;margin-top:6px;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:700;">
          ${aprobado ? 'Aprobado' : 'Reprobado'}
        </span>
      `;
    } else {
      card.innerHTML = `
        <div class="stat-valor" style="color:#94a3b8">—</div>
        <div class="stat-label">${est}</div>
        <span style="font-size:11px; color:#94a3b8;">Sin notas</span>
      `;
    }

    grid.appendChild(card);
  });

  resumenEl.appendChild(grid);
}

// ========== ELIMINAR NOTA ==========
function eliminarNota(index) {
  const notas = getNotas();
  notas.splice(index, 1);
  guardarNotas(notas);
  render();
}

// ========== LLENAR EVALUACIONES AL CAMBIAR CURSO ==========
function actualizarEvaluaciones() {
  const cursoId = document.querySelector("#curso")?.value;
  const selectEval = document.querySelector("#evaluacion");
  if (!selectEval || !cursoId) return;

  const curso = CURSOS_DATA[cursoId];
  selectEval.innerHTML = '<option value="">Seleccione</option>';

  if (curso) {
    curso.evaluaciones.forEach(ev => {
      const opt = document.createElement("option");
      opt.value = ev;
      opt.textContent = ev;
      selectEval.appendChild(opt);
    });
  }
}

// ========== MOSTRAR ALERTA ==========
function mostrarAlerta(tipo, mensaje) {
  const alerta = document.querySelector("#alerta");
  if (!alerta) return;
  alerta.className = `alert alert-${tipo}`;
  alerta.textContent = mensaje;
  alerta.style.display = "block";
  setTimeout(() => { alerta.style.display = "none"; }, 3500);
}

// ========== INICIALIZACIÓN ==========
document.addEventListener("DOMContentLoaded", () => {
  // Llenar select de estudiantes dinámicamente
  const selectEst = document.querySelector("#estudiante");
  if (selectEst) {
    const estudiantes = getEstudiantes();
    estudiantes.forEach(est => {
      const opt = document.createElement("option");
      opt.value = est;
      opt.textContent = est;
      selectEst.appendChild(opt);
    });
  }

  // Llenar evaluaciones del primer curso por defecto
  actualizarEvaluaciones();

  // Escuchar cambio de curso
  const selectCurso = document.querySelector("#curso");
  if (selectCurso) {
    selectCurso.addEventListener("change", () => {
      actualizarEvaluaciones();
      render();
    });
  }

  // Submit del formulario
  const formulario = document.querySelector("#formularioNotas");
  if (formulario) {
    formulario.addEventListener("submit", function(e) {
      e.preventDefault();

      const estudiante = document.querySelector("#estudiante").value;
      const cursoId = document.querySelector("#curso").value;
      const evaluacion = document.querySelector("#evaluacion").value;
      const nota = parseFloat(document.querySelector("#nota").value);

      // Validación de rango
      if (nota < 0 || nota > 5) {
        mostrarAlerta("error", "La nota debe estar entre 0.0 y 5.0");
        return;
      }

      // Validar que no exista ya esa nota
      const notas = getNotas();
      const duplicado = notas.find(
        n => n.estudiante === estudiante && n.cursoId === cursoId && n.evaluacion === evaluacion
      );

      if (duplicado) {
        mostrarAlerta("error", `${estudiante} ya tiene nota en ${evaluacion}. Elimínala primero para actualizarla.`);
        return;
      }

      // Guardar
      notas.push({ estudiante, cursoId, evaluacion, nota });
      guardarNotas(notas);
      formulario.reset();
      actualizarEvaluaciones();
      mostrarAlerta("success", `Nota de ${nota.toFixed(1)} guardada para ${estudiante} en ${evaluacion}`);
      render();
    });
  }

  render();
});
