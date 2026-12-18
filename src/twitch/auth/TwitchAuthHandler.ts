import { TwitchAuthServer } from "./TwitchAuthServer"

class TwitchAuthHandler {
    #authServer: TwitchAuthServer | null = null;
    
    openAuthServer() {
        this.#authServer = new TwitchAuthServer()
    }
}

const inst = new TwitchAuthHandler()
export { inst as TwitchAuthHandler }
