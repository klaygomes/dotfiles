# Plan: Migrate Auth Service to OAuth 2.0

> **Status:** Draft · **Owner:** @cleiton · **Target:** Q3 2026

This plan outlines the migration of our legacy session-based auth to a modern OAuth 2.0 / OIDC stack. ~~Session cookies~~ are being replaced by JWT tokens with short expiry + refresh token rotation.

---

## Background

The current auth service was built in 2019 and has several issues:
- No token rotation — stolen sessions persist indefinitely
- No third-party SSO support
- Session store creates horizontal scaling bottlenecks

## Architecture Overview

```mermaid
flowchart TD
    Client -->|1. Login request| AuthService
    AuthService -->|2. Validate credentials| UserDB[(User DB)]
    AuthService -->|3. Issue tokens| Client
    Client -->|4. API call + access token| API
    API -->|5. Introspect token| AuthService
    API -->|6. Return resource| Client
    AuthService -->|7. Refresh flow| TokenStore[(Token Store)]
```

## Component Breakdown

```mermaid
graph LR
    subgraph Frontend
        LoginPage
        TokenManager
    end
    subgraph Backend
        AuthAPI
        ResourceAPI
    end
    subgraph Storage
        Postgres[(Users)]
        Redis[(Tokens)]
    end
    LoginPage --> AuthAPI
    TokenManager -->|refresh| AuthAPI
    ResourceAPI -->|verify| AuthAPI
    AuthAPI --> Postgres
    AuthAPI --> Redis
```

---

## Implementation Phases

### Phase 1 — Foundation (Week 1–2)

1. Scaffold new `auth-service` repo from template
2. Implement token issuance endpoint (`POST /token`)
3. Implement token introspection (`POST /introspect`)
4. Implement refresh token rotation

#### Task Checklist

- [x] Repo scaffolded
- [x] Database schema migrated
- [ ] `POST /token` endpoint
- [ ] `POST /introspect` endpoint
- [ ] Refresh rotation logic
- [ ] Unit tests (≥80% coverage)

### Phase 2 — Integration (Week 3–4)

- [ ] Update API gateway to verify JWT instead of session cookie
- [ ] Update frontend `TokenManager` to handle refresh flow
- [ ] Feature-flag rollout (10% → 50% → 100%)
- [ ] Load test at 10k RPS

### Phase 3 — Cutover (Week 5)

- [ ] Drain legacy sessions
- [ ] Remove session store dependency
- [ ] Post-mortem & retrospective

---

## API Reference

### POST /token

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `grant_type` | `string` | ✅ | `password` or `refresh_token` |
| `username` | `string` | Conditional | Required for `password` grant |
| `password` | `string` | Conditional | Required for `password` grant |
| `refresh_token` | `string` | Conditional | Required for `refresh_token` grant |
| `scope` | `string` | ❌ | Space-separated scopes |

**Example response:**

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiJ9...",
  "token_type": "Bearer",
  "expires_in": 900,
  "refresh_token": "rt_abc123...",
  "scope": "read write"
}
```

### POST /introspect

```http
POST /introspect HTTP/1.1
Authorization: Basic <client_credentials>
Content-Type: application/x-www-form-urlencoded

token=eyJhbGciOiJSUzI1NiJ9...
```

---

## Token Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Issued
    Issued --> Active : within TTL (15 min)
    Active --> Expired : TTL exceeded
    Active --> Revoked : logout / rotation
    Expired --> [*]
    Revoked --> [*]
    Active --> Refreshed : refresh token used
    Refreshed --> Active : new access token
```

---

## Rollback Plan

If error rate exceeds **1%** during rollout:

1. Toggle feature flag back to 0%
2. Alert `#platform-oncall`
3. Drain new token store
4. Revert API gateway config

> **Recovery time objective (RTO):** < 5 minutes

---

## Security Considerations

- Access tokens: **RS256**, 15 min TTL
- Refresh tokens: opaque, stored hashed, 30 day TTL
- Refresh rotation: old token invalidated on use
- Token binding: `sub` + `iss` + `aud` validated on every introspection call

---

## Open Questions

1. Do we need PKCE for internal service-to-service flows?
2. Should we support `client_credentials` grant for M2M in Phase 1 or defer?
3. Which teams need SSO first — mobile or web?

---

*Last updated: 2026-05-15*
