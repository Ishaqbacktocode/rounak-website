This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Rounak AI configuration

The chatbot uses the Vercel AI SDK for streaming responses through a server-side provider adapter. Its existing widget, knowledge base, quick actions, and WhatsApp handoff remain integrated into the site.

Copy `.env.example` to `.env.local` and configure:

| Variable | Required | Description |
| --- | --- | --- |
| `AI_PROVIDER` | No | `google` (default), `openai`, or `groq`. |
| `GEMINI_API_KEY` | For Google | Server-only Gemini API key. Never use a `NEXT_PUBLIC_` prefix. |
| `AI_MODEL` | No | Model ID. Defaults to `gemini-3.5-flash-lite` with Google, `gpt-4o-mini` with OpenAI, and `llama-3.3-70b-versatile` with Groq. |
| `OPENAI_API_KEY` | For OpenAI | Optional server-only key when `AI_PROVIDER=openai`. |
| `GROQ_API_KEY` | For Groq | Optional server-only key when `AI_PROVIDER=groq`. |
| `NEXT_PUBLIC_SITE_URL` | No | Public website URL. |
| `WHATSAPP_NUMBER` | No | WhatsApp number used by site integrations. |

The default Google model, `gemini-3.5-flash-lite`, is a stable low-latency model and is listed as free-tier eligible in Google's [model documentation](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite). Free-tier access and quotas depend on Google's current model availability, project, region, and account limits; check the current [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits). Quota exhaustion is shown as a safe user-facing message and is not automatically retried.

Gemini requests have a 20-second deadline. The AI SDK's automatic retries are disabled; the Gemini transport can make one bounded retry for a transient 503 or a short, non-quota 429. Structured server logs include request IDs, phase timings, provider status/error codes, token counts where available, and retry counts, but never prompts or API keys.

### Get a Gemini API key

1. Sign in to [Google AI Studio API keys](https://aistudio.google.com/apikey).
2. Select or create a Google Cloud project and create a Gemini API key.
3. Add it to the server-side `.env.local` file as `GEMINI_API_KEY=...`.
4. Keep `AI_PROVIDER=google` and `AI_MODEL=gemini-3.5-flash-lite`, then restart the development server.

Never commit `.env.local`, expose the key in browser code, or paste it into chat. Revoke and replace any key that has been exposed. Review Google's [Gemini API data terms](https://ai.google.dev/gemini-api/terms) before sending customer information: free-tier prompts may be used to improve Google's products.

### Test Rounak AI

Start the app with `npm run dev`, open `http://localhost:3000`, then open the Rounak AI widget. Try a question about Microsoft 365, ask for a cloud migration quote, and ask for an unlisted product price. The assistant should use verified site information and avoid inventing prices. To verify quota handling, use an account or project that returns a quota error; the chat should display a friendly limit message without exposing provider details or retrying automatically.

Run the project checks with:

```bash
npm run lint
npm run build
```

Configure the same server-only AI provider variables in the production environment before deployment.
