# VISIO backend architecture and API contracts

## Purpose and status

Sprint 01 design documentation for the staged import of the existing VISIO deployment. The project report (Chapter 3, Tables 12–13, and Chapter 4 functional requirements) defines the target scope. The routes below are recorded from the existing VPS Java and Python source; they are not yet implemented in the repository's backend foundation. This is not a claim of successful acceptance testing.

## Component architecture

```mermaid
flowchart LR
    Browser[React public and staff interfaces] --> Gateway[Same-origin reverse proxy]
    Gateway --> API[Java 21 / Spring Boot REST API]
    API --> DB[(MySQL 8.4)]
    API --> Vision[Private Python OpenCV / YOLO worker]
    Vision --> API
    API -->|Staff server-sent events| Gateway
```

The Java service owns authentication, authorization, workspace state, aggregate data, incident rules and API responses. The Python worker performs frame inference; it must not be exposed directly to public clients. The browser submits authorised webcam frames through the protected Java API. Public clients receive aggregate branch metadata, not camera frames. Deployment routes /api to the backend at the same origin; development should use a local reverse proxy. The backend listens on port 8081.

## API contracts

All paths below are relative to /api. JSON is the default request/response format unless specified. The existing implementation returns domain objects and arrays directly, rather than requiring a universal response envelope.

| Method | Path | Access | Purpose / response |
| --- | --- | --- | --- |
| GET | /health | Public | Service/database status, operating mode, institutional source count |
| GET | /public/branches | Public | Array of aggregate branch records |
| GET | /public/branches/{id} | Public | Selected branch record |
| POST | /auth/staff/login | Sign-in | identifier, password, rememberMe; staff account and session cookie |
| POST | /auth/customer/register | Public | fullName, email, password; customer account |
| POST | /auth/customer/login | Sign-in | email, password; customer account and session cookie |
| GET | /auth/{kind}/me | Session | Current account; kind is staff or customer |
| POST | /auth/{kind}/logout | Session termination | Invalidate session and clear cookie; ok flag |
| GET | /staff/state | Staff | Current authorised workspace |
| GET | /staff/events | Staff | text/event-stream updates |
| GET | /staff/audit | Staff | Workspace audit records |
| GET | /cameras | Staff | Camera metadata |
| GET | /zones | Staff | Monitoring zone records |
| GET | /alerts | Staff | Alert records |
| GET | /incidents | Staff | Incident records |
| GET | /occupancy/trends/{id} | Staff | Camera occupancy history |
| GET | /occupancy/forecast/{id} | Staff | Camera projection |
| POST | /cameras/{id}/test-connection | Staff | Configuration-check result: success, simulated, latencyMs, message |
| POST | /staff/action | Staff | JSON type and args object; updated workspace state |
| GET | /staff/vision/health | Staff | Vision service status |
| POST | /staff/vision/analyse?cameraId={id} | Staff | image/jpeg request; detection and zone count result |

Worker internal routes: GET /health for readiness and POST /detect for frame inference. These are private service-to-service contracts, not public APIs.

## Authentication and error handling

Use same-origin HttpOnly session cookies with Secure and SameSite restrictions for HTTPS deployment. Validate origins for protected mutations; scope staff data to authorised workspaces and branches. Invalidate sessions on logout. Hash passwords and session tokens before persistence. Never include real credentials, private camera locations or session values in the repository. Local development origin and cookie behavior must be explicitly configured and tested before integration.

Clients must handle 400 (invalid input), 401 (invalid or expired session), 403 (forbidden), 404 (missing resource), 409 (conflict), 413 (oversized request), 429 (rate limit) and 503 (unavailable dependency) where applicable. Unavailable or stale data must not be represented as a valid zero-person count.

## Data boundaries

MySQL holds customer accounts, session records, pilot staff records and demo public branch data in the current deployed baseline. The subsequent schema import must preserve these boundaries and use synthetic fixtures only. Report requirements for timestamped institutional aggregates, incident history, zone validation and test/live separation need additional validation against implementation.

## Report traceability

- Sprint 02: US01 authorised camera source and US02 zone occupancy.
- Sprint 03: US03 sustained alerts, US04 incident lifecycle, US05 public aggregate status, US06 historical visit guidance.
- Sprint 04: US07 early warning, US08 controlled webcam fallback, US09 secure private view, US10 historical occupancy and incidents.

The current deployment's camera connection test checks configuration only (simulated=true), not actual RTSP connectivity. Controlled JPEG analysis is not continuous institutional monitoring. The public branch data is demo data; forecasts, real feed freshness, institutional aggregate persistence and private streaming need acceptance testing. No actual institutional camera access is established by this document.

## Validation plan

Verify build/startup, database connectivity, request and response contracts, unauthenticated access rejection, workspace isolation, stale-data handling, sustained alert timing and duplicate suppression. Evaluate real camera integration only with authorisation; otherwise use controlled labelled samples. Keep test evidence separate from implementation claims.
