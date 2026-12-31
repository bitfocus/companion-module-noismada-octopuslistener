export const DEFAULT_PORT = 9090

export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'Address of the device that runs Octopus',
			width: 6,
			default: '',
			minLength: 1,
		},
		{
			type: 'number',
			id: 'port',
			label: 'Port',
			width: 3,
			default: DEFAULT_PORT,
			min: 1,
			max: 65535,
		},
		{
			type: 'dropdown',
			id: 'version',
			label: 'Version',
			width: 3,
			default: 'free',
			choices: [
				{ id: 'free', label: 'Free' },
				{ id: 'paid', label: 'Paid' },
			],
		},
	]
}
