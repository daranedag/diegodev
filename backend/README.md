# Motor de análisis MTG

Este directorio contiene el motor de análisis compartido que utiliza el BFF de Next.js. No es un proyecto de Vercel independiente ni requiere una instalación de dependencias propia.

- Endpoint actual: `POST /api/mtg/analyze`, definido en `src/app/api/mtg/analyze/route.ts`.
- Motor: `lib/analyze-deck.ts`.
- La ruta Next.js valida el origen y la sesión, y entrega al motor la configuración de Neon de la rama correspondiente. No se exponen claves ni tokens administrativos al navegador.
- El análisis estructural, la legalidad, la comparación con el metajuego y las recomendaciones conservan la implementación existente. El enriquecimiento opcional con LLM depende de la configuración de servidor.

Desde la raíz, utilizar `pnpm install --frozen-lockfile`, `pnpm run typecheck:next`, `pnpm run test:bff` y `pnpm run build:next`. El despliegue corresponde al proyecto Next.js principal; no desplegar `backend/` por separado.
