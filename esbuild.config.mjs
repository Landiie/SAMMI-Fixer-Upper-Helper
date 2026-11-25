import * as esbuild from "esbuild"

await esbuild.build({
	entryPoints: ["src/main.ts"],
	bundle: true,
	minify: true,
	outfile: "dist/bundle.js",
	platform: "node",
	format: "cjs",
	define: {
		"import.meta.dirname": "__dirname", //do i even need this.. probably not, pkg fucks it up anyways so just use process.execPath plz
	},
	loader: {
		".html": "text",
	},
})
