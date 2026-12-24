package com.example.teahouse.accounts;

import com.example.teahouse.models.AppUser;
import dev.atscript.arbac.Subject;
import dev.atscript.arbac.spring.CurrentAccess;
import java.util.List;
import java.util.stream.Stream;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Tells the web page who is signed in, and which pages to offer. */
@RestController
class MeController {
  record Me(String id, String name, List<String> roles, List<String> reads, boolean orders, boolean invites) {}

  private final CurrentAccess<AppUser> access;

  MeController(CurrentAccess<AppUser> access) {
    this.access = access;
  }

  @GetMapping("/api/me")
  Me me() {
    Subject<AppUser> subject = access.subject();
    return new Me(
        subject.id(),
        subject.attributes().get().username(),
        subject.effectiveRoles(),
        Stream.of("OrderRow", "Product", "Customer", "Category", "Member")
            .filter(table -> access.allows(table, "query"))
            .toList(),
        access.allows("NewOrder", "start"),
        access.allows("Member", "invite"));
  }
}
