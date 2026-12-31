package lk.visio;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest(properties = "spring.sql.init.mode=always")
@AutoConfigureMockMvc
@EnabledIfEnvironmentVariable(named = "VISIO_RUN_DB_TESTS", matches = "true")
class DatabaseIntegrationTest {
    @Autowired JdbcTemplate database;
    @Autowired MockMvc mvc;

    @Test
    void initializesExpectedSchemaAndReportsHealth() throws Exception {
        for (String table : new String[]{"customer", "session_record", "pilot_staff", "public_demo"}) {
            Integer count = database.queryForObject(
                    "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?",
                    Integer.class, table);
            assertThat(count).as(table).isEqualTo(1);
        }
        Integer indexed = database.queryForObject(
                "SELECT COUNT(*) FROM information_schema.statistics WHERE table_schema = DATABASE() AND table_name = 'session_record' AND column_name = 'expires_at'",
                Integer.class);
        assertThat(indexed).isPositive();
        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));
    }
}
