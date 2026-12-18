import { defineConfig } from "eslint/config"
import unicorn from "eslint-plugin-unicorn"
import tseslint from 'typescript-eslint'

export default defineConfig(
	{ ignores: ["**/node_modules", "**/dist", "**/out"] },

	unicorn.configs.recommended,
	tseslint.configs.recommended,
	{
		files: ["**/*.ts", "**/*.js", "**/*.mjs"],
		rules: {
			"@typescript-eslint/no-unused-vars": "warn",
			// "typescript-eslint/explicit-function-return-type": "off",
			// "typescript-eslint/consistent-type-imports": "error",
			// "typescript-eslint/no-namespace": "off",
			"no-unused-vars": "off",
			"unicorn/filename-case": ["off", { case: "pascalCase" }],
			"unicorn/prevent-abbreviations": "off",
			"unicorn/no-null": "off", //undefined is unexpected empty or niche intentional empty, and null is always intentional empty. it has it's use in this codebase.
			"unicorn/catch-error-name": ["error", { name: "err" }],
			"unicorn/consistent-function-scoping": "off", //it can be helpful to define small helper functions only ever used within another function to avoid repitition, not intended for use elsewhere.
			"unicorn/prefer-top-level-await": "off", //promise chains can be useful in various contexts, removing it helps no one. prefer await whenever possible though.
			"unicorn/prefer-await": "off", //promise chains can be useful in various contexts, removing it helps no one. prefer await whenever possible though.
			"unicorn/no-await-expression-member": "off",
			"unicorn/no-static-only-class": "off", //objects are not compatible with the way i handle errors in this app
			"unicorn/no-top-level-assignment-in-function": "off",
			"unicorn/consistent-conditional-object-spread": "off",
			"unicorn/prefer-ternary": "off", //sometimes i like to make more readable code
			"unicorn/name-replacements": "off", //sometimes i like to make more readable code
			"unicorn/numeric-separators-style": "off", //???
			"unicorn/no-process-exit": "off", //this is a CLI application.
			"unicorn/prefer-smaller-scope": "off" //sometimes minimizing scope can increase complexity for no good reason, especially when its something like types that dont have any performance impact.
		},
	},
)
