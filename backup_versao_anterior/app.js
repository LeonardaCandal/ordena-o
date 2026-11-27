/**
 * Análise de Desempenho de Algoritmos de Ordenação
 * Faculdade Multivix - Disciplina de Estrutura de Dados I
 * Dados consolidados a partir dos testes empíricos do grupo.
 */

// Conjunto de dados oficial registrado nos testes empíricos
const DATASET = {
  aleatorio: {
    title: "Vetor Aleatório (Cenário Médio)",
    badge: "Média de até 1.000 repetições",
    sizes: [100, 1000, 10000, 100000, 1000000],
    reps: [1000, 100, 10, 3, 1],
    selection: [0.013, 0.470, 37.8, 3845.333, 473322],
    insertion: [0.005, 0.310, 23.8, 2542.000, 452656],
    bubble:    [0.020, 0.980, 89.1, 17511.667, 3548343],
    displayValues: {
      selection: ["0,013", "0,470", "37,8", "3.845,333", "473.322"],
      insertion: ["0,005", "0,310", "23,8", "2.542,000", "452.656"],
      bubble:    ["0,020", "0,980", "89,1", "17.511,667", "3.548.343"]
    }
  },
  crescente: {
    title: "Vetor Já Ordenado (Melhor Caso)",
    badge: "Teste de eficiência com parada antecipada",
    sizes: [100, 1000, 10000, 100000, 1000000],
    reps: [1000, 100, 10, 3, 1],
    // Para efeito de plotagem em escala log, valores ≈ 0 são mapeados como 0.0001 ms
    selection: [0.010, 0.450, 37.2, 3809.667, 440157],
    insertion: [0.0001, 0.0001, 0.0001, 0.333, 2],
    bubble:    [0.0001, 0.0001, 0.0001, 0.0001, 1],
    displayValues: {
      selection: ["0,010", "0,450", "37,2", "3.809,667", "440.157"],
      insertion: ["≈ 0", "≈ 0", "≈ 0", "0,333", "2,0"],
      bubble:    ["≈ 0", "≈ 0", "≈ 0", "≈ 0", "1,0"]
    }
  },
  decrescente: {
    title: "Vetor Decrescente (Pior Caso)",
    badge: "Máximo de trocas e deslocamentos",
    sizes: [100, 1000, 10000, 100000, 1000000],
    reps: [1000, 100, 10, 3, 1],
    selection: [0.007, 0.560, 42.2, 4095.667, 459581],
    insertion: [0.008, 0.450, 46.5, 5199.000, 2899715],
    bubble:    [0.015, 1.050, 97.7, 10274.667, 3728332],
    displayValues: {
      selection: ["0,007", "0,560", "42,2", "4.095,667", "459.581"],
      insertion: ["0,008", "0,450", "46,5", "5.199,000", "2.899.715"],
      bubble:    ["0,015", "1,050", "97,7", "10.274,667", "3.728.332"]
    }
  }
};

// Logs Exatos dos Testes no Terminal C (registrados no PDF oficial)
const TERMINAL_LOGS = {
  aleatorio: {
    100: "selection sort 0.013 ms\ninsertion sort 0.005 ms\nbubble sort 0.020 ms",
    1000: "selection sort 0.470 ms\ninsertion sort 0.310 ms\nbubble sort 0.980 ms",
    10000: "selection sort 37.800 ms\ninsertion sort 23.800 ms\nbubble sort 89.100 ms",
    100000: "selection sort 3845.333 ms\ninsertion sort 2542.000 ms\nbubble sort 17511.667 ms",
    1000000: "selection sort 473322.000 ms\ninsertion sort 452656.000 ms\nbubble sort 3548343.000 ms"
  },
  crescente: {
    100: "selection sort 0.010 ms\ninsertion sort 0.000 ms\nbubble sort 0.000 ms",
    1000: "selection sort 0.450 ms\ninsertion sort 0.000 ms\nbubble sort 0.000 ms",
    10000: "selection sort 37.200 ms\ninsertion sort 0.000 ms\nbubble sort 0.000 ms",
    100000: "selection sort 3809.667 ms\ninsertion sort 0.333 ms\nbubble sort 0.000 ms",
    1000000: "selection sort 440157.000 ms\ninsertion sort 2.000 ms\nbubble sort 1.000 ms"
  },
  decrescente: {
    100: "selection sort 0.007 ms\ninsertion sort 0.008 ms\nbubble sort 0.015 ms",
    1000: "selection sort 0.560 ms\ninsertion sort 0.450 ms\nbubble sort 1.050 ms",
    10000: "selection sort 42.200 ms\ninsertion sort 46.500 ms\nbubble sort 97.700 ms",
    100000: "selection sort 4095.667 ms\ninsertion sort 5199.000 ms\nbubble sort 10274.667 ms",
    1000000: "selection sort 459581.000 ms\ninsertion sort 2899715.000 ms\nbubble sort 3728332.000 ms"
  }
};

