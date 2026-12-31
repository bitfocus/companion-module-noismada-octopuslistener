import assert from 'node:assert/strict'
import { once } from 'node:events'
import net from 'node:net'
import { test } from 'node:test'
import { Octopus } from '../src/octopus.js'
import { UpgradeScripts } from '../src/upgrades.js'

test('sends commands once connected', async (t) => {
	const server = net.createServer().listen(0, '127.0.0.1')
	await once(server, 'listening')
	const connected = Promise.withResolvers()
	const device = new Octopus(
		{ host: '127.0.0.1', port: server.address().port, version: 'paid' },
		{ onStatus: (status) => status === 'ok' && connected.resolve(), onLog: () => {} },
	)
	t.after(() => {
		device.destroy()
		server.close()
	})
	const [socket] = await once(server, 'connection')
	let received = ''
	const done = Promise.withResolvers()
	const expected = 'Oct,PresetT,3,Recall\rOct,DeviceS,2,Disable\r'
	socket.on('data', (data) => (received += data).length >= expected.length && done.resolve())
	await connected.promise
	device.recallPreset(3)
	device.setDevice(2, false)
	await done.promise
	assert.equal(received, expected)
})

test('text numbers become numbers', () => {
	const action = { actionId: 'rpreset', options: { preset: { isExpression: false, value: '12' } } }
	const result = UpgradeScripts[0]({ currentConfig: {} }, { config: { port: '9090' }, actions: [action] })
	assert.equal(result.updatedConfig.port, 9090)
	assert.equal(result.updatedActions[0].options.preset.value, 12)
})
