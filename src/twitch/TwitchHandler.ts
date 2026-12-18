import type { TwitchAccount } from "./TwitchAccount"

class TwitchHandler {
	clientId: string | null = null
	accounts: TwitchAccount[] = []
	getAccount = {
		main() {},
		bot() {},
		byId(id: string) {},
	}
	constructor() {}
}

const inst = new TwitchHandler()
export { inst as TwitchHandler }

