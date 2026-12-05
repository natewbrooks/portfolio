import { env } from "$env/dynamic/private";

export async function GET({ url }: { url: URL }) {
  const code = url.searchParams.get("code");
  if (!code) return new Response("Missing code", { status: 400 });

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization:
        "Basic " + Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: env.SPOTIFY_REDIRECT_URI ?? ""
    })
  });

  if (!res.ok) return new Response(`Token exchange failed: ${res.status}`, { status: 500 });

  const data = await res.json();

  return new Response(
    `Copy this into .env:\n\nSPOTIFY_KEY=${data.refresh_token}\n`,
    { headers: { "Content-Type": "text/plain" } }
  );
}
