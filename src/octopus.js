import { InstanceStatus, TCPHelper } from '@companion-module/base'

// The free and the paid app have different commands
const COMMANDS = {
	free: {
		recallPreset: (preset) => `Oct,RPreset,${preset}`,
		setDevice: (device, enable) => `Oct,${enable ? 'EDevice' : 'DDevice'},${device}`,
	},
	paid: {
		recallPreset: (preset) => `Oct,PresetT,${preset},Recall`,
		setDevice: (device, enable) => `Oct,DeviceS,${device},${enable ? 'Enable' : 'Disable'}`,
	},
}

export class Octopus {
	#tcp
	#events
	#commands
	#received = ''

	/**
	 * @param {{ host: string, port: number, version: 'free' | 'paid' }} options
	 * @param {{ onStatus: Function, onLog: Function }} events
	 */
	constructor({ host, port, version }, events) {
		this.#events = events
		this.#commands = COMMANDS[version] ?? COMMANDS.free
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the device that runs Octopus')
			return
		}
		events.onStatus(InstanceStatus.Connecting)
		this.#tcp = new TCPHelper(host, port)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onLog('debug', `Network error: ${err.message}`))
		this.#tcp.on('connect', () => (this.#received = ''))
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	recallPreset(preset) {
		this.#send(this.#commands.recallPreset(preset))
	}

	setDevice(device, enable) {
		this.#send(this.#commands.setDevice(device, enable))
	}

	#send(command) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#tcp.sendAsync(`${command}\r`).catch((err) => this.#events.onLog('warn', `Command failed: ${err.message}`))
	}

	#receive(text) {
		const lines = (this.#received + text).split(/[\r\n]+/)
		this.#received = lines.pop()
		for (const line of lines) {
			if (line) this.#events.onLog(line.startsWith('Error') ? 'warn' : 'debug', `Received: ${line}`)
		}
	}
}
