package com.example.teahouse.web;

import dev.atscript.workflow.Outlet;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Shows emails instead of sending them, so that the demo needs no mail server. <b>Only for a demo</b>: whoever
 * opens it can use the links. A real app calls its {@code JavaMailSender} in the same two places.
 */
@RestController
public class Outbox {
  public record Email(String to, String subject, String text, String link, long sentAt) {}

  private static final int MOST = 50;

  private final List<Email> emails = new CopyOnWriteArrayList<>();
  private final String url;

  Outbox(@Value("${teahouse.url}") String url) {
    this.url = url;
  }

  public synchronized void add(String to, String subject, String text, String link) {
    emails.add(0, new Email(to, subject, text, link, System.currentTimeMillis()));
    if (emails.size() > MOST) {
      emails.remove(MOST);
    }
  }

  @GetMapping("/api/outbox")
  List<Email> emails() {
    return emails;
  }

  /** What a workflow means by {@code Pause.email}. */
  @Bean
  static Outlet emailOutlet(Outbox outbox) {
    return Outlet.email(
        mail -> {
          Map<String, Object> about = mail.context();
          outbox.add(
              mail.target(),
              "Please approve an order for " + about.get("customer"),
              about.get("enteredBy") + " has entered: " + about.get("summary"),
              outbox.url + "/approve?wfs=" + mail.token());
        });
  }
}
