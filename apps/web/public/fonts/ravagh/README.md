# Ravagh Pro web font

Ravagh Pro is a commercial font by [fontiran.com](https://fontiran.com). The
project owner purchased a licensed copy.

## Why the font file is not in Git

The repository is public and the font licence forbids copying, redistributing or
modifying the font files. The licence also states that website/software use
requires an appropriate web/software licence registered to the buyer. Therefore:

- only this README is committed;
- `*.woff2`, `*.woff` and `*.ttf` in this folder are gitignored;
- the purchase and licence PDFs are kept locally in `licenses/ravagh/`, which is
  also gitignored and must never be published.

Do not commit the font file, attach it to an issue/PR, or publish it outside the
licensed deployment.

## Local installation

1. From the licensed package, copy:

   ```text
   Ravagh Pro/Variable Font/RavaghVF.woff2
   ```

   to this folder as:

   ```text
   apps/web/public/fonts/ravagh/RavaghVF.woff2
   ```

2. Keep the file name exactly `RavaghVF.woff2`; `globals.css` loads that path.
3. Restart `pnpm dev` if the browser keeps a cached 404.

The variable font covers the weight range used by the site; no static weights are
needed. If the file is absent, the fallback stack (`Inter`, `Tahoma`, system UI)
is used and the build still succeeds.

## Deployment

The font must be injected into `apps/web/public/fonts/ravagh/` before
`pnpm build`, from private storage or the deployment image. Never bake it into a
public repository or a public CI artifact. Confirm that the licence covers the
production domain before deploying.

## Attribution

The font licence does not require visible attribution, but keep the licence PDF
and order details with the project records. If the licence terms change, update
this note before the next deployment.
