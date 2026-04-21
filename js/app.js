// ========== DATOS INICIALES ==========
const CURSOS = [
  {
    id: "ISW-01",
    nombre: "Ingeniería de Software",
    evaluaciones: [
      { nombre: "Parcial 1", peso: 30 },
      { nombre: "Talleres", peso: 30 },
      { nombre: "Proyecto Final", peso: 40 }
    ]
  },
  {
    id: "BD-02",
    nombre: "Bases de Datos",
    evaluaciones: [
      { nombre: "Parcial 1", peso: 30 },
      { nombre: "Laboratorio", peso: 30 },
      { nombre: "Proyecto Final", peso: 40 }
    ]
  },
  {
    id: "PW-03",
    nombre: "Programación Web",
    evaluaciones: [
      { nombre: "Parcial 1", peso: 25 },
      { nombre: "Talleres", peso: 25 },
      { nombre: "Proyecto Final", peso: 50 }
    ]
  }
];

// ========== UTILIDADES ==========
function getNotas() {
  return JSON.parse(localStorage.getItem("notas") || "[]");
}

function getEstudiantes() {
  const porDefecto = ["Brayan Parra", "Nicolas Diaz", "Edwar"];
  return JSON.parse(localStorage.getItem("estudiantes") || JSON.stringify(porDefecto));
}

// ========== INICIALIZACIÓN ==========
document.addEventListener("DOMContentLoaded", () => {
  // Marcar enlace activo en sidebar
  const links = document.querySelectorAll(".sidebar a");
  links.forEach(link => {
    if (link.getAttribute("href") === location.pathname.split("/").pop()) {
      link.classList.add("active");
    }
  });

  // Renderizar tarjetas de cursos si estamos en index
  const cardContainer = document.querySelector(".card-container");
  if (cardContainer) renderCursos(cardContainer);
});

// ========== RENDERIZAR CURSOS ==========
function renderCursos(container) {
  container.innerHTML = "";
  const notas = getNotas();

  CURSOS.forEach((curso, i) => {
    const notasCurso = notas.filter(n => n.cursoId === curso.id);
    const totalRegistradas = notasCurso.length;

    const card = document.createElement("div");
    card.className = "card" + (i === 0 ? " card--highlight" : "");

    card.innerHTML = `
      <span class="badge-curso">${curso.id}</span>
      <h3>${curso.nombre}</h3>
      <p class="codigo">${curso.evaluaciones.length} evaluaciones · ${totalRegistradas} notas registradas</p>
      <div class="btn-group">
        <a href="curso.html?id=${curso.id}" class="btn btn-primary">Ver Evaluaciones</a>
        <a href="estudiante.html?id=${curso.id}" class="btn btn-secondary">Mis Notas</a>
      </div>
    `;

    container.appendChild(card);
  });

  // Tarjeta de Desarrollo de Software (extra)
  const extra = document.createElement("div");
  extra.className = "card";
  extra.innerHTML = `
    <span class="badge-curso">DS-04</span>
    <h3>Desarrollo de Software</h3>
    <p class="codigo">Próximamente disponible</p>
    <div class="btn-group">
      <button disabled style="opacity:0.5; cursor:not-allowed;">Ver Evaluaciones</button>
    </div>
  `;
  container.appendChild(extra);
}