// Estado da Aplicação
let currentScenario = 'aleatorio';
let currentScale = 'logarithmic';
let currentSize = 100000;
let chartInstance = null;

// Helpers de Formatação
function formatHumanDuration(ms) {
  if (ms < 1) return "< 1 ms";
  if (ms < 1000) return `${ms.toFixed(1).replace('.', ',')} ms`;
  const sec = ms / 1000;
  if (sec < 60) return `~${sec.toFixed(2).replace('.', ',')} s`;
  const min = sec / 60;
  return `~${min.toFixed(1).replace('.', ',')} min`;
}

function formatNumber(num) {
  return num.toLocaleString('pt-BR');
}

// Inicialização do Gráfico (Chart.js com Fallback SVG Nativo para Offline)
function initChart() {
  const canvas = document.getElementById('performanceChart');
  if (!canvas) return;

  if (typeof Chart === 'undefined') {
    renderSvgFallbackChart();
    return;
  }

  const labels = ['100', '1.000', '10.000', '100.000', '1.000.000'];
  const scenarioData = DATASET[currentScenario];
  const ctx = canvas.getContext('2d');

  chartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Selection Sort',
          data: scenarioData.selection,
          borderColor: '#2563EB',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          borderWidth: 2.5,
          pointBackgroundColor: '#2563EB',
          pointRadius: 4.5,
          pointHoverRadius: 6.5,
          tension: 0.15
        },
        {
          label: 'Insertion Sort',
          data: scenarioData.insertion,
          borderColor: '#059669',
          backgroundColor: 'rgba(5, 150, 105, 0.1)',
          borderWidth: 2.5,
          pointBackgroundColor: '#059669',
          pointRadius: 4.5,
          pointHoverRadius: 6.5,
          tension: 0.15
        },
        {
          label: 'Bubble Sort',
          data: scenarioData.bubble,
          borderColor: '#DC2626',
          backgroundColor: 'rgba(220, 38, 38, 0.1)',
          borderWidth: 2.5,
          pointBackgroundColor: '#DC2626',
          pointRadius: 4.5,
          pointHoverRadius: 6.5,
          tension: 0.15
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false
      },
      plugins: {
        legend: {
          display: false // Usamos a legenda customizada com design clean
        },
        tooltip: {
          backgroundColor: '#18181B',
          titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: '600' },
          bodyFont: { family: 'JetBrains Mono', size: 12 },
          padding: 12,
          cornerRadius: 8,
          callbacks: {
            title: (items) => `Tamanho do Vetor: N = ${items[0].label}`,
            label: function(context) {
              const algo = context.dataset.label;
              const idx = context.dataIndex;
              const rawMs = scenarioData[algo.toLowerCase().split(' ')[0]][idx];
              const displayVal = scenarioData.displayValues[algo.toLowerCase().split(' ')[0]][idx];
              const hum = formatHumanDuration(rawMs);
              return ` ${algo}: ${displayVal} ms (${hum})`;
            }
          }
        }
      },
      scales: {
        x: {
          grid: { color: '#EAEAE6', drawBorder: false },
          title: {
            display: true,
            text: 'Tamanho do Vetor (N elementos)',
            color: '#71717A',
            font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' }
          },
          ticks: {
            color: '#52525B',
            font: { family: 'JetBrains Mono', size: 11 }
          }
        },
        y: {
          type: currentScale,
          grid: { color: '#EAEAE6', drawBorder: false },
          title: {
            display: true,
            text: currentScale === 'logarithmic' ? 'Tempo de Execução em ms (Escala Logarítmica)' : 'Tempo de Execução em ms (Escala Linear)',
            color: '#71717A',
            font: { family: 'Plus Jakarta Sans', size: 12, weight: '600' }
          },
          ticks: {
            color: '#52525B',
            font: { family: 'JetBrains Mono', size: 11 },
            callback: function(value) {
              if (value === 0.0001) return "≈0";
              if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
              if (value >= 1000) return `${(value / 1000).toFixed(0)}k`;
              return value;
            }
          }
        }
      }
    }
  });
}

