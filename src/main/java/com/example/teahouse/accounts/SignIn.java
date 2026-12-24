package com.example.teahouse.accounts;

import com.example.teahouse.models.AppUser;
import com.example.teahouse.web.Outbox;
import dev.atscript.arbac.UserTable;
import dev.atscript.auth.Session;
import dev.atscript.auth.spring.Alternatives;
import dev.atscript.auth.spring.AtSignIn;
import dev.atscript.auth.spring.Factors;
import dev.atscript.auth.spring.RecoveryWay;
import dev.atscript.auth.spring.SignInMessage;
import dev.atscript.auth.spring.SignInState;
import dev.atscript.auth.spring.TrustDevices;
import dev.atscript.db.Database;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * What signing in asks for. The forms, their checks and the endpoints come with the starter; each method
 * here changes one thing.
 */
@Component
class SignIn extends AtSignIn<AppUser> {
  private final Outbox outbox;
  private final UserTable<AppUser> users;

  SignIn(Outbox outbox, Database database) {
    this.outbox = outbox;
    this.users = new UserTable<>(AppUser.TYPE, database);
  }

  @Override
  protected void deliver(SignInMessage message) {
    String text =
        switch (message.kind()) {
          case INVITATION -> "You are invited to the Teahouse";
          case RECOVERY_LINK, RECOVERY_CODE -> "Choose a new password";
          case NEW_DEVICE -> "Someone signed in from a new device";
          default -> "Your code for the Teahouse";
        };
    outbox.add(message.recipient(), text, message.code() == null ? "" : "Code: " + message.code(), message.link());
  }

  /** Admins need a code from an email, too. {@code "totp"} would be one of an authenticator app. */
  @Override
  protected Factors factors(SignInState state) {
    return isAdmin(state.userId()) ? Factors.required("email") : Factors.none();
  }

  /** "Trust this browser": no code there for a day. */
  @Override
  protected TrustDevices trust(SignInState state) {
    return TrustDevices.ASK;
  }

  /** Links below the form. */
  @Override
  protected Alternatives alternatives(SignInState state) {
    return new Alternatives("/recover", null, false);
  }

  @Override
  protected RecoveryWay recovery(SignInState state) {
    return RecoveryWay.LINK;
  }

  @Override
  protected boolean mayInvite(SignInState state, Session by) {
    return isAdmin(by.userId());
  }

  @Override
  protected List<String> rolesToGive(SignInState state, Session by) {
    return List.of("sales", "warehouse", "admin");
  }

  /** More fields of someone who is invited. Sam has the north, so the next one gets the south. */
  @Override
  protected Map<String, Object> newUser(SignInState state) {
    return Map.of("region", "south");
  }

  private boolean isAdmin(String userId) {
    return users.find(userId).effectiveRoles().contains("admin");
  }
}
