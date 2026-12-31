import { DEFAULT_PORT } from './config.js'

const NUMBER_OPTIONS = { rpreset: 'preset', edevice: 'device' }

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	// 2.0.0: numbers were text
	(_context, { config, actions }) => {
		const result = { updatedConfig: null, updatedActions: [], updatedFeedbacks: [] }
		if (typeof config?.port === 'string') {
			config.port = Number(config.port) || DEFAULT_PORT
			result.updatedConfig = config
		}
		for (const action of actions) {
			const option = action.options[NUMBER_OPTIONS[action.actionId]]
			if (typeof option?.value !== 'string' || option.isExpression) continue
			option.value = Number(option.value)
			result.updatedActions.push(action)
		}
		return result
	},
]
