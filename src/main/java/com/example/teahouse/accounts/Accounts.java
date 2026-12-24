package com.example.teahouse.accounts;

import com.example.teahouse.models.AppSession;
import com.example.teahouse.models.AppUser;
import com.example.teahouse.models.WorkflowState;
import dev.atscript.auth.PasswordRule;
import dev.atscript.auth.Refresh;
import dev.atscript.auth.Sessions;
import dev.atscript.auth.TableSessions;
import dev.atscript.auth.Users;
import dev.atscript.auth.spring.AtscriptSignIn;
import dev.atscript.db.Database;
import dev.atscript.workflow.HeldStates;
import dev.atscript.workflow.TableStates;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

/** Where users, sessions and waiting workflows are kept, and which requests need a user. */
@Configuration
class Accounts {
  @Bean
  Users<AppUser> users(Database database, @Value("${teahouse.device-secret}") String secret) {
    return Users.of(AppUser.TYPE, database).rules(PasswordRule.minLength(10)).deviceSecret(secret).build();
  }

  @Bean
  Sessions sessions(Database database) {
    return Sessions.in(new TableSessions(AppSession.TYPE, database))
        .accessTime(Duration.ofMinutes(15))
        .refresh(Refresh.sliding(Duration.ofDays(14)))
        .build();
  }

  /** (the name of the bean is the one {@code run.keepIn("states")} means) */
  @Bean
  HeldStates states(Database database) {
    return new HeldStates(new TableStates(WorkflowState.TYPE, database), Duration.ofHours(1));
  }

  @Bean
  SecurityFilterChain security(HttpSecurity http) throws Exception {
    return http.with(new AtscriptSignIn(), signIn -> {})
        .authorizeHttpRequests(
            all ->
                all.requestMatchers("/api/auth/**", "/api/outbox")
                    .permitAll()
                    .requestMatchers("/api/**", "/v3/api-docs/**", "/swagger-ui/**")
                    .authenticated()
                    // the web page itself has nothing to hide
                    .anyRequest()
                    .permitAll())
        .build();
  }
}
