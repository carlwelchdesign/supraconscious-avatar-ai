// Local server preload for signup.e2e.mjs. Never forward a delivery request.
const originalFetch = globalThis.fetch
globalThis.fetch = async (input, ...args) => {
  if (String(input?.url ?? input).startsWith("https://api.resend.com/")) {
    console.log("Synthetic mail held")
    await new Promise(resolve => setTimeout(resolve, 11000))
    console.log("Synthetic mail complete")
    return Response.json({ id: "synthetic" })
  }
  return originalFetch(input, ...args)
}
