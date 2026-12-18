import path from "node:path"
import fsSync from "node:fs"
import { Utils } from "./Utils"

type LogSeverity = "DEBUG" | "INFO" | "WARN" | "ERROR"

class Logger {
	#logStream = new LoggerStream()
	log(severity: LogSeverity, category: string, msg: string) {
		const locale = new Intl.DateTimeFormat().resolvedOptions().locale
		const res = `[${new Date().toLocaleTimeString(locale, { hourCycle: "h24", hour: "2-digit", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 3 })}][${severity}][${category}] ${msg}`
		console.log(res)
		this.#logStream.write(res)
	}
	info(category: string, msg: string) {
		this.log("INFO", category, msg)
	}
	debug(category: string, msg: string) {
		this.log("DEBUG", category, msg)
	}
	warn(category: string, msg: string) {
		this.log("WARN", category, msg)
	}
	error(category: string, msg: string, e?: Error) {
		if (e === undefined) {
			this.log("ERROR", category, msg)
		} else {
			this.log("ERROR", category, msg + " Stack: " + e?.stack)
		}
	}
}

export class LoggerStream {
	#logsPath = path.join(Utils.userPath, "logs")
	#currentLogPath = path.join(this.#logsPath, "current.log")
	#stream: fsSync.WriteStream | null = null
	// #LOG_FILE_MAX_BYTES = 10240000 //10MB
	#LOG_FILE_MAX_BYTES = 10240 //10KB
	#streamTossedMessages = 0
	#streamWroteMaxBytesMessage = false
	constructor() {
		this.#cycleLogs()
		this.#stream = fsSync.createWriteStream(this.#currentLogPath, {
			encoding: "utf8",
		})
		this.#stream.on("error", (err) => {
			console.error(err)
		})
		this.#stream.on("drain", (e) => {
			console.log("drained", e)
		})
	}
	#cycleLogs() {
		const oldLogPath = path.join(this.#logsPath, "old.log")
		if (fsSync.existsSync(oldLogPath)) {
			fsSync.rmSync(oldLogPath)
		}
		if (fsSync.existsSync(this.#currentLogPath)) {
			fsSync.renameSync(this.#currentLogPath, oldLogPath)
		}
	}
	write(msg: string) {
		if (this.#stream === null) return
		if (this.#stream.bytesWritten > this.#LOG_FILE_MAX_BYTES) {
			if (!this.#streamWroteMaxBytesMessage) {
				this.#stream.end("Max bytes reached for file. No further messages will be stored.\n", () => {
					this.#stream = null
				})
				this.#streamWroteMaxBytesMessage = true
			}
			this.#streamTossedMessages++
			return
		}
		this.#stream.write(msg + "\n")
	}
}

const inst = new Logger()
export { inst as Logger }
