import { WebSocketServer } from "ws"
import type WebSocket from "ws"
const PORT = 63900

class WebsocketServer {
	#clients: WebSocket[] = []
	#server: WebSocketServer | null = null
	constructor() {
		// const wss = new WebSocketServer({ port: PORT })

		// wss.on("connection", (ws) => {})
	}
}

const inst = new WebsocketServer()
export { inst as WebsocketServer }
