package com.example.teahouse.accounts;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;

import com.example.teahouse.models.AppUser;
import dev.atscript.auth.Users;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

/** What the roles promise, asked for as a browser would ask. */
@SpringBootTest
@AutoConfigureMockMvc
class RolesTest {
  @Autowired MockMvcTester mvc;
  @Autowired Users<AppUser> users;

  private MvcTestResult get(String who, String path) {
    return mvc.get().uri(path).with(user(users.findByHandle(who).orElseThrow().id())).exchange();
  }

  @Test
  void onlyAdminsSeeWhatWePay() {
    assertThat(get("ann", "/api/products/one/1")).bodyJson().hasPath("$.cost").hasPath("$.price");
    assertThat(get("sam", "/api/products/one/1")).bodyJson().doesNotHavePath("$.cost").hasPath("$.price");
    assertThat(get("wim", "/api/products/one/1")).bodyJson().doesNotHavePath("$.cost").doesNotHavePath("$.price");
    // nor can it be found out with a filter: the field does not exist for sam
    assertThat(get("sam", "/api/products/query?cost>5")).hasStatus(400);
  }

  @Test
  void salesPeopleSeeTheirRegion() {
    assertThat(get("sam", "/api/customers/query?region=south")).hasStatusOk().bodyJson().isEqualTo("[]");
    assertThat(get("wim", "/api/customers/query")).hasStatus(403);
  }

  @Test
  void salesPeopleCannotGiveACustomerAway() {
    assertThat(
            mvc.patch()
                .uri("/api/customers")
                .with(user(users.findByHandle("sam").orElseThrow().id()))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"id\": 1, \"region\": \"south\"}"))
        .hasStatus(403);
  }

  @Test
  void theModelHoldsForEveryone() {
    assertThat(
            mvc.post()
                .uri("/api/categories")
                .with(user(users.findByHandle("ann").orElseThrow().id()))
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\": \"x\"}"))
        .hasStatus(400)
        .bodyJson()
        .extractingPath("$.errors[0]")
        .convertTo(Map.class)
        .satisfies(error -> assertThat(error.get("message")).isEqualTo("Give at least two letters"));
  }

  @Test
  void nobodySeesAnythingWithoutSigningIn() {
    assertThat(mvc.get().uri("/api/products/query")).hasStatus(401);
  }
}
