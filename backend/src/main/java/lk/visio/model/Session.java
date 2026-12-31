package lk.visio.model;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;

/**
 * Internal authenticated session state, extracted from the deployed App.Session.
 * The key is the stored token hash, never the raw session token.
 * This type must not be returned directly by public API controllers.
 */
public record Session(String key, JsonNode account, ObjectNode state) {
}
