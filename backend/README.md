# VISIO backend foundation

Java 21 and Maven 3.9+ are recommended. This initial import uses the Spring Boot 3.5.8 web dependency and port 8081 from the deployed implementation. Database and security dependencies will be introduced alongside the corresponding functionality, rather than activating an unconfigured datasource.

From this directory:

```sh
mvn clean package
mvn spring-boot:run
```

The application is a startup foundation only; REST endpoints and database integration are not yet imported. A 404 response at the root is expected. To override the port, set the `SERVER_PORT` environment variable before running Maven; `.env.example` is a template and is not loaded automatically. Do not commit real environment files or production credentials.

The frontend is maintained separately. This staged import does not change the live deployment.
