// import { Server } from "./server/Server"
import { Logger } from "./Logger"
import { ServerHandler } from "./server/ServerHandler"
import { SettingsHandler } from "./SettingsHandler"
import "./twitch/auth/TwitchAuthHandler"
import { Utils } from "./Utils"

const CAT = "main"

const DEV_SERVER_PORT = 58764

const serverPort = DEV_SERVER_PORT
// const serverPort = Utils.isDev ? DEV_SERVER_PORT : parseInt(Utils.getFlag("port"))
// if (serverPort === 0) {
// 	Logger.error(CAT, "No server port was provided to the application. use --port!!")
// 	process.exit(1)
// }

const DEV_SERVER_PASSWORD = "123"

const serverPassword = Utils.isDev ? DEV_SERVER_PASSWORD : Utils.getFlag("password")
if (serverPassword === "") {
	Logger.error(CAT, "No server password was provided to the application. use --password!!")
	process.exit(1)
}

const initRes = ServerHandler.initialize(serverPort, serverPassword)

if (initRes === false) {
	Logger.error(CAT, 'An error occured during server initialization that is indicated to be fatal. Check any related logs. Closing.')
	process.exit(1)
}

// setInterval(() => {
// 	Logger.info(CAT, "count: " + 1)
// }, 1)
// console.log("bungus")
