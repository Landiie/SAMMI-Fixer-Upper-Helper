import path from "node:path"

class Utils {
	//@ts-expect-error pkg gets added during the release bin, so I check for prod like that. is there a better way? probably. but i dont caaaare~
	isDev = !Boolean(process.pkg)
	userPath = this.isDev ? path.join("src", "dummy_user_data") : path.join(process.execPath, '..')
	getFlag(name: string) {
		const params = process.argv.slice(2)
		const prefix = name.length > 1 ? "--" : "-"
		const idx = params.indexOf(prefix + name)
		if (idx === -1 || idx + 1 > params.length - 1 || params[idx + 1]?.startsWith("-")) return ""
		return params[idx + 1] as string
	}
	hasFlag(name: string) {
		const params = process.argv.slice(2)
		const prefix = name.length > 1 ? "--" : "-"
		return params.includes(prefix + name)
	}
}

const inst = new Utils()
export { inst as Utils }
