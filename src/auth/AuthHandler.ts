import { AuthServer } from "./AuthServer"

class AuthHandler {
    #authServer: AuthServer | null = null;
    constructor() {
        this.openAuthServer()
    }
    
    openAuthServer() {
        this.#authServer = new AuthServer()
    }
}

const inst = new AuthHandler()
export { inst as AuthHandler }
