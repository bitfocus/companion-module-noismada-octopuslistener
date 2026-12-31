export function getActions(instance) {
	const number = (id, label) => ({ type: 'number', id, label, default: 1, min: 0, max: 9999 })
	return {
		rpreset: {
			name: 'Recall Preset',
			options: [number('preset', 'Preset Number')],
			callback: ({ options }) => instance.device?.recallPreset(options.preset),
		},
		edevice: {
			name: 'Enable / Disable Device',
			options: [
				number('device', 'Device Number'),
				{
					type: 'dropdown',
					id: 'enDis',
					label: 'Enable / Disable',
					default: 'EDevice',
					choices: [
						{ id: 'EDevice', label: 'Enable' },
						{ id: 'DDevice', label: 'Disable' },
					],
				},
			],
			callback: ({ options }) => instance.device?.setDevice(options.device, options.enDis === 'EDevice'),
		},
	}
}
