import assert from 'node:assert/strict'
import test from 'node:test'
import { hasJstDependency, inspectMarkers, missingMarkers, PROJECT_MARKERS } from '../src/domain/projectMarker.mjs'

test('declares the shared JST project markers', () => {
	assert.equal(PROJECT_MARKERS.policy, 'jst.config.ts')
	assert.equal(PROJECT_MARKERS.skill, 'skills/frontend-architecture/SKILL.md')
	assert.equal(PROJECT_MARKERS.dependencyPrefix, '@jst-stack/')
	assert.deepEqual([...PROJECT_MARKERS.requiredScripts], ['create:slice', 'check'])
})

test('detects a JST dependency in any dependency section', () => {
	assert.equal(hasJstDependency({ devDependencies: { '@jst-stack/eslint-plugin': '^0.5.3' } }), true)
	assert.equal(hasJstDependency({ dependencies: { react: '^19.0.0' } }), false)
	assert.equal(hasJstDependency({}), false)
})

test('lists every missing marker with its owning file', () => {
	const missing = missingMarkers({ hasJstDependency: false, hasManifest: true, hasPolicy: false, hasSkill: false, scripts: [] })
	assert.deepEqual(missing, [
		'jst.config.ts',
		'package.json dependency @jst-stack/*',
		'package.json script "create:slice"',
		'package.json script "check"',
		'skills/frontend-architecture/SKILL.md',
	])
})

test('inspects markers from injected file readers', async () => {
	const files = {
		'/root/jst.config.ts': 'export default {}\n',
		'/root/package.json': JSON.stringify({
			scripts: { check: 'npm run validate', 'create:slice': 'node scripts/create-slice.mjs' },
			devDependencies: { '@jst-stack/eslint-plugin': '^0.5.3' },
		}),
		'/root/skills/frontend-architecture/SKILL.md': '## Ownership\n',
	}
	const result = await inspectMarkers({
		readJson: async (path) => JSON.parse(files[path]),
		readText: async (path) => {
			if (!(path in files)) {
				throw new Error('missing')
			}
			return files[path]
		},
		root: '/root',
	})
	assert.deepEqual(result.missing, [])
	const empty = await inspectMarkers({
		readJson: async () => { throw new Error('missing') },
		readText: async () => { throw new Error('missing') },
		root: '/empty',
	})
	assert.deepEqual(empty.missing, ['jst.config.ts', 'package.json', 'skills/frontend-architecture/SKILL.md'])
})