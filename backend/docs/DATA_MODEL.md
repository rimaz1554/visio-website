# VISIO baseline data model

This schema is extracted from the deployed Java application's initialization SQL. The Session record is extracted into a dedicated internal model package. No production data is imported.

| Table | Purpose | Primary key |
| --- | --- | --- |
| customer | Customer identity and password hash | id |
| session_record | Session token hash, account and workspace JSON, expiry | token_hash |
| pilot_staff | Branch-scoped staff account and persistent workspace | id |
| public_demo | Synthetic aggregate branch records | id |

Customer and pilot staff email addresses are unique within their respective tables. Session expiry is indexed for cleanup. The deployed baseline stores workspace state (including camera, zone and incident information) as JSON instead of separate normalized tables. Session workspace may be null for a customer account. Staff workspaces and authentication records must never be returned wholesale to public callers. Public demo aggregates must remain clearly labelled and separate from institutional observations.

The DDL deliberately matches the deployed baseline; it does not introduce new foreign keys, migrations or claims of normalized institutional history. There are no seed inserts in this commit. The schema is not automatically executed at this stage because the repository does not yet configure JDBC or MySQL. Database integration and acceptance testing belong to subsequent commits.

Use MySQL 8.4 for compatibility. Do not run this schema against an existing production database as part of local development. Verify the table definitions and expiry index against a disposable database before enabling initialization.
