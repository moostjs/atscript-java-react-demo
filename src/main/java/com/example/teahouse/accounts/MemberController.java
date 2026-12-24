package com.example.teahouse.accounts;

import com.example.teahouse.models.Member;
import dev.atscript.db.Database;
import dev.atscript.spring.AtReadOnlyTableController;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The people who can sign in, through a view that has no password in it. Only admins may see them. */
@RestController
@RequestMapping("/api/members")
class MemberController extends AtReadOnlyTableController<Member> {
  MemberController(Database database) {
    super(Member.TYPE, database);
  }
}
