package lk.visio.api;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.CannotGetJdbcConnectionException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class HealthControllerTest {
    private JdbcTemplate database;
    private MockMvc mvc;

    @BeforeEach
    void setup() {
        database = mock(JdbcTemplate.class);
        mvc = MockMvcBuilders.standaloneSetup(new HealthController(database)).build();
    }

    @Test
    void reportsHealthyDatabase() throws Exception {
        when(database.queryForObject("SELECT 1", Integer.class)).thenReturn(1);
        mvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("MySQL"))
                .andExpect(jsonPath("$.mode").value("foundation"))
                .andExpect(jsonPath("$.liveInstitutionalSources").value(0));
    }

    @Test
    void reportsUnavailableWithoutLeakingConnectionError() throws Exception {
        when(database.queryForObject("SELECT 1", Integer.class))
                .thenThrow(new CannotGetJdbcConnectionException("internal connection detail"));
        mvc.perform(get("/api/health"))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.status").value("DOWN"))
                .andExpect(jsonPath("$.database").value("unavailable"))
                .andExpect(content().string(org.hamcrest.Matchers.not(
                        org.hamcrest.Matchers.containsString("internal connection detail"))));
    }

    @Test
    void rejectsUnexpectedProbeResult() throws Exception {
        when(database.queryForObject("SELECT 1", Integer.class)).thenReturn(0);
        mvc.perform(get("/api/health"))
                .andExpect(status().isServiceUnavailable());
    }
}
