import { validateNeonEnvironment } from './neon-environment.mjs';

export function neonConfig() {
    return validateNeonEnvironment(process.env);
}
