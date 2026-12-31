import { InstanceBase } from '@companion-module/base'
import { getActions } from './actions.js'
import { DEFAULT_PORT, getConfigFields } from './config.js'
import { Octopus } from './octopus.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class OctopusInstance extends InstanceBase {
	/** @type {Octopus | undefined} */
	device

	async init(config) {
		this.setActionDefinitions(getActions(this))
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.device = new Octopus(
			{ host: config.host, port: config.port || DEFAULT_PORT, version: config.version },
			{
				onStatus: (status, message) => this.updateStatus(status, message),
				onLog: (level, message) => this.log(level, message),
			},
		)
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}
}
