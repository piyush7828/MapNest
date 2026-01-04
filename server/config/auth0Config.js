import {auth} from 'express-oauth2-jwt-bearer'

// Build auth config - audience is optional if not configured in Auth0
const authConfig = {
    issuerBaseURL: `https://${process.env.AUTH0_DOMAIN || "dev-03ifqltxbr6nn0hn.us.auth0.com"}`,
    tokenSigningAlg: "RS256"
};

// Only add audience if it's set in environment variables
// If audience is not configured in Auth0, tokens without audience will work
if (process.env.AUTH0_AUDIENCE) {
    authConfig.audience = process.env.AUTH0_AUDIENCE;
}

const jwtCheck = auth(authConfig);

export default jwtCheck