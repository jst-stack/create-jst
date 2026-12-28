export const DEFAULT_E2E_THRESHOLDS = Object.freeze({
	maxSkipRatio: 0.1,
	minExecutedSmoke: 5,
})

const REPORT_KEYS = ['executed', 'profiles', 'skipRatio', 'skipped', 'valid']

export function buildReport(payload) {
	let totals = { executed: 0, profiles: {}, skipped: 0 }
	for (const suite of payload.suites ?? []) {
		totals = collectSuite(suite, totals)
	}
	const total = totals.executed + totals.skipped
	return {
		executed: totals.executed,
		profiles: totals.profiles,
		skipRatio: total > 0 ? totals.skipped / total : 0,
		skipped: totals.skipped,
		valid: false,
	}
}

export function validateReportShape(report) {
	const failures = REPORT_KEYS
		.filter((key) => !(key in report))
		.map((key) => 'Report is missing required key "' + key + '".')
	if (!Number.isInteger(report.executed) || report.executed < 0) {
		failures.push('Report "executed" must be a non-negative integer.')
	}
	if (!Number.isInteger(report.skipped) || report.skipped < 0) {
		failures.push('Report "skipped" must be a non-negative integer.')
	}
	if (typeof report.skipRatio !== 'number' || report.skipRatio < 0 || report.skipRatio > 1) {
		failures.push('Report "skipRatio" must be a number between 0 and 1.')
	}
	if (typeof report.profiles !== 'object' || report.profiles === null) {
		failures.push('Report "profiles" must be an object.')
	}
	return failures
}

export function validateThresholds(thresholds, options = {}) {
	const failures = []
	if (!Number.isInteger(thresholds.minExecutedSmoke) || thresholds.minExecutedSmoke < 1) {
		failures.push('minExecutedSmoke must be a positive integer.')
	}
	if (typeof thresholds.maxSkipRatio !== 'number' || thresholds.maxSkipRatio < 0 || thresholds.maxSkipRatio > 1) {
		failures.push('maxSkipRatio must be a number between 0 and 1.')
	}
	if (isRelaxed(thresholds) && !options.decisionRecord) {
		failures.push('Relaxing the end-to-end thresholds requires a recorded decision document.')
	}
	return failures
}

function isRelaxed(thresholds) {
	return thresholds.maxSkipRatio > DEFAULT_E2E_THRESHOLDS.maxSkipRatio
		|| thresholds.minExecutedSmoke < DEFAULT_E2E_THRESHOLDS.minExecutedSmoke
}

export function validateReport(report, thresholds = DEFAULT_E2E_THRESHOLDS, options = {}) {
	const failures = [...validateReportShape(report), ...validateThresholds(thresholds, options)]
	failures.push(...validateSmoke(report, thresholds), ...validateSkips(report))
	if (report.executed + report.skipped === 0) {
		failures.push('No end-to-end tests were discovered.')
	}
	if (report.skipRatio > thresholds.maxSkipRatio) {
		failures.push('Skip ratio ' + report.skipRatio.toFixed(3) + ' exceeds ' + thresholds.maxSkipRatio + '.')
	}
	Object.assign(report, { valid: failures.length === 0 })
	return failures
}

function validateSmoke(report, thresholds) {
	const smoke = report.profiles?.smoke
	if (!smoke) {
		return ['The smoke profile is missing from the run.']
	}
	if (smoke.skipped > 0) {
		return ['A smoke test was skipped; the smoke profile must always execute.']
	}
	if (smoke.executed < thresholds.minExecutedSmoke) {
		return ['Only ' + smoke.executed + ' smoke tests executed; at least ' + thresholds.minExecutedSmoke + ' are required.']
	}
	return []
}

function validateSkips(report) {
	const failures = []
	for (const [profile, bucket] of Object.entries(report.profiles ?? {})) {
		for (const skip of bucket.skips ?? []) {
			if (!skip.reason) {
				failures.push('Skipped test "' + skip.test + '" in profile ' + profile + ' has no declared reason.')
			}
		}
	}
	return failures
}

function collectSuite(suite, totals) {
	const fallback = suite.projectName ?? suite.title ?? 'unknown'
	let next = totals
	for (const spec of suite.specs ?? []) {
		for (const testCase of spec.tests ?? []) {
			next = addTest(next, testCase.projectName ?? fallback, spec.title, testCase)
		}
	}
	for (const child of suite.suites ?? []) {
		next = collectSuite(child, next)
	}
	return next
}

function addTest(totals, profile, title, testCase) {
	const bucket = totals.profiles[profile] ?? { executed: 0, skipped: 0, skips: [] }
	const status = testCase.status ?? testCase.results?.at(-1)?.status
	if (status !== 'skipped') {
		return {
			...totals,
			executed: totals.executed + 1,
			profiles: { ...totals.profiles, [profile]: { ...bucket, executed: bucket.executed + 1 } },
		}
	}
	return {
		...totals,
		skipped: totals.skipped + 1,
		profiles: {
			...totals.profiles,
			[profile]: {
				...bucket,
				skips: [...bucket.skips, { reason: skipReason(testCase), test: title }],
				skipped: bucket.skipped + 1,
			},
		},
	}
}

function skipReason(testCase) {
	const annotation = testCase.annotations?.find(item => item.type === 'skip' || item.type === 'fixme')
	const reason = annotation?.description?.trim()
	return reason || undefined
}