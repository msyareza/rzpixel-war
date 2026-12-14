const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
app.use(express.static('public'));
app.get('/health', (_req, res) => res.json({ ok: true, game: 'Pixel Clash Arena' }));
const rooms = new Map();
const makeCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();
const safeName = v => String(v || 'Player').replace(/[<>]/g, '').trim().slice(0, 16) || 'Player';
const heroes = ['Chum','Reja','Alok','Axel','Agus','Asep'];
function info(room) { return { code: room.code, mode: room.mode, arena: room.arena, started: room.started, players: [...room.players.values()].map(p => ({ id:p.id, name:p.name, hero:p.hero, team:p.team })) }; }
function update(room) { io.to(room.code).emit('room-update', info(room)); }
function leave(socket) {
  const code = socket.data.room; if (!code) return;
  const room = rooms.get(code);
  if (room) { room.players.delete(socket.id); socket.leave(code); if (!room.players.size) rooms.delete(code); else { if (room.started) io.to(code).emit('player-left', { id: socket.id }); update(room); } }
  socket.data.room = null;
}
io.on('connection', socket => {
  socket.on('create-room', (data = {}, reply = () => {}) => {
    leave(socket); let code = makeCode(); while (rooms.has(code)) code = makeCode();
    const mode = data.mode === '2v2' ? '2v2' : '1v1';
    const room = { code, mode, arena: ['rooftop','grove','temple'].includes(data.arena) ? data.arena : 'rooftop', players: new Map(), started: false };
    room.players.set(socket.id, { id:socket.id, name:safeName(data.name), hero:heroes.includes(data.hero) ? data.hero : 'Chum', team:0 });
    rooms.set(code, room); socket.join(code); socket.data.room = code; reply({ok:true, room:info(room)}); update(room);
  });
  socket.on('join-room', (data = {}, reply = () => {}) => {
    leave(socket); const code = String(data.code || '').trim().toUpperCase(); const room = rooms.get(code);
    if (!room) return reply({ok:false,error:'Room tidak ditemukan.'});
    if (room.started) return reply({ok:false,error:'Pertandingan sudah dimulai.'});
    const max = room.mode === '2v2' ? 4 : 2; if (room.players.size >= max) return reply({ok:false,error:'Room sudah penuh.'});
    const counts = [0,0]; for (const p of room.players.values()) counts[p.team]++;
    const team = room.mode === '2v2' ? (counts[0] <= counts[1] ? 0 : 1) : room.players.size;
    room.players.set(socket.id, { id:socket.id, name:safeName(data.name), hero:heroes.includes(data.hero) ? data.hero : 'Reja', team });
    socket.join(code); socket.data.room = code; reply({ok:true,room:info(room)}); update(room);
  });
  socket.on('start-match', (_data, reply = () => {}) => {
    const room = rooms.get(socket.data.room); if (!room) return reply({ok:false,error:'Room tidak ditemukan.'});
    const needed = room.mode === '2v2' ? 4 : 2;
    if (room.players.size !== needed) return reply({ok:false,error:`Menunggu ${needed-room.players.size} pemain lagi.`});
    room.started = true; io.to(room.code).emit('match-start', info(room)); reply({ok:true});
  });
  socket.on('player-state', state => {
    const room = rooms.get(socket.data.room); if (!room || !room.started) return;
    socket.to(room.code).emit('player-state', { id:socket.id, x:clamp(state.x,0,900), y:clamp(state.y,0,440), dir:state.dir === -1 ? -1 : 1, hp:clamp(state.hp,0,100), action:['idle','walk','jump','attack','hurt'].includes(state.action) ? state.action : 'idle', attackId:Number(state.attackId)||0 });
  });
  socket.on('hit-player', data => {
    const room = rooms.get(socket.data.room); if (!room || !room.started) return;
    const target = String(data.target || ''); if (!room.players.has(target) || target === socket.id) return;
    io.to(room.code).emit('hit-player', { attacker:socket.id, target, damage:Math.max(1,Math.min(24,Number(data.damage)||12)), attackId:Number(data.attackId)||0 });
  });
  socket.on('leave-room', () => leave(socket)); socket.on('disconnect', () => leave(socket));
});
function clamp(v,min,max){v=Number(v);return Number.isFinite(v)?Math.max(min,Math.min(max,v)):min;}
const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => console.log(`PIXEL CLASH ARENA aktif di port ${PORT}`));
