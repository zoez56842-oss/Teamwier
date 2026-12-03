const WebSocket = require('ws');
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });
const clientes = new Map();

function novoId() {
  let id;
  do { id = String(Math.floor(100000 + Math.random() * 900000)); }
  while (clientes.has(id));
  return id;
}

wss.on('connection', (ws) => {
  const id = novoId();
  clientes.set(id, ws);
  ws.send(JSON.stringify({ type: 'id', id }));

  ws.on('message', (raw) => {
    let m;
    try { m = JSON.parse(raw); } catch { return; }
    const dest = clientes.get(m.to);
    if (!dest || dest.readyState !== 1) {
      ws.send(JSON.stringify({ type: 'erro', msg: 'ID não encontrado' }));
      return;
    }
    m.from = id;
    dest.send(JSON.stringify(m));
  });

  ws.on('close', () => clientes.delete(id));
});

console.log('Teamwier servidor na porta ' + (process.env.PORT || 8080));
