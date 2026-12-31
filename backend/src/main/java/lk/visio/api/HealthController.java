package lk.visio.api;

import java.util.Map;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Database-backed health contract extracted from the deployed VISIO API. */
@RestController
@RequestMapping("/api")
public class HealthController {
    private final JdbcTemplate database;

    public HealthController(JdbcTemplate database) {
        this.database = database;
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        try {
            Integer result = database.queryForObject("SELECT 1", Integer.class);
            if (Integer.valueOf(1).equals(result)) {
                return ResponseEntity.ok(status("UP", "MySQL"));
            }
        } catch (DataAccessException ignored) {
            // Do not expose connection details or credentials to public callers.
        }
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(status("DOWN", "unavailable"));
    }

    private Map<String, Object> status(String status, String databaseStatus) {
        return Map.of(
                "status", status,
                "database", databaseStatus,
                "mode", "foundation",
                "liveInstitutionalSources", 0
        );
    }
}
