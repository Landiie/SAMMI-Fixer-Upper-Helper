export class TwitchAccount {
	userId: string | null = null
	username: string | null = null
	displayName: string | null = null
	pfpUrl: string = ""
	accessToken: { token: string; expiresAt: number } | null = null
}
