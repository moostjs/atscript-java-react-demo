package com.example.teahouse.accounts;

import com.example.teahouse.models.AppUser;
import dev.atscript.arbac.Access;
import dev.atscript.arbac.Access.Op;
import dev.atscript.arbac.Arbac;
import dev.atscript.arbac.Role;
import dev.atscript.arbac.Scope;
import dev.atscript.arbac.UserTable;
import dev.atscript.arbac.spring.CurrentSubject;
import dev.atscript.db.Database;
import java.util.Map;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Who may see and do what. The controllers say nothing of it: a row, field or button that a role does not
 * have is missing in every answer, and so it is in the browser.
 */
@Configuration
class Roles {
  @Bean
  Arbac<AppUser> access() {
    return Arbac.of(
        Role.<AppUser>named("admin").allow("**", "**"),

        // looks after the customers of one region, and does not see what we pay for a product
        Role.<AppUser>named("sales")
            .use(Access.<AppUser>to("Product").read(user -> Scope.ALL.without("cost")).actions("open"))
            .use(Access.<AppUser>to("Category").read())
            .use(Access.<AppUser>to("Customer").scope(Roles::ownRegion).read().write(Op.INSERT, Op.UPDATE).actions("open"))
            .use(Access.<AppUser>to("OrderRow").scope(Roles::ownRegion).read().actions("open", "cancel"))
            .use(Access.<AppUser>to("OrderLineRow").scope(Roles::ownRegion).read())
            .allow("NewOrder", "start")
            .allow("TablePreset", "*"),

        // fills the shelves and ships, and does not see prices
        Role.<AppUser>named("warehouse")
            .use(Access.<AppUser>to("Product").read(user -> Scope.ALL.without("cost", "price")).actions("open", "restock"))
            .use(Access.<AppUser>to("Category").read())
            .use(Access.<AppUser>to("OrderRow").read(user -> Scope.ALL.without("total")).actions("open", "ship"))
            .use(Access.<AppUser>to("OrderLineRow").read(user -> Scope.ALL.without("price", "amount")))
            .allow("TablePreset", "*"));
  }

  /** The roles are a field of the user, which has {@code @arbac.role} in accounts.as. */
  @Bean
  CurrentSubject<AppUser> currentSubject(Database database) {
    return CurrentSubject.in(new UserTable<>(AppUser.TYPE, database));
  }

  private static Scope ownRegion(AppUser user) {
    return Scope.where(Map.of("region", user.region() == null ? "none" : user.region()));
  }
}
