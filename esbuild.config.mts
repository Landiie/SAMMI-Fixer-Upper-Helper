/* eslint-disable unicorn/name-replacements */
import * as esbuild from "esbuild"
import process from "node:process"

import serve from "@es-exec/esbuild-plugin-serve" //lets me run on build detected
const args = process.argv.slice(2)

let buildCtx: esbuild.BuildOptions = {
	entryPoints: ["src/main.ts"],
	bundle: true,
	// minify: true,
	outfile: "dist/bundle.cjs",
	platform: "node",
	format: "cjs",

	define: {
		"import.meta.dirname": "__dirname", //do i even need this.. probably not, pkg fucks it up anyways so just use process.execPath plz
	},
	loader: {
		".html": "text",
	},
}

if (args.includes("--watch")) {
	buildCtx = {
		...buildCtx,
		plugins: [
			//didn't need the plugin until i want to run a dev environment
			// @ts-expect-error this plugin is a bit broken and my editor freaks out over it. 
			// running it is fine, probably because it compiles down to CJS at the end, but im not fully sure.
			serve({
				main: "dist/bundle.cjs",
			}),
		],
	}
	const ctx = await esbuild.context(buildCtx)

	await ctx.watch()
	console.log("watching...")
} else {
	console.log("bundling...")
	await esbuild.build(buildCtx)
	console.log("finished")
}
