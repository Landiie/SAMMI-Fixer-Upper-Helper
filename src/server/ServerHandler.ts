import { WebSocketServer, type WebSocket } from "ws"
import { Logger } from "../Logger"
import { json } from "node:stream/consumers"
import { ClientConnection } from "./ClientConnection"

const CAT = "ServerHandler"

export enum CloseCodes {
	NORMAL_CLOSURE = 1000,
	CLIENT_ALREADY_CONNECTED = 4005,
	MALFORMED_MESSAGE = 4006,
	BINARY_DATA_UNSUPPORTED = 4007,
	INVALID_PASSWORD = 4008,
	IDENTIFY_ALREADY_IDENTIFIED = 4009,
	UNIDENTIFIED_TIMEOUT = 4010,
}

export enum OpCodes {
	HELLO,
	IDENTIFY,
	IDENTIFIED,
	REQUEST,
	REQUEST_RESPONSE,
}

// i didnt know how else to do this, typescript is an enigma
type Message<OpCode extends OpCodes, Data extends Record<string, unknown>> = {
	op: OpCode
	d: Data
}

export type IdentifyMessage = Message<
	OpCodes.IDENTIFY,
	{
		password: string
	}
>

export type HelloMessage = Message<
	OpCodes.HELLO,
	{
		msg: string
	}
>
// i want it empty
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export type IdentifiedMessage = Message<OpCodes.IDENTIFIED, {}>

export type PotentialMessage = IdentifyMessage | IdentifiedMessage | HelloMessage

const CLIENT_CONNECTION_TIMEOUT_MS = 5000

class ServerHandler {
	#server: WebSocketServer | null = null
	#clientConnection: ClientConnection | null = null
	#clientConnectionTimeout: NodeJS.Timeout | null = null
	#password: string = ""
	#processMessage(msg: PotentialMessage) {
		if (this.#clientConnection === null) return
		const lcat = CAT + ":#processMessage"
		Logger.debug(lcat, "processing, op code: " + msg.op)

		switch (msg.op) {
			case OpCodes.IDENTIFY: {
				if (this.#clientConnection === null) return

				if (this.#clientConnection.isIdentified() === true) {
					this.closeClientConnection(CloseCodes.IDENTIFY_ALREADY_IDENTIFIED, "Already identified")
					return
				}

				if (msg.d.password !== this.#password) {
					this.closeClientConnection(CloseCodes.INVALID_PASSWORD, "Invalid password")
					return
				}

				this.#clientConnection.identify()
				if (this.#clientConnectionTimeout === null) {
					Logger.warn(lcat, "no timeout to remove after identification")
					return
				}
				clearTimeout(this.#clientConnectionTimeout)
				this.#clientConnectionTimeout = null
				break
			}
			default: {
				break
			}
		}
	}
	#isPotentialMessage(msg: object): msg is PotentialMessage {
		return "op" in msg && typeof msg.op === "number" && "d" in msg && typeof msg.d === "object"
	}

	initialize(port: number, password: string) {
		const lcat = CAT + ":initialize"
		Logger.info(lcat, "start")
		if (this.#server !== null) return false
		this.#password = password
		const wss = new WebSocketServer({ port })
		wss.on("connection", (ws) => {
			Logger.info(lcat, "incoming connection...")
			if (this.#clientConnection !== null) {
				ws.close(CloseCodes.CLIENT_ALREADY_CONNECTED, "Client already connected")
				Logger.warn(lcat, "connection already exists on server, closing this one.")
				return
			}
			this.#clientConnection = new ClientConnection(ws)
			this.#clientConnectionTimeout = setTimeout(() => {
				this.closeClientConnection(CloseCodes.UNIDENTIFIED_TIMEOUT, "Did not identify within timeout length")
				Logger.warn(lcat, "connection did not identify within timeout length, closing it.")
			}, CLIENT_CONNECTION_TIMEOUT_MS)
			this.#clientConnection.sendHelloMessage()
			ws.on("open", () => {
				Logger.info(lcat, "ws open")
				// console.log(e)
			})
			ws.on("message", (rawData, isBinary) => {
				Logger.debug(lcat, "message recieved: " + rawData)

				if (isBinary) {
					this.closeClientConnection(CloseCodes.BINARY_DATA_UNSUPPORTED, "Binary data is not supported.")
					return
				}
				let jsonData
				try {
					jsonData = JSON.parse(rawData.toString())
				} catch {
					this.closeClientConnection(CloseCodes.MALFORMED_MESSAGE, "malformed message")
					return
				}
				Logger.debug(lcat, "json data pass")
				if (!this.#isPotentialMessage(jsonData)) {
					this.closeClientConnection(CloseCodes.MALFORMED_MESSAGE, "malformed message")
					return
				}
				Logger.debug(lcat, "potential message pass")

				this.#processMessage(jsonData)
			})
			ws.on("close", (code, reason) => {
				//this just cleans up anything related to the client connection while also wiping it entirely.
				//code and reason doesn't matter here.
				this.closeClientConnection(CloseCodes.NORMAL_CLOSURE, "")
			})
			Logger.info(lcat, "...connection made, awaiting identification")
		})
		wss.on("close", () => {
			Logger.info(lcat, "close event wss")
		})
		wss.on("error", (err) => {
			switch (err.name) {
				case "EADDRINUSE": {
					//! allow multiple instances for multiple sammies... maybe
					Logger.error(
						lcat,
						"server error: port was already in use, probably by an existing lingering connection or a separate sammi instance with fixer upper installed. If you need this functionality, let Landie know and they will add it. Was in a rush to get this out.",
						err,
					)
					process.exit(1)
					break
				}
				default: {
					Logger.error(lcat, "server error: unknown. ", err)
					break
				}
			}
		})

		this.#server = wss
		return true
	}
	closeClientConnection(closeCode: CloseCodes, closeMsg: string) {
		this.#clientConnection?.close(closeCode, closeMsg)
		this.#clientConnection = null
	}
}

const inst = new ServerHandler()
export { inst as ServerHandler }
