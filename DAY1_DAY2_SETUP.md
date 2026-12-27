# Day 1–2 implementation checklist (27–28 December)

## 1. Prepare accounts and tools
- AWS account secured with MFA; non-root identity with suitable Amplify permissions.
- AWS Builder Center profile, join hackathon, GitHub account and new private repository initially.
- Node.js 24+, npm, Git, AWS CLI v2, Docker/Finch and supported coding agent.
- `node --version`, `aws amplifygen3 help`, `aws login`, `aws sts get-caller-identity`.

## 2. Mandatory Agent Toolkit evidence
- `aws agent-toolkit add-skill --skill-name aws-amplify`
- Restart coding agent. Ask agent to review Amplify configuration and help deploy; retain actual logs/screenshots. Do not claim use without evidence.

## 3. Frontend and tests
- `npm install`
- `npm test` (Node built-in tests)
- `npm run dev` (local synthetic guest dashboard)
- `npm run build` (production build)

## 4. Amplify local backend
- **Back up the provided migration** before initialising the backend.
- `aws amplifygen3 local init --type fullstack`
- Inspect generated `amplify.jsonc`; merge the `backend.auth` block from `amplify.example.jsonc`, preserving CLI-generated settings. Set appropriate trusted origins according to AWS documentation.
- Keep the migration in `migrations/` and confirm its filename sorts in the correct order; do not modify it after applying.
- Start Docker or Finch and run `aws amplifygen3 local run`.
- Test SQL migration and RLS; check logs. The Vite environment must receive `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY` from the local runner or build environment. Verify your Vite configuration exposes these variables to `import.meta.env` without embedding secrets.
- Register a test user; provision membership via a trusted admin database connection. Never let browser users change roles.

## 5. Role model
- **viewer**: read own asset records (if provisioned), no writes.
- **engineer**: read and insert/update own asset records.
- **admin**: read, insert, update, delete own asset records.
- All roles: no cross-user data access; only a trusted administrator can assign memberships.
- `anon`: no database access; public guest demo is synthetic browser-local data.
- Verify with 2 separate users that RLS prevents cross-user reads and writes.

## 6. Cloud data state
- This package adds authentication UI and a cloud asset read action; the synthetic dashboard still uses browser-local data for its editing/simulator flows.
- Cloud records are not automatically seeded; create synthetic records through a trusted test setup after assigning a role.
- Complete authenticated cloud CRUD and data sync in the next milestone.

## 7. Deployment
- `aws amplifygen3 deploy --env preview` after local tests, then production after security/billing review.
- Confirm actual AWS free plan and spend limits; maintain live URL during judging.
- Record real costs, public URL, GitHub and skill-use evidence.

## Security note
- Never commit credentials, production data or real plant network details.
- The SQL role policies must be integration-tested against Amplify's PostgreSQL before use. Only assets have role-specific write policies; other owner-scoped tables are placeholders pending a broader role-policy review.