// Atualizar Dados do Gráfico
function updateChart() {
  if (typeof Chart === 'undefined') {
    renderSvgFallbackChart();
    return;
  }
  if (!chartInstance) {
    initChart();
    return;
  }
  const scenarioData = DATASET[currentScenario];
  chartInstance.data.datasets[0].data = scenarioData.selection;
  chartInstance.data.datasets[1].data = scenarioData.insertion;
  chartInstance.data.datasets[2].data = scenarioData.bubble;
  
  chartInstance.options.scales.y.type = currentScale;
  chartInstance.options.scales.y.title.text = currentScale === 'logarithmic'
    ? 'Tempo de Execução em ms (Escala Logarítmica)'
    : 'Tempo de Execução em ms (Escala Linear)';

  chartInstance.update();
}

// Renderizador Fallback em SVG Nativo (para modo offline)
function renderSvgFallbackChart() {
  const wrapper = document.querySelector('.chart-wrapper');
  if (!wrapper) return;

  const canvas = document.getElementById('performanceChart');
  if (canvas) canvas.style.display = 'none';

  let svg = document.getElementById('nativeSvgChart');
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('id', 'nativeSvgChart');
    svg.setAttribute('viewBox', '0 0 820 340');
    svg.setAttribute('style', 'width:100%; height:100%; overflow:visible;');
    wrapper.appendChild(svg);
  }

  const scenarioData = DATASET[currentScenario];
  const padLeft = 80, padRight = 30, padTop = 30, padBottom = 45;
  const innerW = 820 - padLeft - padRight;
  const innerH = 340 - padTop - padBottom;

  const xPoints = [0, 1, 2, 3, 4].map(i => padLeft + (i / 4) * innerW);
  const labels = ['100', '1.000', '10.000', '100.000', '1.000.000'];

  const maxVal = Math.max(...scenarioData.selection, ...scenarioData.insertion, ...scenarioData.bubble);

  function mapY(val) {
    if (currentScale === 'logarithmic') {
      const logMin = -4; // log10(0.0001)
      const logMax = Math.log10(Math.max(10, maxVal));
      const logV = Math.log10(Math.max(0.0001, val));
      const ratio = (logV - logMin) / (logMax - logMin);
      return padTop + innerH - (ratio * innerH);
    } else {
      const ratio = Math.max(0, val) / maxVal;
      return padTop + innerH - (ratio * innerH);
    }
  }

  const series = [
    { name: 'Selection Sort', data: scenarioData.selection, color: '#2563EB' },
    { name: 'Insertion Sort', data: scenarioData.insertion, color: '#059669' },
    { name: 'Bubble Sort',    data: scenarioData.bubble,    color: '#DC2626' }
  ];

  let svgContent = `
    <!-- Grid Lines -->
    <line x1="${padLeft}" y1="${padTop + innerH}" x2="${padLeft + innerW}" y2="${padTop + innerH}" stroke="#D4D3CD" stroke-width="1"/>
    <line x1="${padLeft}" y1="${padTop}" x2="${padLeft}" y2="${padTop + innerH}" stroke="#D4D3CD" stroke-width="1"/>
  `;

  // X Axis Ticks & Labels
  labels.forEach((lbl, i) => {
    const x = xPoints[i];
    svgContent += `
      <line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + innerH}" stroke="#E7E6E1" stroke-dasharray="3,3" stroke-width="1"/>
      <text x="${x}" y="${padTop + innerH + 20}" fill="#71717A" font-size="11" font-family="'JetBrains Mono', monospace" text-anchor="middle">${lbl}</text>
    `;
  });

  // Series Paths
  series.forEach(s => {
    let d = '';
    s.data.forEach((val, i) => {
      const x = xPoints[i];
      const y = mapY(val);
      d += (i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`);
    });
    svgContent += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round"/>`;

    // Points
    s.data.forEach((val, i) => {
      const x = xPoints[i];
      const y = mapY(val);
      const disp = scenarioData.displayValues[s.name.toLowerCase().split(' ')[0]][i];
      svgContent += `
        <circle cx="${x}" cy="${y}" r="4" fill="${s.color}">
          <title>${s.name} (N = ${labels[i]}): ${disp} ms</title>
        </circle>
      `;
    });
  });

  svg.innerHTML = svgContent;
}


// Renderizar Tabela de Dados
function renderTable() {
  const tbody = document.getElementById('tableBody');
  if (!tbody) return;

  const scenarioData = DATASET[currentScenario];
  let html = '';

  scenarioData.sizes.forEach((size, idx) => {
    const selMs = scenarioData.selection[idx];
    const insMs = scenarioData.insertion[idx];
    const bubMs = scenarioData.bubble[idx];

    const selStr = scenarioData.displayValues.selection[idx];
    const insStr = scenarioData.displayValues.insertion[idx];
    const bubStr = scenarioData.displayValues.bubble[idx];

    const reps = scenarioData.reps[idx];

    // Descobrir qual foi o mais rápido
    let fastestAlgo = 'Insertion Sort';
    let minTime = insMs;
    if (selMs < minTime) { minTime = selMs; fastestAlgo = 'Selection Sort'; }
    if (bubMs < minTime) { minTime = bubMs; fastestAlgo = 'Bubble Sort'; }

    // Casos empíricos específicos
    if (currentScenario === 'crescente') {
      if (size <= 100000) fastestAlgo = 'Bubble / Insertion (≈ 0 ms)';
      else fastestAlgo = 'Bubble Sort (1 ms)';
    }

    const isSelBest = (fastestAlgo.includes('Selection'));
    const isInsBest = (fastestAlgo.includes('Insertion'));
    const isBubBest = (fastestAlgo.includes('Bubble'));

    html += `
      <tr>
        <td class="text-left"><strong>${formatNumber(size)}</strong></td>
        <td class="text-center"><span class="badge" style="background:#F4F4F2; color:#555;">${reps} rep${reps > 1 ? 's' : ''}</span></td>
        <td class="text-right ${isSelBest ? 'val-best' : ''}">
          <code>${selStr} ms</code>
          <span class="time-hum">${formatHumanDuration(selMs)}</span>
        </td>
        <td class="text-right ${isInsBest ? 'val-best' : ''}">
          <code>${insStr} ms</code>
          <span class="time-hum">${insMs <= 0.001 ? '< 1 ms' : formatHumanDuration(insMs)}</span>
        </td>
        <td class="text-right ${isBubBest ? 'val-best' : ''}">
          <code>${bubStr} ms</code>
          <span class="time-hum">${bubMs <= 0.001 ? '< 1 ms' : formatHumanDuration(bubMs)}</span>
        </td>
        <td class="text-center">
          <span class="badge-winner">${fastestAlgo}</span>
        </td>
      </tr>
    `;
  });

  tbody.innerHTML = html;
}

// Renderizar Comparador Direto por Tamanho (Inspector)
function renderSizeInspector() {
  const container = document.getElementById('comparisonBarsContainer');
  const insightBox = document.getElementById('sizeInsightBox');
  if (!container || !insightBox) return;

  const scenarioData = DATASET[currentScenario];
  const sizeIdx = scenarioData.sizes.indexOf(currentSize);
  if (sizeIdx === -1) return;

  const selMs = scenarioData.selection[sizeIdx];
  const insMs = scenarioData.insertion[sizeIdx];
  const bubMs = scenarioData.bubble[sizeIdx];

  const maxMs = Math.max(selMs, insMs, bubMs);

  const selPct = Math.max(3, (selMs / maxMs) * 100);
  const insPct = Math.max(3, (insMs / maxMs) * 100);
  const bubPct = Math.max(3, (bubMs / maxMs) * 100);

  const selDisp = scenarioData.displayValues.selection[sizeIdx];
  const insDisp = scenarioData.displayValues.insertion[sizeIdx];
  const bubDisp = scenarioData.displayValues.bubble[sizeIdx];

  container.innerHTML = `
    <!-- Insertion Sort -->
    <div class="bar-row">
      <div class="bar-algo-info">
        <span class="bar-algo-name">Insertion Sort</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill fill-insertion" style="width: ${insPct}%;"></div>
      </div>
      <div class="bar-time-display">
        <span>${insDisp} ms</span>
        <small>${insMs <= 0.001 ? 'Instantâneo' : formatHumanDuration(insMs)}</small>
      </div>
    </div>

    <!-- Selection Sort -->
    <div class="bar-row">
      <div class="bar-algo-info">
        <span class="bar-algo-name">Selection Sort</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill fill-selection" style="width: ${selPct}%;"></div>
      </div>
      <div class="bar-time-display">
        <span>${selDisp} ms</span>
        <small>${formatHumanDuration(selMs)}</small>
      </div>
    </div>

    <!-- Bubble Sort -->
    <div class="bar-row">
      <div class="bar-algo-info">
        <span class="bar-algo-name">Bubble Sort</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill fill-bubble" style="width: ${bubPct}%;"></div>
      </div>
      <div class="bar-time-display">
        <span>${bubDisp} ms</span>
        <small>${bubMs <= 0.001 ? 'Instantâneo' : formatHumanDuration(bubMs)}</small>
      </div>
    </div>
  `;

  // Análise Matemática Dinâmica
  let insightText = '';
  if (currentScenario === 'aleatorio') {
    if (currentSize === 1000000) {
      insightText = `Em <strong>N = 1.000.000</strong>, o <strong>Insertion Sort</strong> (${formatHumanDuration(insMs)}) e o <strong>Selection Sort</strong> (${formatHumanDuration(selMs)}) mantiveram tempos próximos, enquanto o <strong>Bubble Sort</strong> levou <strong>${formatHumanDuration(bubMs)} (~1 hora)</strong>, sendo ~7,8x mais lento.`;
    } else if (currentSize === 100000) {
      insightText = `Em <strong>N = 100.000</strong>, o <strong>Insertion Sort</strong> (${insDisp} ms) foi <strong>1,5x mais veloz</strong> que o Selection e <strong>6,9x mais veloz</strong> que o Bubble Sort.`;
    } else {
      const speedup = (bubMs / insMs).toFixed(1).replace('.', ',');
      insightText = `Para <strong>N = ${formatNumber(currentSize)}</strong>, o <strong>Insertion Sort</strong> é o mais eficiente da rodada, superando o Bubble Sort por um fator de <strong>${speedup}x</strong>.`;
    }
  } else if (currentScenario === 'crescente') {
    insightText = `Com o vetor já ordenado (melhor caso), o <strong>Insertion Sort</strong> e o <strong>Bubble Sort (com parada antecipada)</strong> comportam-se como <strong>O(N)</strong> executando de forma instantânea. O <strong>Selection Sort</strong>, porém, continua em <strong>O(N²)</strong> gastando ${formatHumanDuration(selMs)}.`;
  } else {
    // decrescente
    if (currentSize === 1000000) {
      insightText = `No pior caso com <strong>N = 1.000.000</strong>, o <strong>Selection Sort</strong> foi o mais rápido (${formatHumanDuration(selMs)}) por realizar apenas N-1 trocas físicas, enquanto o Insertion e Bubble realizaram milhões de trocas/deslocamentos (ambos levando mais de 45 minutos).`;
    } else {
      insightText = `No pior caso (vetor invertido), cada inserção exige percorrer todos os itens anteriores. O <strong>Selection Sort</strong> mantém número fixo de comparações e pouquíssimas trocas, superando os demais em grandes volumes.`;
    }
  }

  insightBox.innerHTML = `
    <svg class="insight-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
    <div>${insightText}</div>
  `;
}

// Renderizar Visualizador de Testes do Terminal (Ambiente C)
function renderTestViewer() {
  const terminalOutput = document.getElementById('terminalOutput');
  if (!terminalOutput) return;

  const typeMap = { aleatorio: 1, crescente: 2, decrescente: 3 };
  const repsMap = { 100: 1000, 1000: 100, 10000: 10, 100000: 3, 1000000: 1 };
  const typeNum = typeMap[currentScenario];
  const reps = repsMap[currentSize];
  const body = TERMINAL_LOGS[currentScenario][currentSize];

  terminalOutput.textContent = `Comparacao de algoritmos de ordenacao
1 - Teste unico (escolher tipo e tamanho)
0 - Sair
Opcao: 1
Tipo do vetor (1-aleatorio, 2-crescente, 3-decrescente): ${typeNum}
Tamanho (100, 1000, 10000, 100000, 1000000): ${currentSize}
Numero de repeticoes (para media): ${reps}

Vetor ${currentScenario}, N = ${currentSize}, media de ${reps} execucao(oes):
${body}`;

  // Atualizar cartões de métricas do teste
  const scenarioData = DATASET[currentScenario];
  const sizeIdx = scenarioData.sizes.indexOf(currentSize);
  if (sizeIdx === -1) return;

  const selMs = scenarioData.selection[sizeIdx];
  const insMs = scenarioData.insertion[sizeIdx];
  const bubMs = scenarioData.bubble[sizeIdx];

  const selDisp = scenarioData.displayValues.selection[sizeIdx];
  const insDisp = scenarioData.displayValues.insertion[sizeIdx];
  const bubDisp = scenarioData.displayValues.bubble[sizeIdx];

  const cardSel = document.getElementById('cardSelection');
  const cardIns = document.getElementById('cardInsertion');
  const cardBub = document.getElementById('cardBubble');

  const cardSelTime = document.getElementById('cardSelTime');
  const cardInsTime = document.getElementById('cardInsTime');
  const cardBubTime = document.getElementById('cardBubTime');

  const cardSelHum = document.getElementById('cardSelHum');
  const cardInsHum = document.getElementById('cardInsHum');
  const cardBubHum = document.getElementById('cardBubHum');

  if (cardSelTime) cardSelTime.textContent = `${selDisp} ms`;
  if (cardInsTime) cardInsTime.textContent = `${insDisp} ms`;
  if (cardBubTime) cardBubTime.textContent = `${bubDisp} ms`;

  if (cardSelHum) cardSelHum.innerHTML = formatHumanDuration(selMs);
  if (cardInsHum) cardInsHum.innerHTML = (insMs <= 0.001 ? '< 1 ms' : formatHumanDuration(insMs));
  if (cardBubHum) cardBubHum.innerHTML = (bubMs <= 0.001 ? '< 1 ms' : formatHumanDuration(bubMs));

  // Determinar vencedor para o badge visual
  [cardSel, cardIns, cardBub].forEach(c => c && c.classList.remove('best'));
  if (currentScenario === 'crescente') {
    if (currentSize <= 100000) {
      if (cardIns) cardIns.classList.add('best');
      if (cardBub) cardBub.classList.add('best');
    } else {
      if (cardBub) cardBub.classList.add('best');
    }
  } else {
    let minT = insMs;
    let fastest = 'insertion';
    if (selMs < minT) { minT = selMs; fastest = 'selection'; }
    if (bubMs < minT) { minT = bubMs; fastest = 'bubble'; }

    if (fastest === 'selection' && cardSel) cardSel.classList.add('best');
    if (fastest === 'insertion' && cardIns) cardIns.classList.add('best');
    if (fastest === 'bubble' && cardBub) cardBub.classList.add('best');
  }

  // Atualizar texto analítico do resumo do teste
  const repsLabel = document.getElementById('summaryRepsLabel');
  const summaryText = document.getElementById('testSummaryText');
  if (repsLabel) repsLabel.textContent = `Média de ${reps} execuç${reps > 1 ? 'ões' : 'ão'}`;

  if (summaryText) {
    if (currentScenario === 'aleatorio') {
      if (currentSize === 1000000) {
        summaryText.innerHTML = `Com <strong>N = 1.000.000 aleatório</strong>, o <strong>Insertion Sort</strong> (${formatHumanDuration(insMs)}) e o <strong>Selection Sort</strong> (${formatHumanDuration(selMs)}) mantiveram tempos semelhantes (~7,5 a 7,9 min), enquanto o <strong>Bubble Sort</strong> levou quase 1 hora (${formatHumanDuration(bubMs)}).`;
      } else if (currentSize === 100000) {
        summaryText.innerHTML = `Para <strong>N = 100.000 aleatório</strong>, o <strong>Insertion Sort</strong> foi o mais rápido (${insDisp} ms), superando o Bubble Sort por um fator de <strong>6,9x</strong>.`;
      } else {
        const ratio = (bubMs / insMs).toFixed(1).replace('.', ',');
        summaryText.innerHTML = `Para <strong>N = ${formatNumber(currentSize)} aleatório</strong>, o <strong>Insertion Sort</strong> liderou com ${insDisp} ms, sendo ${ratio}x mais rápido que o Bubble Sort.`;
      }
    } else if (currentScenario === 'crescente') {
      summaryText.innerHTML = `No vetor ordenado (melhor caso), o <strong>Bubble Sort</strong> e o <strong>Insertion Sort</strong> operam em <strong>O(N)</strong> (tempo ≈ 0 ms pela parada antecipada), enquanto o <strong>Selection Sort</strong> cumpre todas as comparações <strong>O(N²)</strong> (${formatHumanDuration(selMs)}).`;
    } else {
      if (currentSize === 1000000) {
        summaryText.innerHTML = `No pior caso em larga escala (N = 1M), o <strong>Selection Sort</strong> (${formatHumanDuration(selMs)}) superou os outros dois, pois executa no máximo N-1 trocas físicas, enquanto Insertion e Bubble realizam milhões de trocas/deslocamentos.`;
      } else {
        summaryText.innerHTML = `No vetor invertido (pior caso), as sucessivas inversões encarecem o Bubble e o Insertion. O Selection Sort mantém estabilidade no volume de operações de troca.`;
      }
    }
  }
}

// Configuração dos Eventos da Interface
function setupEventListeners() {
  // Sincronizador de Cenário (Topo - Seção de Testes)
  const testTabButtons = document.querySelectorAll('.test-tab-btn');
  const dashboardTabButtons = document.querySelectorAll('.tab-btn');

  function setScenario(scen) {
    currentScenario = scen;

    testTabButtons.forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-scenario') === scen);
    });
    dashboardTabButtons.forEach(b => {
      const isActive = b.getAttribute('data-scenario') === scen;
      b.classList.toggle('active', isActive);
      b.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    const titleElem = document.getElementById('currentScenarioTitle');
    const badgeElem = document.getElementById('currentScenarioBadge');
    if (titleElem) titleElem.textContent = `${DATASET[currentScenario].title} — Tamanho × Tempo`;
    if (badgeElem) badgeElem.textContent = DATASET[currentScenario].badge;

    renderTestViewer();
    updateChart();
    renderTable();
    renderSizeInspector();
  }

  testTabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      setScenario(e.currentTarget.getAttribute('data-scenario'));
    });
  });

  dashboardTabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      setScenario(e.currentTarget.getAttribute('data-scenario'));
    });
  });

  // Sincronizador de Tamanho N
  const testSizeButtons = document.querySelectorAll('.test-size-btn');
  const dashboardSizePills = document.querySelectorAll('.size-pill');

  function setSize(sz) {
    currentSize = sz;

    testSizeButtons.forEach(b => {
      b.classList.toggle('active', parseInt(b.getAttribute('data-size'), 10) === sz);
    });
    dashboardSizePills.forEach(p => {
      p.classList.toggle('active', parseInt(p.getAttribute('data-size'), 10) === sz);
    });

    renderTestViewer();
    renderSizeInspector();
  }

  testSizeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      setSize(parseInt(e.currentTarget.getAttribute('data-size'), 10));
    });
  });

  dashboardSizePills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      setSize(parseInt(e.currentTarget.getAttribute('data-size'), 10));
    });
  });

  // Alternador de Escala (Logarítmica vs Linear)
  const btnLog = document.getElementById('btnScaleLog');
  const btnLin = document.getElementById('btnScaleLinear');

  if (btnLog && btnLin) {
    btnLog.addEventListener('click', () => {
      btnLog.classList.add('active');
      btnLin.classList.remove('active');
      currentScale = 'logarithmic';
      updateChart();
    });

    btnLin.addEventListener('click', () => {
      btnLin.classList.add('active');
      btnLog.classList.remove('active');
      currentScale = 'linear';
      updateChart();
    });
  }

  // Botão Copiar Terminal
  const btnCopy = document.getElementById('btnCopyTerminal');
  if (btnCopy) {
    btnCopy.addEventListener('click', () => {
      const termEl = document.getElementById('terminalOutput');
      if (!termEl) return;
      navigator.clipboard.writeText(termEl.textContent).then(() => {
        const lbl = document.getElementById('copyTermLabel');
        if (lbl) {
          lbl.textContent = 'Copiado!';
          setTimeout(() => { lbl.textContent = 'Copiar'; }, 2000);
        }
      });
    });
  }

}

// Execução ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
  setupEventListeners();
  renderTestViewer();
  renderTable();
  renderSizeInspector();
  try {
    initChart();
  } catch (err) {
    console.warn('Erro ao inicializar Chart.js, ativando fallback SVG:', err);
    renderSvgFallbackChart();
  }
});
