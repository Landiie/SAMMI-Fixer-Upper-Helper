import path from "node:path"
import fs from "node:fs/promises"
import type { TwitchAccount } from "./twitch/TwitchAccount"
import { Utils } from "./Utils"

export type Settings = {
	twitch: {
		linkedAccounts: TwitchAccount[]
	}
}

class SettingsHandler {
	settingsPath = path.join(Utils.userPath, "settings.json")
	settings: Settings = this.generateDefaultSettings()
	constructor() {}
	async save() {
		const settingsJson = JSON.stringify(this.settings)
		try {
			await fs.writeFile(this.settingsPath, settingsJson, { encoding: "utf8" })
		} catch (err) {
			console.error("failed to save settings to file", err)
		}
	}
	async load() {
		const settingsJson = await fs.readFile(this.settingsPath, { encoding: "utf8" })
		try {
			this.settings = JSON.parse(settingsJson)
		} catch (err) {
			console.error("failed to parse settings json", err)
		}
	}
	generateDefaultSettings(): Settings {
		return {
			twitch: {
				linkedAccounts: [],
			},
		}
	}
}

const inst = new SettingsHandler()
export { inst as SettingsHandler }
