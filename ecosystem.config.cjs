const port = process.env.PORT || '1234';
const host = process.env.BIND_ADDRESS || '127.0.0.1';
const python = process.env.PYTHON || '/usr/bin/python3';

module.exports = {
  apps: [{
    name: 'night-drive-game',
    cwd: __dirname,
    script: python,
    args: `-m http.server ${port} --bind ${host}`,
    interpreter: 'none',
    autorestart: true,
    watch: false,
    time: true,
    merge_logs: true,
    restart_delay: 3000,
    max_restarts: 10,
    min_uptime: '10s',
  }],
};
