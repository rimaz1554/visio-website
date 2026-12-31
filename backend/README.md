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

The application is a startup foundation; REST endpoints and database access logic will be imported separately. A 404 at the root is expected. JDBC configuration alone does not establish successful database connectivity; the upcoming health endpoint and integration tests will verify that.

The frontend is maintained separately. This staged import does not change the live deployment.
