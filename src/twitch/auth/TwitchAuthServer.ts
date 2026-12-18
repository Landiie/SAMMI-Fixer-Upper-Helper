import http from "node:http"
import url from "node:url"
import fs from "node:fs"
import path from "node:path"
import authHtmlString from './auth.html'

//https://id.twitch.tv/oauth2/authorize?client_id=ujwczddsfdgip0qdfd3u16qwiwt1zd&redirect_uri=http://localhost:56252/auth&response_type=token&scope=user:read:chat

const PORT = 56252

export class TwitchAuthServer {
	#httpServer: http.Server | null = null

	constructor() {
		this.#createAuthServer()
	}

	#createAuthServer() {
		this.#httpServer = http.createServer((req, res) => {
			if (req.url === undefined) return
			const urlFrags = url.parse(req.url, true)
			if (urlFrags.pathname !== "/auth") {
				res.write("Invalid route")
				res.end()
				return
			}
			console.log(urlFrags)
			const htmlString = authHtmlString
			res.setHeader("Content-Type", "text/html")
			res.write(htmlString)
			res.end()
		})
		this.#httpServer.on("clientError", (_err, socket) => {
			socket.end("HTTP/1.1 400 Bad Request\r\n\r\n")
		})
		this.#httpServer.listen(PORT)
		console.log("Server listenening on " + PORT)
	}
}
