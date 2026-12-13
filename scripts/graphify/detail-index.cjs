'use strict';

// This function is embedded in the standalone graph viewer.
function createDetailIndex(nodes, edges) {
  const nodeLimit = 220;
  const edgeLimit = 700;
  const byId = new Map(nodes.map(node => [node.id, node]));
  const byCommunity = new Map();
  const neighbors = new Map();

  for (const node of [...nodes].sort((a, b) => b.degree - a.degree)) {
    if (!byCommunity.has(node.community)) byCommunity.set(node.community, []);
    byCommunity.get(node.community).push(node.id);
    neighbors.set(node.id, new Set());
  }
  for (const { from, to } of edges) {
    neighbors.get(from)?.add(to);
    neighbors.get(to)?.add(from);
  }

  function view(community, focus) {
    const ids = new Set();
    if (byId.has(focus)) ids.add(focus);
    for (const group of [neighbors.get(focus) ?? [], byCommunity.get(community) ?? []]) {
      for (const id of group) {
        if (ids.size === nodeLimit) break;
        if (byId.has(id)) ids.add(id);
      }
    }

    const connected = [];
    const other = [];
    for (const edge of edges) {
      if (!ids.has(edge.from) || !ids.has(edge.to)) continue;
      (edge.from === focus || edge.to === focus ? connected : other).push(edge);
    }
    return { nodes: Array.from(ids, id => byId.get(id)), edges: connected.concat(other).slice(0, edgeLimit) };
  }

  const communities = Array.from(byCommunity, ([cid, ids]) => {
    const hub = byId.get(ids[0]);
    const name = hub.community_name;
    return {
      cid,
      label: name && name !== `Community ${cid}` ? name : hub.label,
      color: hub.color?.background,
      count: ids.length,
    };
  }).sort((a, b) => a.cid - b.cid);

  return { byId, neighbors, view, communities };
}

module.exports = { createDetailIndex };
