# VISIO backend foundation

Java 21, Maven 3.9+ and MySQL 8.4 are recommended. This staged import uses Spring Boot 3.5.8, JDBC and the MySQL connector.

## Local database setup

Create a disposable MySQL database named visio_dev and a dedicated local account with permissions limited to that database. Do not use the production database or its credentials. Apply src/main/resources/schema.sql using a local administrative account or grant schema creation privileges to the development account temporarily.

Export the settings shown in .env.example before starting the application. Maven does not automatically load .env files. Supply your own VISIO_DB_PASSWORD. The default JDBC URL points to localhost. To initialize the schema automatically in a disposable database, explicitly set VISIO_SQL_INIT_MODE=always; the default is never. The schema does not seed live records.

## Build and run

From this directory:

```sh
mvn clean package
mvn spring-boot:run
```

## Health endpoint

```sh
curl -i http://localhost:8081/api/health
```

A successful database probe (SELECT 1) returns HTTP 200, status UP, database MySQL, mode foundation and liveInstitutionalSources 0. A failed probe returns HTTP 503 with status DOWN and database unavailable without exposing SQL errors. The mode deliberately differs from the deployed demo-and-private-pilot mode because those features have not yet been imported. This endpoint checks database connectivity, not schema completeness, camera readiness or institutional monitoring.

A 404 at the root is expected. Authentication, occupancy, camera and incident endpoints remain outside this foundation. Automated tests and database validation are the next import step.

The frontend is maintained separately. This staged import does not change the live deployment.
