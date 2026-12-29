export const POLICY_MARKER = 'jst.config.ts'
export const SKILL_MARKER = 'skills/frontend-architecture/SKILL.md'
export const PACKAGE_MARKER = 'package.json'
export const DEPENDENCY_PREFIX = '@jst-stack/'
export const REQUIRED_SCRIPTS = Object.freeze(['create:slice', 'check'])

export const PROJECT_MARKERS = Object.freeze({
	policy: POLICY_MARKER,
	skill: SKILL_MARKER,
	packageManifest: PACKAGE_MARKER,
	dependencyPrefix: DEPENDENCY_PREFIX,
	requiredScripts: REQUIRED_SCRIPTS,
})

export function hasJstDependency(record) {
	for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
		const value = record?.[field]
		if (typeof value !== 'object' || value === null) {
			continue
		}
		if (Object.keys(value).some((name) => name.startsWith(PROJECT_MARKERS.dependencyPrefix))) {
			return true
		}
	}
	return false
}

export function missingMarkers(evidence) {
	const missing = []
	if (!evidence.hasPolicy) {
		missing.push(PROJECT_MARKERS.policy)
	}
	if (!evidence.hasManifest) {
		missing.push(PROJECT_MARKERS.packageManifest)
	}
	else {
		if (!evidence.hasJstDependency) {
			missing.push(PROJECT_MARKERS.packageManifest + ' dependency ' + PROJECT_MARKERS.dependencyPrefix + '*')
		}
		for (const script of PROJECT_MARKERS.requiredScripts) {
			if (!evidence.scripts.includes(script)) {
				missing.push(PROJECT_MARKERS.packageManifest + ' script "' + script + '"')
			}
		}
	}
	if (!evidence.hasSkill) {
		missing.push(PROJECT_MARKERS.skill)
	}
	return missing
}

export async function inspectMarkers({ readJson, readText, root }) {
	let record
	let hasManifest = true
	try {
		record = await readJson(root + '/' + PROJECT_MARKERS.packageManifest)
	}
	catch {
		hasManifest = false
	}
	const hasPolicy = await fileExists(readText, root + '/' + PROJECT_MARKERS.policy)
	const hasSkill = await fileExists(readText, root + '/' + PROJECT_MARKERS.skill)
	const scripts = typeof record === 'object' && record !== null && typeof record.scripts === 'object' && record.scripts !== null
		? Object.keys(record.scripts)
		: []
	const missing = missingMarkers({
		hasJstDependency: hasManifest && hasJstDependency(record),
		hasManifest,
		hasPolicy,
		hasSkill,
		scripts,
	})
	return { manifest: record, missing }
}

async function fileExists(readText, path) {
	try {
		await readText(path)
		return true
	}
	catch {
		return false
	}
}