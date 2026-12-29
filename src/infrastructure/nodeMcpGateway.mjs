import { execFile, spawn } from 'node:child_process'
import { access, readFile } from 'node:fs/promises'
import { inspectMarkers } from '../domain/projectMarker.mjs'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { promisify } from 'node:util'

const executeFile = promisify(execFile)
const packageName = '@jst-stack/mcp'
const stackLimit = 40

export function createNodeMcpGateway({ timeout = 600_000 } = {}) {
	return { inspectProject, installGlobal, registerPi }

	async function inspectProject(projectRoot) {
		const root = resolve(projectRoot)
		const { manifest, missing } = await inspectMarkers({
			readJson: async (path) => JSON.parse(await readFile(path, 'utf8')),
			readText: async (path) => readFile(path, 'utf8'),
			root,
		})
		if (missing.length > 0) {
			throw new Error(`${root} is not a JST project: missing ${missing.join(', ')}.`)
		}
		if (typeof manifest?.scripts?.['create:slice'] !== 'string') {
			throw new Error(`No create:slice script found in ${root}; this is not a JST project.`)
		}
		const packages = [
			...Object.entries(manifest.dependencies ?? {}),
			...Object.entries(manifest.devDependencies ?? {}),
		]
			.filter(([name, version]) => typeof name === 'string' && typeof version === 'string')
			.map(([name, version]) => `${name}@${version}`)
			.sort()
		return {
			projectRoot: root,
			name: manifest.name ?? 'jst-project',
			stack: packages.slice(0, stackLimit),
			stackTruncated: packages.length > stackLimit,
		}
	}

	async function installGlobal() {
		const command = process.platform === 'win32' ? 'npm.cmd' : 'npm'
		await run(command, ['install', '--global', packageName], timeout)
	}

	async function registerPi(projectRoot) {
		const command = process.platform === 'win32' ? 'npm.cmd' : 'npm'
		const { stdout } = await executeFile(command, ['root', '--global'], {
			shell: process.platform === 'win32',
			timeout,
		})
		const serverPath = join(stdout.trim(), '@jst-stack', 'mcp', 'dist', 'bin', 'jst-mcp.js')
		await access(serverPath)
		const { stdout: result } = await executeFile(process.execPath, [serverPath, 'init'], {
			cwd: projectRoot,
			timeout,
		})
		return JSON.parse(result)
	}
}

function run(command, args, timeout) {
	return new Promise((resolvePromise, reject) => {
		const child = spawn(command, args, {
			shell: process.platform === 'win32',
			stdio: 'inherit',
			timeout,
			windowsHide: true,
		})
		child.once('error', error => reject(new Error(`Could not run ${command}: ${error.message}`, { cause: error })))
		child.once('close', (code, signal) => {
			if (code === 0) {
				resolvePromise()
				return
			}
			reject(new Error(signal ? `${command} timed out after ${timeout}ms.` : `${command} exited with code ${code}.`))
		})
	})
}
