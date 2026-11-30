# beUI Pro integration

The dashboard is implemented with React and is ready for beUI Pro's private shadcn registry. The premium registry requires an individual `BEUI_PRO_TOKEN`; it is intentionally not committed to source control.

For the Recon dashboard, the **Audit Trail** component is the best fit because it provides a searchable event history and focused event details.

After obtaining a beUI Pro license token, run from `apps/web`:

```bash
export BEUI_PRO_TOKEN="your-license-token"
npx shadcn@latest add @beui-pro/audit-trail
```

Then replace the hand-built recent-evaluations list with the installed Audit Trail component, mapping records from `GET /api/evaluations`.

Do not commit the token. Keep it in a local environment variable or secret manager.
