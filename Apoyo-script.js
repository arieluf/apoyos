function generarCampos() {
    const n = document.getElementById('numApoyos').value;
    let html = "<h3>Datos de Apoyos y Cargas</h3>";
    
    for (let i = 0; i < n; i++) {
        html += `
            <div class="input-group">
                <span><strong>Apoyo ${i+1}</strong></span>
                <input type="number" step="any" placeholder="Posición x (m)" id="pos_${i}">
                <input type="number" step="any" placeholder="Momento M (kN·m)" id="mom_${i}">
                <input type="number" step="any" placeholder="Carga Puntual (kN)" id="puntual_${i}">
                <input type="number" step="any" placeholder="Carga Dist. (kN/m)" id="dist_${i}">
            </div>`;
    }
    html += '<button onclick="procesarCalculo()">Calcular Reacciones</button>';
    document.getElementById('inputsContainer').innerHTML = html;
}

function procesarCalculo() {
    const n = document.getElementById('numApoyos').value;
    let datos = [];
    
    for (let i = 0; i < n; i++) {
        datos.push({
            x: parseFloat(document.getElementById(`pos_${i}`).value || 0),
            m: parseFloat(document.getElementById(`mom_${i}`).value || 0),
            p: parseFloat(document.getElementById(`puntual_${i}`).value || 0),
            w: parseFloat(document.getElementById(`dist_${i}`).value || 0)
        });
    }

    const reacciones = new Array(parseInt(n)).fill(0);

    for (let i = 0; i < n; i++) {
        // 1. Carga puntual directa en el apoyo
        reacciones[i] += datos[i].p;

        // 2. Efecto de momentos (Hiperestática)
        if (i < n - 1) {
            let L = datos[i+1].x - datos[i].x;
            reacciones[i] += (datos[i+1].m - datos[i].m) / L;
        }
        if (i > 0) {
            let L = datos[i].x - datos[i-1].x;
            reacciones[i] += (datos[i-1].m - datos[i].m) / L;
        }

        // 3. Efecto de Cargas Distribuidas (Isostática - mitad a cada apoyo del tramo)
        if (i < n - 1) {
            let L = datos[i+1].x - datos[i].x;
            reacciones[i] += (datos[i].w * L) / 2;
        }
        if (i > 0) {
            let L = datos[i].x - datos[i-1].x;
            reacciones[i] += (datos[i-1].w * L) / 2;
        }
    }

    mostrarResultados(reacciones, datos);
}

function mostrarResultados(reacciones, datos) {
    let tabla = "<table><tr><th>Apoyo</th><th>Posición (m)</th><th>Reacción Total (kN)</th></tr>";
    reacciones.forEach((r, i) => {
        tabla += `<tr><td>R${i+1}</td><td>${datos[i].x}</td><td><strong>${r.toFixed(2)}</strong></td></tr>`;
    });
    tabla += "</table>";
    document.getElementById("resultado").innerHTML = tabla;

    // Dibujar visualización
    const linea = document.getElementById("lineaViga");
    linea.innerHTML = "";
    const xMax = datos[datos.length - 1].x;

    datos.forEach((d, i) => {
        const pct = (d.x / xMax) * 100;
        linea.innerHTML += `<div class="apoyo-mark" style="left: ${pct}%"></div>`;
        linea.innerHTML += `<div class="etiqueta-r" style="left: ${pct}%">R${i+1}: ${reacciones[i].toFixed(1)}</div>`;
    });
}