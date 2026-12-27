# Vercel deployment

The repository root is the Next.js application and should remain the Vercel project root. Use the Next.js framework preset and the repository build command. No environment variables are needed for the current prototype.

Do not deploy durable queue workers as short-lived request handlers. Connect an external durable workflow or queue service when production execution is introduced.