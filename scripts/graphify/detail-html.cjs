'use strict';

const { readFileSync, writeFileSync } = require('node:fs');
const { createDetailIndex } = require('./detail-index.cjs');

const graphPath = 'graphify-out/graph.html';
const graphResponseLimit = 16 * 1024 * 1024;

function replaceOnce(html, anchor, replacement) {
  const matches = html.match(anchor);
  if (matches?.length !== 1) throw new Error(`Unexpected Graphify HTML: ${anchor}`);
  return html.replace(anchor, () => replacement);
}

// The pinned Graphify export supplies the stylesheet, data, search and inspector.
// Swap its canvas population and community controls for a bounded view of that same data.
function detailHtml(html) {
  const nodeLine = /^const RAW_NODES = (\[.*\]);$/m.exec(html);
  const edgeLine = /^const RAW_EDGES = (\[.*\]);$/m.exec(html);
  if (!nodeLine || !edgeLine) throw new Error('Graphify did not export graph data');
  const nodes = JSON.parse(nodeLine[1]);
  const edges = JSON.parse(edgeLine[1]);
  if (nodes.some(node => 'member_count' in node) || edges.some(edge => edge.confidence === 'AGGREGATED')) {
    throw new Error('Graphify did not export an individual-node graph');
  }
  for (const [name, entries] of [['RAW_NODES', nodes], ['RAW_EDGES', edges]]) {
    const data = JSON.stringify(entries).replaceAll('<', '\\u003c');
    html = replaceOnce(html, new RegExp(`^const ${name} = .*;$`, 'gm'), `const ${name} = ${data};`);
  }
  html = replaceOnce(html, /^const LEGEND = .*;$/gm, '');
  html = replaceOnce(html, /^const nodesDS = new vis\.DataSet[\s\S]*?(?=^const container)/gm, `
${createDetailIndex.toString()}
const detail = createDetailIndex(RAW_NODES, RAW_EDGES);
let nodesDS = new vis.DataSet();
const edgesDS = new vis.DataSet();

function renderDetail(community, focus) {
  const view = detail.view(community, focus);
  nodesDS = new vis.DataSet(view.nodes.map((node, index) => ({
    ...node, font: { size: index < 10 ? 12 : node.font.size, color: themeLabelColor },
    x: 30 * Math.sqrt(index) * Math.cos(index * 2.4),
    y: 30 * Math.sqrt(index) * Math.sin(index * 2.4),
  })));
  const edges = new vis.DataSet(view.edges.map((edge, id) => ({
    ...edge, id, label: '', arrows: { to: { enabled: true, scaleFactor: 0.5 } },
  })));
  network.setData({ nodes: nodesDS, edges });
  document.getElementById('legend-controls').textContent =
    'Showing ' + view.nodes.length + ' of ' + RAW_NODES.length + ' nodes';
  for (const button of document.querySelectorAll('#legend button')) {
    button.setAttribute('aria-pressed', String(button.dataset.community === String(community)));
  }
}

`);
  html = replaceOnce(html, /stabilization: \{ iterations: 200, fit: true \}/g, 'stabilization: { iterations: 65, fit: true }');
  html = replaceOnce(html, /network\.once\('stabilizationIterationsDone',[\s\S]*?\n\}\);/g,
    "network.on('stabilizationIterationsDone', () => network.stopSimulation());");
  html = replaceOnce(html, /const n = nodesDS\.get\(nodeId\);/g, 'const n = detail.byId.get(nodeId);');
  html = replaceOnce(html, /const neighborIds = network\.getConnectedNodes\(nodeId\);/g,
    'const neighborIds = Array.from(detail.neighbors.get(nodeId) ?? []).filter(id => id !== nodeId);');
  html = replaceOnce(html, /const nb = nodesDS\.get\(nid\);/g, 'const nb = detail.byId.get(nid);');
  html = replaceOnce(html, /  network\.focus\(nodeId, \{ scale: 1\.4, animation: true \}\);/g, `  const node = detail.byId.get(nodeId);
  if (!node) return;
  if (!nodesDS.get(nodeId)) renderDetail(node.community, nodeId);
  else network.focus(nodeId, { scale: 1.4, animation: true });`);
  html = replaceOnce(html, /      network\.focus\(n\.id,[^\n]*\n      network\.selectNodes\(\[n\.id\]\);\n      showInfo\(n\.id\);/g,
    '      focusNode(n.id);');
  html = replaceOnce(html, /<label><input type="checkbox" id="select-all-cb"[^\n]*<\/label>/g, '');
  html = replaceOnce(html, /^const hiddenCommunities = new Set\(\);[\s\S]*?(?=^<\/script>)/gm, `
const legend = document.getElementById('legend');
for (const community of detail.communities) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'legend-item';
  button.dataset.community = community.cid;
  button.innerHTML = '<span class="legend-dot"></span><span class="legend-label"></span><span class="legend-count"></span>';
  button.querySelector('.legend-dot').style.background = community.color;
  button.querySelector('.legend-label').textContent = community.label;
  button.querySelector('.legend-count').textContent = community.count;
  button.onclick = () => {
    renderDetail(community.cid);
    document.getElementById('info-content').innerHTML = '<span class="empty">Click a node to inspect it</span>';
  };
  legend.appendChild(button);
}
renderDetail(detail.communities[0]?.cid);
`);
  html = replaceOnce(html, /<\/style>/g, `
  #legend button { width: 100%; color: var(--text); background: transparent; border: 0; text-align: left; padding-inline: 6px; }
  #legend button:hover, #legend button[aria-pressed="true"] { background: var(--border); }
  #legend-controls { color: var(--text-2); font-size: 12px; }
</style>`);
  if (Buffer.byteLength(html) > graphResponseLimit) throw new Error('Project Memory graph HTML exceeds the dashboard response limit');
  return html;
}

function writeDetailHtml() {
  writeFileSync(graphPath, detailHtml(readFileSync(graphPath, 'utf8')));
}

module.exports = { detailHtml, writeDetailHtml };
