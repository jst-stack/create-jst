import assert from 'node:assert/strict'
import test from 'node:test'
import { buildReport, DEFAULT_E2E_THRESHOLDS, validateReport } from '../src/domain/e2eGate.mjs'

function report(profiles) {
	return {
		executed: Object.values(profiles).reduce((sum, item) => sum + item.executed, 0),
		profiles,
		skipRatio: 0,
		skipped: Object.values(profiles).reduce((sum, item) => sum + item.skipped, 0),
		valid: false,
	}
}

test('passes when the smoke profile executes and nothing is skipped', () => {
	const value = report({ smoke: { executed: 5, skips: [], skipped: 0 } })
	assert.deepEqual(validateReport(value, DEFAULT_E2E_THRESHOLDS), [])
	assert.equal(value.valid, true)
})

test('fails when a smoke test is skipped', () => {
	const value = report({ smoke: { executed: 4, skips: [{ reason: 'flaky', test: 'ssr' }], skipped: 1 } })
	const failures = validateReport(value, DEFAULT_E2E_THRESHOLDS)
	assert.ok(failures.some(line => /smoke test was skipped/u.test(line)))
	assert.equal(value.valid, false)
})

test('fails when the skip ratio exceeds the threshold', () => {
	const value = report({
		integration: { executed: 8, skips: [{ reason: 'env', test: 'live' }], skipped: 2 },
		smoke: { executed: 5, skips: [], skipped: 0 },
	})
	value.skipRatio = 2 / 15
	const failures = validateReport(value, DEFAULT_E2E_THRESHOLDS)
	assert.ok(failures.some(line => /Skip ratio/u.test(line)))
})

test('fails when fewer than five smoke tests execute', () => {
	const value = report({ smoke: { executed: 4, skips: [], skipped: 0 } })
	const failures = validateReport(value, DEFAULT_E2E_THRESHOLDS)
	assert.ok(failures.some(line => /at least 5 are required/u.test(line)))
})

test('fails when no tests are discovered', () => {
	const value = report({})
	assert.ok(validateReport(value, DEFAULT_E2E_THRESHOLDS).some(line => /No end-to-end tests/u.test(line)))
})

test('fails when a skipped test has no declared reason', () => {
	const value = report({
		integration: { executed: 9, skips: [{ reason: undefined, test: 'pending' }], skipped: 1 },
		smoke: { executed: 5, skips: [], skipped: 0 },
	})
	const failures = validateReport(value, DEFAULT_E2E_THRESHOLDS)
	assert.ok(failures.some(line => /no declared reason/u.test(line)))
})

test('fails when thresholds are relaxed without a decision record', () => {
	const value = report({ smoke: { executed: 5, skips: [], skipped: 0 } })
	const failures = validateReport(value, { maxSkipRatio: 0.25, minExecutedSmoke: 5 })
	assert.ok(failures.some(line => /recorded decision/u.test(line)))
	const recorded = validateReport(
		report({ smoke: { executed: 5, skips: [], skipped: 0 } }),
		{ maxSkipRatio: 0.25, minExecutedSmoke: 5 },
		{ decisionRecord: 'docs/decisions/0002-e2e.md' },
	)
	assert.deepEqual(recorded, [])
})

test('builds a report from a playwright json payload', () => {
	const built = buildReport({
		suites: [{
			projectName: 'smoke',
			specs: [
				{ tests: [{ status: 'expected' }], title: 'renders' },
				{ tests: [{ annotations: [{ description: 'not yet', type: 'skip' }], status: 'skipped' }], title: 'skips' },
			],
		}],
	})
	assert.equal(built.executed, 1)
	assert.equal(built.skipped, 1)
	assert.deepEqual(built.profiles.smoke.skips, [{ reason: 'not yet', test: 'skips' }])
})
