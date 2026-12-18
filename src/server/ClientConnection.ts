import WebSocket from "ws"
import {
	OpCodes,
	type CloseCodes,
	type HelloMessage,
	type IdentifiedMessage,
	type PotentialMessage,
} from "./ServerHandler"
import { Logger } from "../Logger"

const CAT = "ClientConnection"

export class ClientConnection {
	#identified = false
	#ws: WebSocket | null = null
	constructor(ws: WebSocket) {
		this.#ws = ws
	}
	#sendIdentifiedMessage() {
		const msg = {
			op: OpCodes.IDENTIFIED,
			d: {},
		} as IdentifiedMessage
		this.#send(msg)
	}
	#send(msg: PotentialMessage) {
		const lcat = CAT + ":send"
		if (this.#ws === null || this.#ws.readyState !== WebSocket.OPEN) {
			Logger.error(lcat, "ws was not in a state that could be sent a message. Skipping.")
			return
		}
		this.#ws.send(JSON.stringify(msg))
	}
	sendHelloMessage() {
		const msg = {
			op: OpCodes.HELLO,
			d: {
				msg: "hi :3 password plz",
			},
		} as HelloMessage
		this.#send(msg)
	}

	isIdentified() {
		return this.#identified
	}
	identify() {
		if (this.#identified) return
		this.#identified = true
		this.#sendIdentifiedMessage()
	}
	close(closeCode: CloseCodes, closeMsg: string) {
		if (this.#ws === null) return
		this.#ws.close(closeCode, closeMsg)
		this.#ws = null
		// this.#identified = false //doesnt matter cuz this class will be wiped
	}
}
