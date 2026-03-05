const API = 'https://unskirted-audrea-sonorously.ngrok-free.dev'

export async function connectInstrument() {
  const res = await fetch(`${API}/api/connect`, {
    headers: { 'ngrok-skip-browser-warning': 'true' }
  })
  return res.json()
}

export async function getMeasurements() {
  const res = await fetch(`${API}/api/measure`, {
    headers: { 'ngrok-skip-browser-warning': 'true' }
  })
  return res.json()
}

export async function sendCommand(command) {
  const res = await fetch(`${API}/api/command`, {
    method:  'POST',
    headers: {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true'
    },
    body: JSON.stringify({ command })
  })
  return res.json()
}

export async function getStatus() {
  const res = await fetch(`${API}/api/status`, {
    headers: { 'ngrok-skip-browser-warning': 'true' }
  })
  return res.json()
}
